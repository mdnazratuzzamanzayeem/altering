import React from 'react';
import { AlterWordmark } from './AlterWordmark';
import { SITE_META } from '../../data/essays';
import { useSeasonal } from '../../seasonal/seasonalEngine';
import {
  EditorialPineTree,
  EditorialStarEmblem,
  getSeasonalCountdownLabel,
  TwinBellsOrnament,
} from '../../seasonal/SeasonalElements';

interface SiteFooterProps {
  onNavigate: (path: string) => void;
}

/**
 * 3-column B3 Editorial Colophon Footer anchored by a crisp 1px strong rule.
 */
export const SiteFooter: React.FC<SiteFooterProps> = ({ onNavigate }) => {
  const {
    scheduledEdition,
    activeEdition,
    seasonalEnabled,
    setSeasonalEnabled,
    showToast,
    triggerFlurry,
  } = useSeasonal();
  const tapCountRef = React.useRef(0);
  const tapTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    };
  }, []);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  const handleColophonTap = () => {
    if (activeEdition === 'none') return;
    tapCountRef.current += 1;
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0;
      triggerFlurry();
      showToast(
        activeEdition === 'new-year'
          ? 'Secret Colophon · 2027'
          : 'Secret Colophon · Christmas',
        activeEdition === 'new-year'
          ? 'From the Alter desk: thank you for reading closely through 2026. Wishing you a fearless, gentle 2027.'
          : 'From the Alter desk: may your holidays be peaceful, unhurried, and full of good stories.',
        true
      );
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 650);
  };

  return (
    <footer
      className="w-full border-t-2 mt-20 md:mt-28 pb-20 md:pb-0 no-print relative"
      style={{
        borderColor:
          activeEdition === 'christmas'
            ? 'var(--season-pine)'
            : activeEdition === 'new-year'
              ? 'var(--season-brass)'
              : 'var(--border-strong)',
        backgroundColor: 'var(--bg-canvas)',
      }}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {activeEdition !== 'none' && (
          <div
            className="mb-10 pb-8 border-b flex flex-wrap items-center justify-between gap-6"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div className="flex items-center gap-4">
              {activeEdition === 'christmas' ? (
                <div className="flex items-end gap-1.5">
                  <EditorialPineTree slot="footer" showGifts className="w-14 h-16" />
                  <EditorialPineTree slot="footer" className="w-9 h-12" />
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <EditorialStarEmblem slot="footer" className="w-9 h-9" />
                  <EditorialStarEmblem slot="footer" className="w-6 h-6" />
                </div>
              )}
              <div>
                <div
                  className="font-mono-meta text-[11px] font-medium uppercase tracking-[0.09em]"
                  style={{
                    color:
                      activeEdition === 'new-year'
                        ? 'var(--season-brass-ink)'
                        : 'var(--season-pine)',
                  }}
                >
                  {activeEdition === 'new-year'
                    ? `Happy New Year · ${getSeasonalCountdownLabel('new-year')}`
                    : `Merry Christmas · ${getSeasonalCountdownLabel('christmas')}`}
                </div>
                <p className="mt-1 text-[14px] text-[var(--ink-muted)] max-w-[44ch]">
                  {activeEdition === 'new-year'
                    ? 'Thank you for reading closely this past year. Wishing you clarity, warmth, and courage ahead.'
                    : 'Warm winter wishes from our reading desk to yours. Click any tree or bell for a holiday note.'}
                </p>
              </div>
            </div>

            {activeEdition === 'christmas' && (
              <TwinBellsOrnament className="w-16 h-12 shrink-0" />
            )}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Column 1: Brand & Mission */}
          <div className="md:col-span-5">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="inline-flex items-center text-[var(--ink-primary)] no-underline"
            >
              <AlterWordmark size="md" />
            </a>
            <p className="mt-4 max-w-[380px] text-[14px] leading-[1.65] text-[var(--ink-muted)]">
              {SITE_META.tagline} {SITE_META.subTagline}
            </p>
            <div className="mt-5 flex items-center gap-2 font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              <span className="w-2 h-2" style={{ backgroundColor: 'var(--accent-verdigris)' }} />
              <span className="w-2 h-2" style={{ backgroundColor: 'var(--accent-rust)' }} />
              <span className="w-2 h-2" style={{ backgroundColor: 'var(--accent-amber)' }} />
              <span className="ml-1">Dhaka · South Asia</span>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="md:col-span-3">
            <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-primary)] mb-4">
              Sections
            </div>
            <ul className="space-y-2.5 text-[14px]">
              {[
                { label: 'Journal Archive', path: '/journal' },
                { label: 'About Alter', path: '/about' },
                { label: 'Contact', path: '/contact' },
              ].map((link) => (
                <li key={link.path}>
                  <a
                    href={link.path}
                    onClick={(e) => handleLink(e, link.path)}
                    className="b3-link-underline text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Legal & Desk */}
          <div className="md:col-span-4">
            <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-primary)] mb-4">
              Colophon & Legal
            </div>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <a
                  href="/privacy"
                  onClick={(e) => handleLink(e, '/privacy')}
                  className="b3-link-underline text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/terms"
                  onClick={(e) => handleLink(e, '/terms')}
                  className="b3-link-underline text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  Terms of Use
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="mt-12 pt-6 border-t flex flex-wrap items-center justify-between gap-4 font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex items-center gap-2">
            <span
              onClick={handleColophonTap}
              className={activeEdition !== 'none' ? 'cursor-pointer select-none' : undefined}
              title={activeEdition !== 'none' ? 'Click 3 times for a seasonal note' : undefined}
            >
              {SITE_META.copyright}
            </span>
            {activeEdition === 'christmas' && (
              <EditorialPineTree slot="footer" className="w-[15px] h-[18px]" />
            )}
            {activeEdition === 'new-year' && (
              <EditorialStarEmblem slot="footer" className="w-[15px] h-[15px]" />
            )}
          </div>

          {scheduledEdition !== 'none' && (
            <button
              type="button"
              onClick={() => setSeasonalEnabled(!seasonalEnabled)}
              className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] underline underline-offset-4 cursor-pointer transition-colors"
            >
              {scheduledEdition === 'new-year' ? 'New Year edition' : 'Christmas edition'}:{' '}
              {seasonalEnabled ? 'On' : 'Off'}
            </button>
          )}
        </div>
      </div>
    </footer>
  );
};
