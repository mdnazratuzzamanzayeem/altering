import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import {
  CHRISTMAS_TREE_NOTES,
  NEW_YEAR_STAR_NOTES,
  useSeasonal,
} from './seasonalEngine';

/**
 * Helper computing human countdown copy for Christmas (Dec 1–30) or New Year (Dec 31–Jan 1).
 */
export const getSeasonalCountdownLabel = (
  edition: 'christmas' | 'new-year',
  now = new Date()
): string => {
  const month = now.getMonth() + 1;
  const day = now.getDate();

  if (edition === 'new-year') {
    if (month === 12 && day === 31) return 'Counting down to 2027';
    return 'Happy New Year 2027';
  }

  if (month === 12 && day < 25) {
    const daysLeft = 25 - day;
    return daysLeft === 1
      ? 'Christmas Eve · 1 day left'
      : `${daysLeft} days until Christmas`;
  }
  if (month === 12 && day === 25) return 'Merry Christmas!';
  return 'Season’s Greetings';
};

/**
 * Rich, clearly visible golden brass Christmas bell with holly bow,
 * pine leaves, crimson berries, and warm highlight.
 */
export const EditorialBellIcon: React.FC<{
  className?: string;
  ringing?: boolean;
  idleSway?: boolean;
}> = ({ className = 'w-6 h-6', ringing = false, idleSway = false }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
    className={`${className} ${
      ringing ? 'season-bell-swing' : idleSway ? 'season-bell-idle' : ''
    }`}
    style={{ transformOrigin: '18px 4px' }}
  >
    {/* Hanging ring & pin */}
    <circle cx="18" cy="4.2" r="2" stroke="var(--season-brass)" strokeWidth="1.6" />
    {/* Pine holly leaves */}
    <path
      d="M18 7.5C14.5 5 10.5 5.2 8.2 8.2C11.2 9.4 14.8 9.2 18 7.5Z"
      fill="var(--season-pine)"
    />
    <path
      d="M18 7.5C21.5 5 25.5 5.2 27.8 8.2C24.8 9.4 21.2 9.2 18 7.5Z"
      fill="var(--season-pine)"
    />
    {/* Bell body with warm brass fill & crisp highlight */}
    <path
      d="M10.5 23V15.5C10.5 11.2 13.8 8 18 8C22.2 8 25.5 11.2 25.5 15.5V23L28.5 26.5H7.5L10.5 23Z"
      fill="var(--season-brass)"
      stroke="var(--ink-primary)"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M14 14.5C14.2 12.2 15.6 10.8 17.5 10.4"
      stroke="rgba(255,255,255,0.58)"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    {/* Rim band */}
    <line
      x1="8.8"
      y1="24.8"
      x2="27.2"
      y2="24.8"
      stroke="var(--season-brass-bright)"
      strokeWidth="1.4"
    />
    {/* Red ribbon bow + holly berries */}
    <path
      d="M18 8.2L14 11.2L12.6 9.2L16.2 7.5Z"
      fill="var(--season-berry)"
    />
    <path
      d="M18 8.2L22 11.2L23.4 9.2L19.8 7.5Z"
      fill="var(--season-berry)"
    />
    <circle cx="18" cy="7.9" r="1.7" fill="var(--season-berry)" />
    {/* Clapper */}
    <circle cx="18" cy="28.6" r="2.6" fill="var(--season-berry)" stroke="var(--ink-primary)" strokeWidth="1" />
  </svg>
);

/**
 * Twin hanging Christmas bells ribbon motif for hero/broadsheet focal corners.
 */
