import type { SeasonalEdition } from '../seasonal/seasonalEngine';

let cleanupTimer: number | null = null;
let raf1: number | null = null;
let raf2: number | null = null;
let taggedNodes: HTMLElement[] = [];

const TRANSITION_SELECTORS = [
  'header',
  'header a',
  'header button',
  'main section',
  'main [data-theme-tile="true"]',
  'main article',
  'main h1',
  'main h2',
  'main h3',
  'main p',
  'main figure',
  'main figcaption',
  'main a',
  'main button',
  'main input',
  'main textarea',
  'main select',
  'footer',
  'footer > div > div',
  'footer a',
  'footer button',
  '[data-reader-tone]',
].join(', ');

const clearActiveTransition = () => {
  if (cleanupTimer !== null) {
    window.clearTimeout(cleanupTimer);
    cleanupTimer = null;
  }
  if (raf1 !== null) {
    window.cancelAnimationFrame(raf1);
    raf1 = null;
  }
  if (raf2 !== null) {
    window.cancelAnimationFrame(raf2);
    raf2 = null;
  }
  for (const el of taggedNodes) {
    el.removeAttribute('data-theme-flip');
    el.removeAttribute('data-flip-glint');
    el.style.removeProperty('--flip-delay');
  }
  taggedNodes = [];
  document.documentElement.removeAttribute('data-theme-transitioning');
};

/**
 * Smooth, slower top-to-bottom Light <-> Dark theme transition.
 * Elements transition strictly in vertical document order (top of viewport -> bottom)
 * with smooth easing and zero flickering opacity or heavy box-shadow repaints.
 *
 * Works identically year-round; subtle seasonal border shimmer applies only to
 * major editorial cards when Christmas or New Year mode is active.
 */
export const runRandomElementThemeTransition = (
  applyTheme: () => void,
  activeEdition: SeasonalEdition
) => {
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    applyTheme();
    return;
  }

  clearActiveTransition();

  const viewportH = Math.max(window.innerHeight || 900, 1);
  const candidateMap = new Map<HTMLElement, DOMRect>();
  const rawNodes = document.querySelectorAll<HTMLElement>(TRANSITION_SELECTORS);

  for (const el of rawNodes) {
    if (el.getAttribute('aria-hidden') === 'true') continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 8) continue;
    if (rect.bottom < -120 || rect.top > viewportH + 180) continue;
    candidateMap.set(el, rect);
  }

  // Strictly order from top of screen to bottom (ties broken gently left-to-right)
  const ordered = Array.from(candidateMap.entries()).sort((a, b) => {
    const topDiff = a[1].top - b[1].top;
    if (Math.abs(topDiff) > 6) return topDiff;
    return a[1].left - b[1].left;
  });

  // Total top-to-bottom cascade window (~820ms spread so the wave reads calmly)
  const totalSpreadMs = 820;
  const elementDurationMs = 560;
  const useSeasonalEdge = activeEdition === 'christmas' || activeEdition === 'new-year';

  let maxDelay = 0;
  const nodes: HTMLElement[] = [];

  for (const [el, rect] of ordered) {
    // Map vertical center smoothly inside viewport so elements flow continuously top -> bottom
    const normalized = Math.max(0, Math.min(1, rect.top / viewportH));
    const delayMs = Math.round(normalized * totalSpreadMs);
    if (delayMs > maxDelay) maxDelay = delayMs;

    el.style.setProperty('--flip-delay', `${delayMs}ms`);
    el.setAttribute('data-theme-flip', '1');

    // Keep subtle seasonal glint strictly on article plates so custom banner borders stay crisp
    if (useSeasonalEdge && el.tagName === 'ARTICLE') {
      el.setAttribute('data-flip-glint', activeEdition);
    }

    nodes.push(el);
  }

  taggedNodes = nodes;
  document.documentElement.setAttribute('data-theme-transitioning', 'true');

  // Double-rAF guarantees starting colors & per-element delays are committed before data-theme flips
  raf1 = window.requestAnimationFrame(() => {
    raf1 = null;
    raf2 = window.requestAnimationFrame(() => {
      raf2 = null;
      applyTheme();
    });
  });

  cleanupTimer = window.setTimeout(() => {
    clearActiveTransition();
  }, maxDelay + elementDurationMs + 180);
};
