import React, { useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORY_META, SORTED_ESSAYS, type Essay, type EssayCategory } from '../data/essays';
import { EssayCard } from '../components/b3/EssayCard';
import { CategoryLabel, EssayVisualThumb } from '../components/b3/EditorialArt';
import { useSeasonal } from '../seasonal/seasonalEngine';
import {
  EditorialPineTree,
  EditorialStarEmblem,
  FestiveGreetingBanner,
  SeasonalWishLine,
  TwinBellsOrnament,
} from '../seasonal/SeasonalElements';

interface JournalPageProps {
  initialCategory?: EssayCategory | 'all';
  initialQuery?: string;
  onNavigate: (path: string) => void;
  headingOverride?: string;
  essays?: Essay[];
}

const TOPIC_OPTIONS: { id: EssayCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Topics' },
  { id: 'society', label: 'Society & Rights' },
  { id: 'policy', label: 'Policy & Tech' },
  { id: 'education', label: 'Education & Reform' },
];

type CutoutVariant = 'lead' | 'tall' | 'compact' | 'horizontal';

const getDesktopPlacement = (
  idx: number,
  total: number
): { variant: CutoutVariant; colSpanClass: string } => {
  if (total === 1) {
    return { variant: 'horizontal', colSpanClass: 'md:col-span-6 lg:col-span-12' };
  }
  if (total === 2) {
    return idx === 0
      ? { variant: 'lead', colSpanClass: 'md:col-span-3 lg:col-span-7' }
      : { variant: 'tall', colSpanClass: 'md:col-span-3 lg:col-span-5' };
  }
  if (total === 3) {
    if (idx === 0) return { variant: 'lead', colSpanClass: 'md:col-span-6 lg:col-span-7' };
    if (idx === 1) return { variant: 'tall', colSpanClass: 'md:col-span-3 lg:col-span-5' };
    return { variant: 'horizontal', colSpanClass: 'md:col-span-3 lg:col-span-12' };
  }

  // 4+ essays: authentic broadsheet cutout cadence with distinct widths, heights, and orientations
  const cycle = idx % 4;
  if (cycle === 0) {
    return { variant: 'lead', colSpanClass: 'md:col-span-6 lg:col-span-7' };
  }
  if (cycle === 1) {
    return { variant: 'tall', colSpanClass: 'md:col-span-3 lg:col-span-5' };
  }
  if (cycle === 2) {
    return { variant: 'compact', colSpanClass: 'md:col-span-3 lg:col-span-5' };
  }
  return { variant: 'horizontal', colSpanClass: 'md:col-span-6 lg:col-span-7' };
};

interface BroadsheetCutoutProps {
  essay: Essay;
  variant: CutoutVariant;
  onNavigate: (path: string) => void;
  priority?: boolean;
  className?: string;
}