export const TwinBellsOrnament: React.FC<{
  className?: string;
  slot?: string;
}> = ({ className = 'w-16 h-12' }) => {
  const { activeEdition, ringOrnament, bellRingKey } = useSeasonal();
  const [ringing, setRinging] = useState(false);

  useEffect(() => {
    if (bellRingKey === 0) return;
    setRinging(true);
    const t = window.setTimeout(() => setRinging(false), 760);
    return () => window.clearTimeout(t);
  }, [bellRingKey]);

  if (activeEdition !== 'christmas') return null;

  return (
    <button
      type="button"
      onClick={() => ringOrnament(true)}
      aria-label="Ring the Christmas bells for a holiday wish"
      title="Ring bells for a Christmas wish"
      className={`inline-flex items-center justify-center cursor-pointer transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] ${className}`}
    >
      <svg
        viewBox="0 0 80 56"
        fill="none"
        aria-hidden="true"
        className={`w-full h-full ${ringing ? 'season-bell-swing' : 'season-bell-idle'}`}
        style={{ transformOrigin: '40px 10px' }}
      >
        {/* Evergreen holly branch behind bow */}
        <path
          d="M40 12C31 6 20 7 13 15C21 18 32 17 40 12Z"
          fill="var(--season-pine)"
          stroke="var(--season-pine-deep)"
          strokeWidth="1"
        />
        <path
          d="M40 12C49 6 60 7 67 15C59 18 48 17 40 12Z"
          fill="var(--season-pine)"
          stroke="var(--season-pine-deep)"
          strokeWidth="1"
        />
        {/* Left bell tilted */}
        <g transform="rotate(-18 28 24)">
          <path
            d="M19 36V26.5C19 21 23 17 28 17C33 17 37 21 37 26.5V36L40.5 40.5H15.5L19 36Z"
            fill="var(--season-brass)"
            stroke="var(--ink-primary)"
            strokeWidth="1.2"
          />
          <path
            d="M23.5 25C23.8 22.4 25.4 20.6 27.6 20.2"
            stroke="rgba(255,255,255,0.62)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="28" cy="42.6" r="2.7" fill="var(--season-berry)" stroke="var(--ink-primary)" strokeWidth="0.9" />
        </g>
        {/* Right bell tilted */}
        <g transform="rotate(18 52 24)">
          <path
            d="M43 36V26.5C43 21 47 17 52 17C57 17 61 21 61 26.5V36L64.5 40.5H39.5L43 36Z"
            fill="var(--season-brass)"
            stroke="var(--ink-primary)"
            strokeWidth="1.2"
          />
          <path
            d="M47.5 25C47.8 22.4 49.4 20.6 51.6 20.2"
            stroke="rgba(255,255,255,0.62)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="52" cy="42.6" r="2.7" fill="var(--season-berry)" stroke="var(--ink-primary)" strokeWidth="0.9" />
        </g>
        {/* Ribbon bow */}
        <path d="M40 12L30 22L26 17L35 11Z" fill="var(--season-berry)" />
        <path d="M40 12L50 22L54 17L45 11Z" fill="var(--season-berry)" />
        <path d="M37 12L33 28L37.5 25L40 16Z" fill="var(--season-berry)" opacity="0.92" />
        <path d="M43 12L47 28L42.5 25L40 16Z" fill="var(--season-berry)" opacity="0.92" />
        <circle cx="40" cy="12" r="3.4" fill="var(--season-berry)" stroke="var(--ink-primary)" strokeWidth="0.9" />
      </svg>
    </button>
  );
};

/**
 * Full, richly decorated Christmas tree (3 layered evergreen boughs, snow tips,
 * golden star topper, glowing ornaments, garland swoop, optional gift boxes).
 */
