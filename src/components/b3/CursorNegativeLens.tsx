import React, { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, label[for], [data-interactive="true"]';

/**
 * Editorial Circular Negative Lens with Halftone Dot Texture & Concentric Reticle Rings.
 * Centered on the mouse cursor using GPU-composited coordinates and `mix-blend-mode: difference`
 * across light, dark, and sepia modes.
 */
export const CursorNegativeLens: React.FC = () => {
  const lensRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const syncEnabled = () => setEnabled(pointerQuery.matches);
    syncEnabled();
    pointerQuery.addEventListener('change', syncEnabled);
    return () => pointerQuery.removeEventListener('change', syncEnabled);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const node = lensRef.current;
    if (!node) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let targetX = -9999;
    let targetY = -9999;
    let currentX = -9999;
    let currentY = -9999;
    let currentScale = 1;
    let targetScale = 1;
    let visible = false;
    let isPressed = false;
    let isInteractive = false;
    let rafId = 0;

    const updateTargetScale = () => {
      if (isPressed) {
        targetScale = 0.88;
      } else if (isInteractive) {
        targetScale = 1.18;
      } else {
        targetScale = 1;
      }
    };

    const applyTransform = () => {
      node.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${currentScale.toFixed(3)})`;
    };

    const tick = () => {
      rafId = 0;
      if (!visible) return;

      const reduceMotion = motionQuery.matches;
      const posFactor = reduceMotion ? 1 : 0.4;
      const scaleFactor = reduceMotion ? 1 : 0.25;

      currentX += (targetX - currentX) * posFactor;
      currentY += (targetY - currentY) * posFactor;
      currentScale += (targetScale - currentScale) * scaleFactor;

      applyTransform();

      const settled =
        Math.abs(targetX - currentX) < 0.15 &&
        Math.abs(targetY - currentY) < 0.15 &&
        Math.abs(targetScale - currentScale) < 0.005;

      if (!settled) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentX = targetX;
        currentY = targetY;
        currentScale = targetScale;
        applyTransform();
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        return;
      }

      targetX = e.clientX;
      targetY = e.clientY;

      const el = e.target as Element | null;
      isInteractive = Boolean(el?.closest?.(INTERACTIVE_SELECTOR));
      updateTargetScale();

      if (!visible) {
        visible = true;
        currentX = targetX;
        currentY = targetY;
        currentScale = targetScale;
        applyTransform();
        node.style.opacity = '1';
      } else {
        scheduleTick();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      isPressed = true;
      updateTargetScale();
      scheduleTick();
    };

    const onPointerUp = () => {
      if (!isPressed) return;
      isPressed = false;
      updateTargetScale();
      scheduleTick();
    };

    const hideLens = () => {
      visible = false;
      isPressed = false;
      isInteractive = false;
      node.style.opacity = '0';
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) hideLens();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', hideLens);
    window.addEventListener('blur', hideLens);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', hideLens);
      window.removeEventListener('blur', hideLens);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={lensRef}
      aria-hidden="true"
      className="fixed top-0 left-0 w-24 h-24 sm:w-28 sm:h-28 rounded-full pointer-events-none z-[9999] opacity-0 transition-opacity duration-200 will-change-transform no-print overflow-hidden select-none"
      style={{
        mixBlendMode: 'difference',
      }}
    >
      {/* 1. Base solid negative fill that inverts underlying content cleanly */}
      <div className="absolute inset-0 rounded-full bg-white" />

      {/* 2. Subtle halftone dot texture: soft opacity keeps text behind the lens fully legible */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(0, 0, 0, 0.14) 0.85px, transparent 0.85px)',
          backgroundSize: '7px 7px',
          backgroundPosition: 'center center',
        }}
      />

      {/* 3. Delicate outer dotted perimeter ring leaving the central reading zone clear */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          r="47"
          fill="none"
          stroke="rgba(0, 0, 0, 0.45)"
          strokeWidth="1.2"
          strokeDasharray="1.8 3.2"
        />
        <circle cx="50" cy="3" r="0.9" fill="rgba(0, 0, 0, 0.5)" />
        <circle cx="50" cy="97" r="0.9" fill="rgba(0, 0, 0, 0.5)" />
        <circle cx="3" cy="50" r="0.9" fill="rgba(0, 0, 0, 0.5)" />
        <circle cx="97" cy="50" r="0.9" fill="rgba(0, 0, 0, 0.5)" />
      </svg>
    </div>
  );
};