const BroadsheetCutout: React.FC<BroadsheetCutoutProps> = ({
  essay,
  variant,
  onNavigate,
  priority = false,
  className = '',
}) => {
  const href = `/essays/${essay.slug}`;
  const go = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(href);
  };

  if (variant === 'horizontal') {
    return (
      <article
        data-theme-tile="true"
        className={`h-full flex flex-col border-[var(--border-hairline)] bg-[var(--bg-surface)] ${className}`}
      >
        <a
          href={href}
          onClick={go}
          className="group flex flex-col lg:flex-row h-full text-left no-underline p-6 lg:p-7 gap-6 items-stretch focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--focus-ring)]"
        >
          <div className="w-full lg:w-[54%] shrink-0 flex flex-col justify-center">
            <div className="overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)]">
              <EssayVisualThumb essay={essay} priority={priority} />
            </div>
            {(essay.illustrationImage?.caption || essay.heroImage?.caption) && (
              <div className="mt-2 font-mono-meta text-[10px] uppercase tracking-[0.06em] text-[var(--ink-muted)] truncate">
                {essay.illustrationImage?.caption || essay.heroImage?.caption}
              </div>
            )}
          </div>

          <div className="flex flex-col flex-1 justify-between min-w-0">
            <div>
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-hairline)]">
                <CategoryLabel
                  category={essay.category}
                  dispatchNumber={essay.dispatchNumber}
                  label={essay.tag}
                />
                <span className="font-mono-meta text-[10px] uppercase tracking-[0.06em] text-[var(--ink-muted)] shrink-0">
                  {essay.readTime.replace(' read', '')}
                </span>
              </div>

              <h2 className="mt-4 font-display font-bold text-[clamp(1.45rem,2.1vw,2rem)] leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)] group-hover:text-[var(--accent-verdigris)] transition-colors [text-wrap:balance]">
                <span className="b3-link-underline">{essay.shortTitle}</span>
              </h2>

              <p className="mt-3 text-[14px] leading-[1.6] text-[var(--ink-muted)] line-clamp-4">
                {essay.excerpt}
              </p>

              {essay.stats.length > 0 && (
                <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] grid grid-cols-3 gap-3">
                  {essay.stats.slice(0, 3).map((stat) => (
                    <div key={stat.label} className="min-w-0">
                      <div
                        className="font-cover font-bold text-[20px] leading-none tabular-nums"
                        style={{
                          color:
                            stat.tone === 'rust'
                              ? 'var(--accent-rust)'
                              : stat.tone === 'indigo'
                                ? 'var(--accent-indigo)'
                                : 'var(--ink-primary)',
                        }}
                      >
                        {stat.value}
                      </div>
                      <div className="mt-1 font-mono-meta text-[10px] uppercase tracking-[0.05em] text-[var(--ink-muted)] leading-tight">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
              <span>{essay.displayDate}</span>
              <span className="inline-flex items-center gap-1 text-[var(--ink-primary)] group-hover:text-[var(--accent-verdigris)] transition-colors">
                Read Cutout
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </a>
      </article>
    );
  }

  if (variant === 'lead') {
    return (
      <article
        data-theme-tile="true"
        className={`h-full flex flex-col border-[var(--border-hairline)] bg-[var(--bg-surface)] ${className}`}
      >
        <a
          href={href}
          onClick={go}
          className="group flex flex-col h-full text-left no-underline p-6 lg:p-8 justify-between focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--focus-ring)]"
        >
          <div>
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-strong)]">
              <div className="flex items-center gap-3 min-w-0">
                <CategoryLabel
                  category={essay.category}
                  dispatchNumber={essay.dispatchNumber}
                  label={essay.tag}
                />
                <span className="hidden sm:inline font-mono-meta text-[10px] uppercase tracking-[0.08em] text-[var(--accent-rust)] shrink-0">
                  Lead Story
                </span>
              </div>
              <span className="font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] shrink-0">
                {essay.readTime}
              </span>
            </div>

            <h2 className="mt-5 font-display font-bold text-[clamp(1.8rem,2.9vw,2.75rem)] leading-[1.01] tracking-[-0.03em] text-[var(--ink-primary)] group-hover:text-[var(--accent-rust)] transition-colors [text-wrap:balance]">
              <span className="b3-link-underline">{essay.shortTitle}</span>
            </h2>

            <div className="mt-5 overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)]">
              <EssayVisualThumb essay={essay} priority={priority} />
            </div>

            <p className="mt-4 text-[15px] leading-[1.64] text-[var(--ink-body)] max-w-[66ch]">
              {essay.excerpt}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-[var(--border-hairline)]">
            {essay.stats.length > 0 && (
              <div className="grid grid-cols-3 gap-4 pb-4 mb-3 border-b border-[var(--border-hairline)]">
                {essay.stats.slice(0, 3).map((stat) => (
                  <div key={stat.label}>
                    <div
                      className="font-cover font-bold text-[24px] leading-none tabular-nums"
                      style={{
                        color: stat.tone === 'rust' ? 'var(--accent-rust)' : 'var(--ink-primary)',
                      }}
                    >
                      {stat.value}
                    </div>
                    <div className="mt-1 font-mono-meta text-[10px] uppercase tracking-[0.05em] text-[var(--ink-muted)]">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
              <span>{essay.displayDate} · {essay.author}</span>
              <span className="inline-flex items-center gap-1 text-[var(--ink-primary)] group-hover:text-[var(--accent-rust)] transition-colors">
                Read Dispatch
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </a>
      </article>
    );
  }

  if (variant === 'tall') {
    return (
      <article
        data-theme-tile="true"
        className={`h-full flex flex-col border-[var(--border-hairline)] bg-[var(--bg-surface)] ${className}`}
      >
        <a
          href={href}
          onClick={go}
          className="group flex flex-col h-full text-left no-underline p-6 lg:p-7 justify-between focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--focus-ring)]"
        >
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
              <CategoryLabel
                category={essay.category}
                dispatchNumber={essay.dispatchNumber}
                label={essay.tag}
              />
              <span className="font-mono-meta text-[10px] uppercase tracking-[0.06em] text-[var(--ink-muted)] shrink-0">
                {essay.readTime.replace(' read', '')}
              </span>
            </div>

            <div className="mt-4 overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)]">
              <EssayVisualThumb essay={essay} priority={priority} />
            </div>

            <h2 className="mt-5 font-display font-bold text-[clamp(1.35rem,1.9vw,1.85rem)] leading-[1.12] tracking-[-0.02em] text-[var(--ink-primary)] group-hover:text-[var(--accent-verdigris)] transition-colors [text-wrap:balance]">
              <span className="b3-link-underline">{essay.shortTitle}</span>
            </h2>

            <p className="mt-3 text-[14px] leading-[1.64] text-[var(--ink-muted)]">
              {essay.subtitle}
            </p>
          </div>

          <div className="mt-6">
            {essay.stats[0] && (
              <div
                className="mb-4 py-3 border-y flex items-baseline justify-between gap-4"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <span className="font-mono-meta text-[10px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                  Key Figure · {essay.stats[0].label}
                </span>
                <span
                  className="font-cover font-bold text-[26px] leading-none tabular-nums shrink-0"
                  style={{
                    color: essay.stats[0].tone === 'rust' ? 'var(--accent-rust)' : 'var(--accent-verdigris)',
                  }}
                >
                  {essay.stats[0].value}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
              <span>{essay.displayDate}</span>
              <span className="inline-flex items-center gap-1 text-[var(--ink-primary)] group-hover:text-[var(--accent-verdigris)] transition-colors">
                Read Column
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </a>
      </article>
    );
  }

  // 'compact' sidebar brief cutout
  return (
    <article
      data-theme-tile="true"
      className={`h-full flex flex-col border-[var(--border-hairline)] bg-[var(--bg-canvas)] ${className}`}
    >
      <a
        href={href}
        onClick={go}
        className="group flex flex-col h-full text-left no-underline p-6 justify-between focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--focus-ring)]"
      >
        <div>
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-hairline)]">
            <CategoryLabel
              category={essay.category}
              dispatchNumber={essay.dispatchNumber}
              label={essay.tag}
            />
            <span className="font-mono-meta text-[10px] uppercase tracking-[0.06em] text-[var(--ink-muted)] shrink-0">
              {essay.readTime.replace(' read', '')}
            </span>
          </div>

          <h2 className="mt-4 font-display font-semibold text-[clamp(1.25rem,1.6vw,1.6rem)] leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)] group-hover:text-[var(--accent-verdigris)] transition-colors [text-wrap:balance]">
            <span className="b3-link-underline">{essay.shortTitle}</span>
          </h2>

          <div className="mt-4 grid grid-cols-12 gap-4 items-start">
            <div className="col-span-5 overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)]">
              <EssayVisualThumb essay={essay} priority={priority} />
            </div>
            <p className="col-span-7 text-[13px] leading-[1.58] text-[var(--ink-muted)] line-clamp-4">
              {essay.excerpt}
            </p>
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
          <span>{essay.displayDate}</span>
          <span className="inline-flex items-center gap-1 text-[var(--ink-primary)] group-hover:text-[var(--accent-verdigris)] transition-colors">
            Read Brief
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </a>
    </article>
  );
};

/**
 * B3 Journal Archive:
 * - Phone (< md): exact original vertical single-column EssayCard stack (intact)
 * - Tablet & Desktop (md+): crisp hairline-ruled newspaper broadsheet with varied cutouts
 */
export const JournalPage: React.FC<JournalPageProps> = ({
  initialCategory = 'all',
  initialQuery = '',
  onNavigate,
  headingOverride,
  essays = SORTED_ESSAYS,
}) => {
  const { activeEdition } = useSeasonal();
  const [query, setQuery] = useState(initialQuery);
  const [topicsOpen, setTopicsOpen] = useState(initialCategory !== 'all');
  const activeCategory = initialCategory;

  const counts = useMemo(() => {
    const map: Record<EssayCategory | 'all', number> = {
      all: essays.length,
      society: 0,
      policy: 0,
      education: 0,
    };
    for (const essay of essays) {
      map[essay.category] += 1;
    }
    return map;
  }, [essays]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return essays.filter((essay) => {
      if (activeCategory !== 'all' && essay.category !== activeCategory) return false;
      if (!q) return true;
      const haystack = [
        essay.title,
        essay.shortTitle,
        essay.subtitle,
        essay.excerpt,
        essay.tag,
        essay.displayDate,
        essay.searchKeywords,
        CATEGORY_META[essay.category].label,
      ]
        .join(' ')
        .toLowerCase();
      return q.split(/\s+/).every((term) => haystack.includes(term));
    });
  }, [activeCategory, query, essays]);

  const pageTitle =
    headingOverride ||
    (activeCategory === 'all' ? 'Journal Archive' : CATEGORY_META[activeCategory].label);

  const pageDesc =
    activeCategory === 'all'
      ? 'Long-form essays and investigative dispatches examining education, public space, policy, and health across Bangladesh and South Asia.'
      : CATEGORY_META[activeCategory].description;

  const handleSelectTopic = (cat: EssayCategory | 'all') => {
    const qPart = query.trim() ? `q=${encodeURIComponent(query.trim())}` : '';
    if (cat === 'all') {
      onNavigate(qPart ? `/journal?${qPart}` : '/journal');
    } else {
      const catPart = `category=${cat}`;
      onNavigate(`/journal?${[catPart, qPart].filter(Boolean).join('&')}`);
    }
  };

  const editionSuffix =
    activeEdition === 'christmas'
      ? ' · Christmas Edition'
      : activeEdition === 'new-year'
        ? ' · New Year Edition'
        : '';

  return (
    <div className="paper-grain">
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14 pb-8">
        <div className="max-w-[760px]">
          <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--accent-verdigris)]">
            {activeCategory === 'all' ? 'Complete Index · Reverse Chronological' : 'Topic Filter Active'}
          </div>
          <h1 className="mt-2 font-display font-bold text-[clamp(2.1rem,4.4vw,3.5rem)] leading-[1.02] tracking-[-0.03em] text-[var(--ink-primary)]">
            {pageTitle}
          </h1>
          <p className="mt-4 text-[16px] sm:text-[17px] leading-[1.62] text-[var(--ink-muted)]">
            {pageDesc}
          </p>
        </div>

        {/* Control Bar: Topics Toggle + Active Indicator + Inline Search */}
        <div
          className="mt-10 py-3.5 border-y flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTopicsOpen((prev) => !prev)}
              aria-expanded={topicsOpen}
              aria-controls="journal-topics-panel"
              className="inline-flex items-center gap-2 min-h-[42px] px-4 border font-mono-meta text-[12px] uppercase tracking-[0.07em] cursor-pointer transition-colors"
              style={{
                backgroundColor:
                  topicsOpen || activeCategory !== 'all' ? 'var(--ink-primary)' : 'var(--bg-surface)',
                color:
                  topicsOpen || activeCategory !== 'all' ? 'var(--bg-surface)' : 'var(--ink-primary)',
                borderColor:
                  topicsOpen || activeCategory !== 'all' ? 'var(--ink-primary)' : 'var(--border-input)',
              }}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Topics</span>
              {activeCategory !== 'all' && (
                <span className="opacity-80">· {CATEGORY_META[activeCategory].shortLabel}</span>
              )}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  topicsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {activeCategory !== 'all' && (
              <button
                type="button"
                onClick={() => handleSelectTopic('all')}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3 border font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:border-[var(--ink-primary)] cursor-pointer transition-colors"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                <span>Clear Topic</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="relative w-full sm:w-[300px]">
            <Search className="w-4 h-4 absolute left-3 top-[13px] text-[var(--ink-muted)] pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter archive…"
              aria-label="Filter dispatches by keyword"
              className="w-full h-[42px] pl-9 pr-9 border bg-[var(--bg-surface)] text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-placeholder)] focus:outline-none focus:border-[var(--focus-ring)]"
              style={{ borderColor: 'var(--border-input)' }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear filter"
                className="absolute right-0 top-0 h-[42px] w-9 inline-flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Topics Toggle Panel */}
        {topicsOpen && (
          <div
            id="journal-topics-panel"
            role="group"
            aria-label="Filter dispatches by topic"
            className="border-x border-b p-4 sm:p-5 flex flex-wrap items-center gap-2.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            {TOPIC_OPTIONS.map((opt) => {
              const active = activeCategory === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectTopic(opt.id)}
                  className="inline-flex items-center gap-2 min-h-[40px] px-3.5 border font-mono-meta text-[11px] uppercase tracking-[0.07em] cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--ink-primary)' : 'var(--bg-canvas)',
                    color: active ? 'var(--bg-surface)' : 'var(--ink-primary)',
                    borderColor: active ? 'var(--ink-primary)' : 'var(--border-hairline)',
                  }}
                >
                  {opt.id !== 'all' && (
                    <span
                      className="w-1.5 h-1.5 shrink-0"
                      style={{
                        backgroundColor: active ? '#DFBC68' : CATEGORY_META[opt.id].dotColor,
                      }}
                    />
                  )}
                  <span>{opt.label}</span>
                  <span className="opacity-65 tabular-nums">({counts[opt.id]})</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Festive Banner on both Phone & Broadsheet when active */}
        {activeEdition !== 'none' && (
          <FestiveGreetingBanner slot="journal" className="mt-6" />
        )}

        {/* Live Match Count */}
        <div className="mt-5 font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          Showing {filtered.length} {filtered.length === 1 ? 'dispatch' : 'dispatches'}
          {activeCategory !== 'all' ? ` in ${CATEGORY_META[activeCategory].label}` : ''}
          {query.trim() ? ` for “${query.trim()}”` : ''}
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div
            data-theme-tile="true"
            className="mt-10 border p-12 text-center"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <h2 className="font-display text-[22px] font-semibold text-[var(--ink-primary)]">
              No matching dispatches
            </h2>
            <p className="mt-2 text-[14px] text-[var(--ink-muted)]">
              Try clearing your filter or choosing another topic option.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                onNavigate('/journal');
              }}
              className="mt-6 min-h-[44px] px-6 font-mono-meta text-[11px] uppercase tracking-[0.08em] cursor-pointer"
              style={{
                backgroundColor: 'var(--ink-primary)',
                color: 'var(--bg-surface)',
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Mobile (< md): Original vertical single-column UI kept strictly intact */}
            <div className="mt-8 grid grid-cols-1 gap-y-12 md:hidden">
              {filtered.map((essay, idx) => (
                <EssayCard
                  key={essay.id}
                  essay={essay}
                  onNavigate={onNavigate}
                  priority={idx < 2}
                />
              ))}
            </div>

            {/* Tablet & Desktop (md+): Crisp Hairline-Ruled Newspaper Broadsheet */}
            <div className="hidden md:block mt-8">
              {/* Double-Rule Broadsheet Edition Strip */}
              <div
                data-theme-tile="true"
                className="border-t-2 border-b py-3 px-2 mb-0 flex items-center justify-between gap-4"
                style={{
                  borderTopColor:
                    activeEdition === 'christmas'
                      ? 'var(--season-pine)'
                      : activeEdition === 'new-year'
                        ? 'var(--season-brass)'
                        : 'var(--border-strong)',
                  borderBottomColor: 'var(--border-hairline)',
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {activeEdition === 'christmas' && (
                    <TwinBellsOrnament className="w-10 h-7 shrink-0" />
                  )}
                  {activeEdition === 'new-year' && (
                    <EditorialStarEmblem slot="journal" className="w-6 h-6 shrink-0" />
                  )}
                  <span className="font-mono-meta text-[11px] uppercase tracking-[0.09em] text-[var(--ink-primary)] whitespace-nowrap">
                    Alter Broadsheet{editionSuffix}
                  </span>
                  {activeEdition === 'christmas' && (
                    <EditorialPineTree slot="journal" className="w-6 h-8 shrink-0" />
                  )}
                </div>

                <div className="flex items-center justify-end gap-4 min-w-0">
                  {activeEdition !== 'none' ? (
                    <SeasonalWishLine compact className="justify-end" />
                  ) : (
                    <span className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums whitespace-nowrap">
                      {filtered.length} Cutout{filtered.length === 1 ? '' : 's'} · Dhaka & South Asia
                    </span>
                  )}
                </div>
              </div>

              {/* Ruled Cutout Grid */}
              <div
                className="grid grid-cols-6 lg:grid-cols-12 border-x border-b"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                {filtered.map((essay, idx) => {
                  const { variant, colSpanClass } = getDesktopPlacement(idx, filtered.length);
                  // Crisp internal hairline borders with zero double-thickness outer edges
                  const isFirstRowDesktop = filtered.length <= 2 || idx < 2;
                  const isRightColDesktop =
                    (filtered.length === 1) ||
                    (filtered.length === 2 && idx === 1) ||
                    (filtered.length === 3 && (idx === 1 || idx === 2)) ||
                    (filtered.length >= 4 && (idx % 4 === 1 || idx % 4 === 3));

                  const ruleClasses = [
                    !isFirstRowDesktop ? 'lg:border-t' : '',
                    idx > 0 ? 'md:border-t lg:border-t-0' : '',
                    !isRightColDesktop ? 'lg:border-r' : '',
                    // Tablet vertical rule for side-by-side pairs (cleared on desktop outer edge)
                    filtered.length === 2 && idx === 0 ? 'md:border-r' : '',
                    filtered.length === 3 && idx === 1 ? 'md:border-r lg:border-r-0' : '',
                    filtered.length >= 4 && idx % 4 === 1 ? 'md:border-r lg:border-r-0' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  // Ensure clean top divider for desktop row 2+
                  const desktopRowDivider =
                    filtered.length >= 3 && idx >= 2 ? 'lg:border-t' : '';

                  return (
                    <div
                      key={essay.id}
                      className={`${colSpanClass} min-w-0 ${ruleClasses} ${desktopRowDivider}`}
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <BroadsheetCutout
                        essay={essay}
                        variant={variant}
                        onNavigate={onNavigate}
                        priority={idx < 2}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
};