export const EditorialPineTree: React.FC<{
  className?: string;
  slot?: 'home' | 'journal' | 'footer';
  interactive?: boolean;
  showGifts?: boolean;
}> = ({ className = 'w-8 h-10', slot = 'home', interactive = true, showGifts = false }) => {
  const { activeEdition, showToast, triggerFlurry } = useSeasonal();
  const [pulse, setPulse] = useState(false);

  if (activeEdition !== 'christmas') return null;

  const svg = (
    <svg
      viewBox={showGifts ? '0 0 64 76' : '0 0 48 64'}
      fill="none"
      aria-hidden="true"
      className={`${className} transition-transform duration-200 ${
        pulse ? 'scale-110' : ''
      }`}
    >
      <g transform={showGifts ? 'translate(8, 2)' : undefined}>
        {/* Radiant brass star topper */}
        <path
          d="M24 2L26.1 7.6L32 8.2L27.4 11.9L28.8 17.6L24 14.3L19.2 17.6L20.6 11.9L16 8.2L21.9 7.6L24 2Z"
          fill="var(--season-brass-bright)"
          stroke="var(--season-brass)"
          strokeWidth="0.9"
          className="season-twinkle"
        />

        {/* Top tier */}
        <path
          d="M24 12L14 27H34L24 12Z"
          fill="var(--season-pine)"
          stroke="var(--season-pine-deep)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Middle tier */}
        <path
          d="M24 22L10 40H38L24 22Z"
          fill="var(--season-pine)"
          stroke="var(--season-pine-deep)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Bottom tier */}
        <path
          d="M24 33L5.5 53H42.5L24 33Z"
          fill="var(--season-pine)"
          stroke="var(--season-pine-deep)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Subtle snow dusting accents along bough edges */}
        <path
          d="M15.5 26.2Q19.5 28.4 24 26.5Q28.5 28.4 32.5 26.2"
          stroke="rgba(255,255,255,0.52)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M11.8 39.1Q17.8 41.5 24 39.2Q30.2 41.5 36.2 39.1"
          stroke="rgba(255,255,255,0.48)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Golden garland swoops */}
        <path
          d="M17.5 23Q24 27.5 30.5 22.8"
          stroke="var(--season-brass-bright)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M13 35.5Q24 41.8 35 35.2"
          stroke="var(--season-brass-bright)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M9 48.2Q24 54.5 39 47.6"
          stroke="var(--season-brass-bright)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        {/* Crimson & warm gold baubles */}
        <circle cx="24" cy="21" r="1.8" fill="var(--season-berry)" />
        <circle cx="19" cy="31" r="2" fill="var(--season-brass-bright)" className="season-twinkle" />
        <circle cx="29.5" cy="32.5" r="2.1" fill="var(--season-berry)" />
        <circle cx="15" cy="44.5" r="2.2" fill="var(--season-berry)" />
        <circle cx="24.5" cy="46.5" r="2.2" fill="var(--season-brass-bright)" className="season-twinkle" style={{ animationDelay: '0.8s' }} />
        <circle cx="33.5" cy="44" r="2.1" fill="var(--season-brass)" />
        <circle cx="20.5" cy="37.2" r="1.5" fill="#FFFDF5" opacity="0.88" className="season-twinkle" style={{ animationDelay: '1.3s' }} />

        {/* Trunk */}
        <rect
          x="20.5"
          y="53"
          width="7"
          height="8"
          fill="#6C4A2F"
          stroke="var(--ink-primary)"
          strokeWidth="0.9"
        />
      </g>

      {/* Wrapped gift boxes beneath larger trees */}
      {showGifts && (
        <g>
          {/* Left crimson gift */}
          <rect x="6" y="61" width="14" height="12" fill="var(--season-berry)" stroke="var(--ink-primary)" strokeWidth="1" />
          <line x1="13" y1="61" x2="13" y2="73" stroke="var(--season-brass-bright)" strokeWidth="2" />
          <line x1="6" y1="67" x2="20" y2="67" stroke="var(--season-brass-bright)" strokeWidth="1.6" />
          {/* Right brass gift */}
          <rect x="42" y="63" width="15" height="10" fill="var(--season-brass)" stroke="var(--ink-primary)" strokeWidth="1" />
          <line x1="49.5" y1="63" x2="49.5" y2="73" stroke="var(--season-berry)" strokeWidth="2" />
          <line x1="42" y1="68" x2="57" y2="68" stroke="var(--season-berry)" strokeWidth="1.6" />
          {/* Ground line */}
          <line x1="2" y1="73.5" x2="62" y2="73.5" stroke="var(--border-hairline)" strokeWidth="1.2" />
        </g>
      )}
    </svg>
  );

  if (!interactive) return svg;

  const handleClick = () => {
    setPulse(true);
    window.setTimeout(() => setPulse(false), 260);
    const note = CHRISTMAS_TREE_NOTES[slot] || CHRISTMAS_TREE_NOTES.home;
    showToast(
      slot === 'journal' ? 'Hidden Winter Note' : 'Christmas Tree Note',
      note,
      true
    );
    triggerFlurry();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Click for a Christmas note & gentle snow"
      aria-label="Open hidden Christmas tree note"
      className="inline-flex items-center justify-center p-0.5 cursor-pointer hover:scale-105 transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
    >
      {svg}
    </button>
  );
};

