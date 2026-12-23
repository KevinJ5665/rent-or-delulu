import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Sparkles,
  ChevronDown,
  ChevronUp,
  TrainFront,
  Compass,
  Wallet,
  Lock,
  Unlock,
  Flame
} from 'lucide-react';
import { CurrencyInfo, GlossaryEntry, Listing } from '../types';
import { countryCodeToFlag } from '../utils/game';
import { PropertyVisual } from './PropertyVisual';
import { GlossaryTooltip } from './GlossaryTooltip';

interface PropertyCardProps {
  listing: Listing;
  glossary: Record<string, GlossaryEntry>;
  currencies: Record<string, CurrencyInfo>;
  roundLabel: string;
  onHintOpened: (count: number) => void;
  locked: boolean;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  listing,
  glossary,
  roundLabel,
  onHintOpened,
  locked
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [unlockedHints, setUnlockedHints] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false
  ]);

  useEffect(() => {
    setDrawerOpen(false);
    setUnlockedHints([false, false, false]);
  }, [listing.id]);

  const revealHint = (idx: 0 | 1 | 2) => {
    setUnlockedHints((prev) => {
      if (prev[idx]) return prev;
      const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
      next[idx] = true;
      const total = next.filter(Boolean).length;
      onHintOpened(total);
      return next;
    });
  };

  const revealAllHints = () => {
    const already = unlockedHints.filter(Boolean).length;
    if (already < 3) {
      setUnlockedHints([true, true, true]);
      onHintOpened(3);
    }
    setDrawerOpen(true);
  };

  const openedCount = unlockedHints.filter(Boolean).length;
  const typeEntry = listing.specs.typeGlossaryKey
    ? glossary[listing.specs.typeGlossaryKey]
    : null;

  return (
    <article className="rounded-2xl border border-paper-border dark:border-studio-border bg-paper-card dark:bg-studio-card shadow-sm overflow-visible">
      {/* Header strip */}
      <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3.5 border-b border-paper-border/80 dark:border-studio-border flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-semibold uppercase tracking-wider bg-paper-subtle dark:bg-studio-subtle text-paper-ink dark:text-studio-ink border border-paper-border dark:border-studio-border">
              {roundLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-paper-muted dark:text-studio-muted">
              <span>{countryCodeToFlag(listing.countryCode)}</span>
              <span>{listing.country}</span>
              <span className="opacity-40">·</span>
              <span>{listing.region}</span>
            </span>
            {listing.isBoss && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider bg-accent-day/15 dark:bg-accent-night/20 text-accent-day dark:text-accent-night">
                <Flame className="w-3 h-3" />
                Delulu Boss Round
              </span>
            )}
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl leading-tight text-paper-ink dark:text-studio-ink">
            {listing.neighborhood}
          </h2>
          <p className="text-sm text-paper-muted dark:text-studio-muted flex items-center gap-1 mt-0.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-accent-day dark:text-accent-night" />
            <span>{listing.city}, {listing.country}</span>
          </p>
        </div>

        {/* Always-Visible Baseline Context Pills */}
        <div className="flex flex-wrap gap-1.5 sm:justify-end text-[11px] font-mono">
          <span className="px-2.5 py-1 rounded-md bg-paper-subtle dark:bg-studio-subtle text-paper-ink dark:text-studio-ink border border-paper-border/70 dark:border-studio-border">
            {listing.locality.urbanTier}
          </span>
          <span className="px-2.5 py-1 rounded-md bg-paper-subtle dark:bg-studio-subtle text-paper-muted dark:text-studio-muted border border-paper-border/70 dark:border-studio-border">
            Pop {listing.locality.metroPop}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 sm:p-6 space-y-4">
        {/* Architectural Visual Carousel */}
        <PropertyVisual listing={listing} />

        {/* 4-Column Hard Specs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-xl border border-paper-border/80 dark:border-studio-border bg-paper-bg/60 dark:bg-studio-bg/60 px-3 py-2.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-paper-muted dark:text-studio-muted">
              Unit Type
            </div>
            <div className="text-sm font-semibold text-paper-ink dark:text-studio-ink mt-0.5 flex items-center">
              <span>{listing.specs.type}</span>
              {typeEntry && <GlossaryTooltip entry={typeEntry} compact />}
            </div>
          </div>

          <div className="rounded-xl border border-paper-border/80 dark:border-studio-border bg-paper-bg/60 dark:bg-studio-bg/60 px-3 py-2.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-paper-muted dark:text-studio-muted">
              Living Area
            </div>
            <div className="text-sm font-semibold font-mono tabular-nums text-paper-ink dark:text-studio-ink mt-0.5">
              {listing.specs.areaSqFt.toLocaleString()} sq ft
              <span className="text-[11px] font-normal text-paper-muted dark:text-studio-muted ml-1">
                ({Math.round(listing.specs.areaSqFt * 0.0929)}m²)
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-paper-border/80 dark:border-studio-border bg-paper-bg/60 dark:bg-studio-bg/60 px-3 py-2.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-paper-muted dark:text-studio-muted">
              Furnishing
            </div>
            <div className="text-sm font-semibold text-paper-ink dark:text-studio-ink mt-0.5 truncate">
              {listing.specs.furnishing}
            </div>
          </div>

          <div className="rounded-xl border border-paper-border/80 dark:border-studio-border bg-paper-bg/60 dark:bg-studio-bg/60 px-3 py-2.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-paper-muted dark:text-studio-muted">
              Floor / Style
            </div>
            <div className="text-sm font-semibold text-paper-ink dark:text-studio-ink mt-0.5 truncate">
              {listing.specs.floor}
            </div>
          </div>
        </div>

        {/* Regional Flags & Local Terms with ⓘ Global Translator */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-paper-muted dark:text-studio-muted">
              Lease Terms &amp; Red/Green Flags
            </span>
            <span className="text-[11px] text-paper-muted dark:text-studio-muted">
              Tap <span className="text-accent-day dark:text-accent-night font-semibold">ⓘ</span> for global equivalents
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {listing.tags.map((tag, i) => {
              const gEntry = tag.glossaryKey ? glossary[tag.glossaryKey] : null;
              return (
                <div
                  key={i}
                  className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium bg-paper-subtle dark:bg-studio-subtle text-paper-ink dark:text-studio-ink border border-paper-border dark:border-studio-border"
                >
                  <span>{tag.label}</span>
                  {gEntry && <GlossaryTooltip entry={gEntry} />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Progressive Locality Hint Dossier (Zero-Knowledge Friendly) */}
        <div className="rounded-xl border border-paper-border dark:border-studio-border bg-paper-bg/50 dark:bg-studio-bg/50 overflow-hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-paper-subtle/60 dark:hover:bg-studio-subtle/60 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent-day dark:text-accent-night shrink-0" />
              <div>
                <div className="text-xs font-semibold text-paper-ink dark:text-studio-ink">
                  New to {listing.city}? Open Locality Intel Hints
                </div>
                <div className="text-[11px] text-paper-muted dark:text-studio-muted">
                  Free clues (Global Twin · Transit · Local Salary) — 0 hints earns No-Hint Purist seal
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 ml-2">
              {openedCount > 0 && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-accent-day/15 dark:bg-accent-night/20 text-accent-day dark:text-accent-night">
                  {openedCount}/3
                </span>
              )}
              {drawerOpen ? (
                <ChevronUp className="w-4 h-4 text-paper-muted dark:text-studio-muted" />
              ) : (
                <ChevronDown className="w-4 h-4 text-paper-muted dark:text-studio-muted" />
              )}
            </div>
          </button>

          {drawerOpen && (
            <div className="px-4 pb-4 pt-1 space-y-2.5 border-t border-paper-border/60 dark:border-studio-border animate-fade-up">
              {/* Clue 1: Global Neighborhood Twin */}
              <div className="rounded-lg border border-paper-border/80 dark:border-studio-border bg-paper-card dark:bg-studio-card p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-paper-ink dark:text-studio-ink">
                    <Compass className="w-3.5 h-3.5 text-accent-day dark:text-accent-night" />
                    1. Global Neighborhood Twin
                  </div>
                  {!unlockedHints[0] && !locked ? (
                    <button
                      type="button"
                      onClick={() => revealHint(0)}
                      className="inline-flex items-center gap-1 text-[11px] font-mono font-medium px-2.5 py-1 rounded bg-paper-ink text-paper-bg dark:bg-studio-ink dark:text-studio-bg hover:opacity-90"
                    >
                      <Lock className="w-3 h-3" /> Reveal Clue
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase text-emerald-700 dark:text-emerald-400">
                      <Unlock className="w-3 h-3" /> Unlocked
                    </span>
                  )}
                </div>
                {(unlockedHints[0] || locked) && (
                  <p className="text-xs text-paper-muted dark:text-studio-muted mt-1.5 leading-relaxed">
                    {listing.locality.globalTwin}
                  </p>
                )}
              </div>

              {/* Clue 2: Urban & Transit Index */}
              <div className="rounded-lg border border-paper-border/80 dark:border-studio-border bg-paper-card dark:bg-studio-card p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-paper-ink dark:text-studio-ink">
                    <TrainFront className="w-3.5 h-3.5 text-accent-day dark:text-accent-night" />
                    2. Urbanization &amp; Transit Pressure
                  </div>
                  {!unlockedHints[1] && !locked ? (
                    <button
                      type="button"
                      onClick={() => revealHint(1)}
                      className="inline-flex items-center gap-1 text-[11px] font-mono font-medium px-2.5 py-1 rounded bg-paper-ink text-paper-bg dark:bg-studio-ink dark:text-studio-bg hover:opacity-90"
                    >
                      <Lock className="w-3 h-3" /> Reveal Clue
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase text-emerald-700 dark:text-emerald-400">
                      <Unlock className="w-3 h-3" /> Unlocked
                    </span>
                  )}
                </div>
                {(unlockedHints[1] || locked) && (
                  <p className="text-xs text-paper-muted dark:text-studio-muted mt-1.5 leading-relaxed">
                    <strong className="text-paper-ink dark:text-studio-ink">
                      Urban Index {listing.locality.urbanIndex}/100 ({listing.locality.density} density):
                    </strong>{' '}
                    {listing.locality.transitVibe}
                  </p>
                )}
              </div>

              {/* Clue 3: Local Income Anchor */}
              <div className="rounded-lg border border-paper-border/80 dark:border-studio-border bg-paper-card dark:bg-studio-card p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-paper-ink dark:text-studio-ink">
                    <Wallet className="w-3.5 h-3.5 text-accent-day dark:text-accent-night" />
                    3. Local Mid-Career Salary Anchor
                  </div>
                  {!unlockedHints[2] && !locked ? (
                    <button
                      type="button"
                      onClick={() => revealHint(2)}
                      className="inline-flex items-center gap-1 text-[11px] font-mono font-medium px-2.5 py-1 rounded bg-paper-ink text-paper-bg dark:bg-studio-ink dark:text-studio-bg hover:opacity-90"
                    >
                      <Lock className="w-3 h-3" /> Reveal Clue
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase text-emerald-700 dark:text-emerald-400">
                      <Unlock className="w-3 h-3" /> Unlocked
                    </span>
                  )}
                </div>
                {(unlockedHints[2] || locked) && (
                  <p className="text-xs text-paper-muted dark:text-studio-muted mt-1.5 leading-relaxed">
                    Typical mid-career professional take-home in {listing.city}:{' '}
                    <strong className="font-mono text-paper-ink dark:text-studio-ink">
                      {listing.locality.medianLocalSalary}
                    </strong>
                    . (Global renters typically spend 30%–55% of local income in prime cores.)
                  </p>
                )}
              </div>

              {!locked && openedCount < 3 && (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={revealAllHints}
                    className="text-[11px] font-mono text-paper-muted dark:text-studio-muted hover:text-accent-day dark:hover:text-accent-night underline underline-offset-2"
                  >
                    Unlock all 3 clues
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