/**
 * Visible evergreen pine garland with twinkling fairy lights, crimson berries,
 * and hanging mini brass bells strung beneath the header / across section edges.
 */
export const MastheadFestiveGarland: React.FC = () => {
  const { activeEdition, ringOrnament, bellRingKey } = useSeasonal();
  const [ringing, setRinging] = useState(false);

  useEffect(() => {
    if (bellRingKey === 0) return;
    setRinging(true);
    const t = window.setTimeout(() => setRinging(false), 760);
    return () => window.clearTimeout(t);
  }, [bellRingKey]);

  if (activeEdition === 'none') return null;

  if (activeEdition === 'new-year') {
    const stars = [6, 16, 26, 36, 46, 56, 66, 76, 86, 94];
    return (
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 -bottom-[14px] h-[16px] pointer-events-none overflow-hidden select-none"
      >
        <svg viewBox="0 0 1200 18" preserveAspectRatio="none" className="w-full h-full">
          <path
            d="M0 2 Q150 14 300 2 T600 2 T900 2 T1200 2"
            stroke="var(--season-brass)"
            strokeWidth="1.2"
            fill="none"
            opacity="0.7"
          />
          {stars.map((pct, i) => {
            const x = (pct / 100) * 1200;
            return (
              <circle
                key={pct}
                cx={x}
                cy={i % 2 === 0 ? 7 : 10}
                r={i % 3 === 0 ? 2.8 : 2}
                fill="var(--season-brass-bright)"
                className="season-twinkle"
                style={{ animationDelay: `${(i * 0.28).toFixed(2)}s` }}
              />
            );
          })}
        </svg>
      </div>
    );
  }

  // Christmas evergreen pine swag garland with warm twinkling bulbs & two side hanging brass bells
  const bulbPositions = [80, 180, 290, 410, 520, 650, 770, 890, 1000, 1110];
  const berryPositions = [130, 350, 585, 830, 1055];

  return (
    <div className="absolute left-0 right-0 -bottom-[18px] h-[22px] pointer-events-none overflow-visible select-none z-30">
      <svg
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="w-full h-[20px]"
      >
        {/* Layered scalloped pine swag ribbon */}
        <path
          d="M0 2 Q100 19 200 3 T400 3 T600 3 T800 3 T1000 3 T1200 2"
          stroke="var(--season-pine-deep)"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          opacity="0.92"
        />
        <path
          d="M0 2 Q100 17 200 3 T400 3 T600 3 T800 3 T1000 3 T1200 2"
          stroke="var(--season-pine)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="8 4"
          fill="none"
        />
        {/* Golden fairy-light cord */}
        <path
          d="M0 3 Q100 20 200 4 T400 4 T600 4 T800 4 T1000 4 T1200 3"
          stroke="var(--season-brass)"
          strokeWidth="0.9"
          fill="none"
          opacity="0.7"
        />
        {/* Twinkling warm holiday lights */}
        {bulbPositions.map((x, idx) => (
          <circle
            key={x}
            cx={x}
            cy={idx % 2 === 0 ? 11.5 : 8}
            r="3"
            fill={idx % 3 === 0 ? 'var(--season-berry)' : 'var(--season-brass-bright)'}
            className="season-twinkle"
            style={{ animationDelay: `${(idx * 0.31).toFixed(2)}s` }}
          />
        ))}
        {/* Crimson holly berries */}
        {berryPositions.map((x) => (
          <g key={x}>
            <circle cx={x - 3} cy="9.5" r="2" fill="var(--season-berry)" />
            <circle cx={x + 3} cy="10.5" r="2" fill="var(--season-berry)" />
            <circle cx={x} cy="7.5" r="1.8" fill="var(--season-berry)" />
          </g>
        ))}
      </svg>

      {/* Two visible hanging interactive brass bells on left/right edges (desktop & tablet) */}
      <button
        type="button"
        onClick={() => ringOrnament(true)}
        aria-label="Ring left hanging Christmas bell"
        title="Ring bell for a Christmas wish"
        className="hidden sm:inline-flex pointer-events-auto absolute left-3 lg:left-6 top-[-1px] cursor-pointer hover:scale-110 transition-transform"
      >
        <EditorialBellIcon className="w-7 h-7" ringing={ringing} idleSway />
      </button>
      <button
        type="button"
        onClick={() => ringOrnament(true)}
        aria-label="Ring right hanging Christmas bell"
        title="Ring bell for a Christmas wish"
        className="hidden sm:inline-flex pointer-events-auto absolute right-3 lg:right-6 top-[-1px] cursor-pointer hover:scale-110 transition-transform"
      >
        <EditorialBellIcon className="w-7 h-7" ringing={ringing} idleSway />
      </button>
    </div>
  );
};

/**
 * Visible New Year 8-point champagne brass star emblem (Dec 31 – Jan 1).
 */
export const EditorialStarEmblem: React.FC<{
  className?: string;
  slot?: 'home' | 'journal' | 'footer';
  interactive?: boolean;
  ringing?: boolean;
}> = ({ className = 'w-6 h-6', slot = 'home', interactive = true, ringing = false }) => {
  const { activeEdition, showToast, triggerFlurry } = useSeasonal();
  const [pulse, setPulse] = useState(false);

  if (activeEdition !== 'new-year') return null;

  const svg = (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={`${className} transition-transform duration-300 ${
        ringing ? 'season-star-spin' : ''
      } ${pulse ? 'scale-110' : ''}`}
    >
      <path
        d="M14 2L16.3 10.2L24.5 7.9L18.4 14L24.5 20.1L16.3 17.8L14 26L11.7 17.8L3.5 20.1L9.6 14L3.5 7.9L11.7 10.2L14 2Z"
        stroke="var(--season-brass)"
        strokeWidth="1.35"
        fill="var(--season-champagne-soft)"
      />
      <circle cx="14" cy="14" r="1.8" fill="var(--season-brass-bright)" className="season-twinkle" />
    </svg>
  );

  if (!interactive) return svg;

  const handleClick = () => {
    setPulse(true);
    window.setTimeout(() => setPulse(false), 300);
    const note = NEW_YEAR_STAR_NOTES[slot] || NEW_YEAR_STAR_NOTES.home;
    showToast('New Year Note', note, true);
    triggerFlurry();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title="New Year note"
      aria-label="Open New Year note"
      className="inline-flex items-center justify-center p-1 cursor-pointer hover:scale-105 transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
    >
      {svg}
    </button>
  );
};

/**
 * Ambient gentle snowfall (Christmas) or sparse floating champagne stars (New Year).
 * Non-blocking, calm opacity, honors prefers-reduced-motion, turns off immediately with seasonal toggle.
 */
export const AmbientSeasonalSnow: React.FC = () => {
  const { activeEdition } = useSeasonal();
  const [allowed, setAllowed] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const sync = () => setAllowed(!mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const flakes = useMemo(() => {
    return Array.from({ length: 28 }, (_, idx) => ({
      id: idx,
      left: (idx * 3.7 + (idx % 5) * 1.9) % 98,
      size: idx % 4 === 0 ? 7 : idx % 2 === 0 ? 5 : 3.5,
      delay: -(idx * 0.9),
      duration: 9 + (idx % 7) * 1.8,
      drift: ((idx % 2 === 0 ? 1 : -1) * (18 + (idx % 5) * 9)),
      opacity: idx % 4 === 0 ? 0.62 : 0.42,
    }));
  }, []);

  if (activeEdition === 'none' || !allowed) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[5] pointer-events-none overflow-hidden no-print"
    >
      {flakes.map((f) => (
        <span
          key={f.id}
          className="season-ambient-flake"
          style={{
            left: `${f.left}%`,
            width: `${f.size}px`,
            height: `${f.size}px`,
            animationDelay: `${f.delay.toFixed(2)}s`,
            animationDuration: `${f.duration.toFixed(2)}s`,
            ['--snow-drift' as string]: `${f.drift}px`,
            ['--snow-opacity' as string]: String(f.opacity),
            backgroundColor:
              activeEdition === 'new-year'
                ? 'var(--season-brass-bright)'
                : f.id % 5 === 0
                  ? 'var(--season-brass-bright)'
                  : 'var(--season-snow)',
            border:
              activeEdition === 'christmas' && f.id % 5 !== 0
                ? '1px solid var(--border-hairline)'
                : undefined,
            borderRadius: activeEdition === 'christmas' ? '9999px' : '0px',
            transform: activeEdition === 'new-year' ? 'rotate(45deg)' : undefined,
          }}
        />
      ))}
    </div>
  );
};

/**
 * Prominent yet tasteful editorial holiday wish banner / line with countdown.
 */
export const SeasonalWishLine: React.FC<{
  className?: string;
  compact?: boolean;
}> = ({ className = '', compact = false }) => {
  const { activeEdition, currentWish, cycleWish, showToast } = useSeasonal();
  if (activeEdition === 'none') return null;

  const countdown = getSeasonalCountdownLabel(activeEdition);

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] ${className}`}
    >
      <span
        className="font-mono-meta text-[11px] font-medium uppercase tracking-[0.08em] shrink-0"
        style={{
          color:
            activeEdition === 'new-year'
              ? 'var(--season-brass-ink)'
              : 'var(--season-pine)',
        }}
      >
        {countdown}
      </span>
      <span aria-hidden="true" className="text-[var(--border-hairline)]">
        ·
      </span>
      <button
        type="button"
        onClick={() => {
          const next = cycleWish();
          if (compact) {
            showToast(
              activeEdition === 'new-year' ? 'New Year Wish' : 'Season’s Greeting',
              next,
              true
            );
          }
        }}
        title="Click for another wish"
        className="text-left italic text-[var(--ink-body)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer leading-snug"
      >
        {currentWish}
      </button>
    </div>
  );
};

/**
 * Festive editorial strip with visible trees, bells, countdown, and rotating reader wish.
 */
export const FestiveGreetingBanner: React.FC<{
  slot: 'home' | 'journal';
  className?: string;
}> = ({ slot, className = '' }) => {
  const { activeEdition, currentWish, cycleWish, ringOrnament } = useSeasonal();
  if (activeEdition === 'none') return null;

  const countdown = getSeasonalCountdownLabel(activeEdition);
  const isNewYear = activeEdition === 'new-year';

  return (
    <div
      data-theme-tile="true"
      className={`border px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}
      style={{
        backgroundColor: isNewYear
          ? 'var(--season-champagne-soft)'
          : 'var(--season-pine-soft)',
        borderColor: isNewYear
          ? 'var(--season-brass)'
          : 'var(--season-pine)',
      }}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        {isNewYear ? (
          <EditorialStarEmblem slot={slot} className="w-8 h-8 shrink-0" />
        ) : (
          <EditorialPineTree
            slot={slot}
            showGifts
            className="w-11 h-12 shrink-0"
          />
        )}
        <div className="min-w-0">
          <div
            className="font-mono-meta text-[11px] font-medium uppercase tracking-[0.09em]"
            style={{
              color: isNewYear ? 'var(--season-brass-ink)' : 'var(--season-pine)',
            }}
          >
            {isNewYear ? 'New Year Edition' : 'Christmas is Coming'} · {countdown}
          </div>
          <p className="mt-1 text-[14px] leading-[1.48] text-[var(--ink-primary)] italic">
            “{currentWish}”
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
        <button
          type="button"
          onClick={() => cycleWish()}
          className="inline-flex items-center gap-1.5 min-h-[36px] px-3 border font-mono-meta text-[10px] uppercase tracking-[0.08em] text-[var(--ink-primary)] hover:border-[var(--ink-primary)] cursor-pointer transition-colors whitespace-nowrap"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <RefreshCw className="w-3 h-3" />
          <span>New Wish</span>
        </button>

        {isNewYear ? (
          <button
            type="button"
            onClick={() => ringOrnament(true)}
            aria-label="Ring New Year chime"
            className="inline-flex items-center justify-center p-1 cursor-pointer hover:scale-110 transition-transform"
          >
            <EditorialStarEmblem interactive={false} className="w-7 h-7" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => ringOrnament(true)}
            aria-label="Ring Christmas bell"
            title="Ring bell for a holiday wish"
            className="inline-flex items-center justify-center p-0.5 cursor-pointer hover:scale-110 transition-transform"
          >
            <EditorialBellIcon className="w-7 h-7" idleSway />
          </button>
        )}
      </div>
    </div>
  );
};

/**
 * Brief celebratory flurry burst triggered by clicks / secret keywords.
 */
export const SeasonalFlurryOverlay: React.FC = () => {
  const { activeEdition, flurryKey } = useSeasonal();
  const [visibleKey, setVisibleKey] = useState(0);

  useEffect(() => {
    if (flurryKey === 0 || activeEdition === 'none') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    setVisibleKey(flurryKey);
    const timer = window.setTimeout(() => {
      setVisibleKey(0);
    }, 4600);
    return () => window.clearTimeout(timer);
  }, [flurryKey, activeEdition]);

  const specks = useMemo(() => {
    return Array.from({ length: 34 }, (_, idx) => ({
      id: idx,
      left: 3 + Math.random() * 94,
      delay: Math.random() * 0.9,
      duration: 2.3 + Math.random() * 1.5,
      size: 4 + Math.random() * 5,
      drift: (Math.random() - 0.5) * 60,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleKey]);

  if (!visibleKey || activeEdition === 'none') return null;

  return (
    <div
      key={visibleKey}
      aria-hidden="true"
      className="fixed inset-0 z-[70] pointer-events-none overflow-hidden no-print"
    >
      {specks.map((s) => (
        <span
          key={s.id}
          className="season-flurry-speck"
          style={{
            left: `${s.left}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: `${s.delay.toFixed(2)}s`,
            animationDuration: `${s.duration.toFixed(2)}s`,
            ['--flurry-drift' as string]: `${s.drift.toFixed(0)}px`,
            backgroundColor:
              activeEdition === 'new-year'
                ? 'var(--season-brass-bright)'
                : s.id % 3 === 0
                  ? 'var(--season-brass-bright)'
                  : s.id % 5 === 0
                    ? 'var(--season-berry)'
                    : 'var(--season-snow)',
            border:
              activeEdition === 'christmas' && s.id % 3 !== 0 && s.id % 5 !== 0
                ? '1px solid var(--border-hairline)'
                : undefined,
            transform: activeEdition === 'new-year' ? 'rotate(45deg)' : undefined,
            borderRadius: activeEdition === 'christmas' && s.id % 3 !== 0 ? '9999px' : '0px',
          }}
        />
      ))}
    </div>
  );
};

/**
 * Fleeting B3 editorial wish / Easter egg slip toast.
 */
export const SeasonalWishToast: React.FC = () => {
  const { activeEdition, toast, clearToast, cycleWish, showToast } = useSeasonal();
  if (activeEdition === 'none' || !toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[76px] md:bottom-6 right-4 sm:right-6 z-50 w-[min(340px,calc(100vw-2rem))] border p-4 no-print b3-fade-up"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor:
          activeEdition === 'new-year'
            ? 'var(--season-brass)'
            : 'var(--season-pine)',
        boxShadow: 'var(--shadow-overlay)',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className="font-mono-meta text-[10px] uppercase tracking-[0.09em]"
          style={{
            color:
              activeEdition === 'new-year'
                ? 'var(--season-brass-ink)'
                : 'var(--season-pine)',
          }}
        >
          {toast.label}
        </div>
        <button
          type="button"
          onClick={clearToast}
          aria-label="Dismiss seasonal note"
          className="-mt-1 -mr-1 p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--ink-primary)]">
        {toast.text}
      </p>
      {toast.showNextWish && (
        <button
          type="button"
          onClick={() => {
            const next = cycleWish();
            showToast(
              activeEdition === 'new-year' ? 'New Year Wish' : 'Season’s Greeting',
              next,
              true
            );
          }}
          className="mt-3 inline-flex items-center gap-1.5 font-mono-meta text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Another wish</span>
        </button>
      )}
    </div>
  );
};

/**
 * Quiet, non-blocking once-a-day reader comfort prompt appearing after ~12s reading dwell.
 */
export const SeasonalComfortPrompt: React.FC = () => {
  const {
    activeEdition,
    dailyPromptDue,
    dismissDailyPromptForToday,
    setSeasonalEnabled,
  } = useSeasonal();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!dailyPromptDue || activeEdition === 'none') {
      setReady(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setReady(true);
    }, 12000);
    return () => window.clearTimeout(timer);
  }, [dailyPromptDue, activeEdition]);

  if (!ready || !dailyPromptDue || activeEdition === 'none') return null;

  const editionName =
    activeEdition === 'new-year' ? 'New Year' : 'Christmas';

  return (
    <aside
      aria-label="Seasonal reading comfort check"
      className="fixed bottom-[76px] md:bottom-6 left-4 sm:left-6 z-50 w-[min(340px,calc(100vw-2rem))] border p-4 no-print b3-fade-up"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-hairline)',
        boxShadow: 'var(--shadow-overlay)',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="font-mono-meta text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          Reading Comfort · {editionName} Edition
        </div>
        <button
          type="button"
          onClick={dismissDailyPromptForToday}
          aria-label="Dismiss until tomorrow"
          className="-mt-1 -mr-1 p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <p className="mt-2 text-[13px] leading-[1.52] text-[var(--ink-body)]">
        Are the seasonal decorations getting distracting while reading? You can hide them anytime—the light and dark transition stays.
      </p>
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={dismissDailyPromptForToday}
          className="px-3 py-1.5 min-h-[36px] border font-mono-meta text-[10px] uppercase tracking-[0.07em] text-[var(--ink-primary)] hover:border-[var(--ink-primary)] cursor-pointer transition-colors whitespace-nowrap"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-canvas)',
          }}
        >
          Keep them on
        </button>
        <button
          type="button"
          onClick={() => {
            dismissDailyPromptForToday();
            setSeasonalEnabled(false);
          }}
          className="px-3 py-1.5 min-h-[36px] font-mono-meta text-[10px] uppercase tracking-[0.07em] cursor-pointer transition-opacity hover:opacity-90 whitespace-nowrap"
          style={{
            backgroundColor: 'var(--ink-primary)',
            color: 'var(--bg-surface)',
          }}
        >
          Turn off seasonal mode
        </button>
      </div>
    </aside>
  );
};

/**
 * Secret keyboard Easter egg listener (ignores form inputs & search shortcuts).
 */
export const SeasonalKeywordListener: React.FC = () => {
  const { activeEdition, triggerFlurry, showToast } = useSeasonal();
  const bufferRef = useRef('');

  useEffect(() => {
    if (activeEdition === 'none') {
      bufferRef.current = '';
      return;
    }

    const keywords =
      activeEdition === 'new-year'
        ? ['2027', 'cheers', 'newyear']
        : ['snow', 'noel', 'joy'];

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const inEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (inEditable) return;
      if (e.key.length !== 1 || e.key === '/') return;

      bufferRef.current = (bufferRef.current + e.key.toLowerCase()).slice(-10);
      const matched = keywords.find((kw) => bufferRef.current.endsWith(kw));
      if (matched) {
        bufferRef.current = '';
        triggerFlurry();
        showToast(
          activeEdition === 'new-year' ? 'Secret Found · 2027' : 'Secret Found · Winter',
          activeEdition === 'new-year'
            ? 'Happy New Year! Wishing you a sharp, joyful, and hopeful 2027.'
            : 'You unlocked a burst of Christmas snow—wishing you peace and warmth this season.',
          true
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEdition, triggerFlurry, showToast]);

  return null;
};
