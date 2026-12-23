import React, { useEffect, useMemo } from 'react';
import { ArrowRight, Users, Globe2 } from 'lucide-react';
import {
  CurrencyInfo,
  Listing,
  ListingCommunityStats,
  ReferenceCurrency,
  RoundResult
} from '../types';
import {
  computeCommunityBenchmark,
  convertCurrency,
  countryCodeToFlag,
  formatMoney,
  getGlobalRentComparisons
} from '../utils/game';

interface RoundRevealProps {
  listing: Listing;
  allListings: Listing[];
  result: RoundResult;
  currencies: Record<string, CurrencyInfo>;
  refCurrency: ReferenceCurrency;
  liveStats?: ListingCommunityStats;
  onNext: () => void;
  nextLabel: string;
}

const TIER_THEME: Record<string, { bg: string; badge: string; bar: string }> = {
  'spot-on': {
    bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60',
    badge: 'text-emerald-700 dark:text-emerald-300',
    bar: 'bg-emerald-500'
  },
  close: {
    bg: 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800/60',
    badge: 'text-sky-700 dark:text-sky-300',
    bar: 'bg-sky-500'
  },
  mild: {
    bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60',
    badge: 'text-amber-700 dark:text-amber-300',
    bar: 'bg-amber-500'
  },
  delulu: {
    bg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60',
    badge: 'text-rose-700 dark:text-rose-300',
    bar: 'bg-rose-500'
  }
};

export const RoundReveal: React.FC<RoundRevealProps> = ({
  listing,
  allListings,
  result,
  currencies,
  refCurrency,
  liveStats,
  onNext,
  nextLabel
}) => {
  const { evalData, guess, actualRent } = result;
  const theme = TIER_THEME[evalData.tier] || TIER_THEME.mild;
  const benchmark = computeCommunityBenchmark(listing, evalData.pctError, liveStats);

  const globalComparisons = useMemo(
    () => getGlobalRentComparisons(listing, allListings, currencies),
    [listing, allListings, currencies]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !document.querySelector('[data-modal-open="true"]')) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onNext]);

  // Visual bar heights/widths comparing Your Guess vs Actual Rent
  const maxVal = Math.max(guess, actualRent, 1);
  const guessPct = Math.max(12, Math.round((guess / maxVal) * 100));
  const actualPct = Math.max(12, Math.round((actualRent / maxVal) * 100));

  const actualConverted = convertCurrency(actualRent, listing.currency, refCurrency, currencies);
  const showConverted = listing.currency !== refCurrency;

  return (
    <section className="h-full flex flex-col justify-between rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#131A29] p-5 sm:p-6 shadow-soft dark:shadow-soft-dark gap-4 animate-pop">
      <div className="space-y-4">
        {/* Verdict Banner */}
        <div className={`rounded-2xl border px-4 py-3.5 flex items-center justify-between gap-3 ${theme.bg}`}>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">{evalData.tile}</span>
              <h3 className={`font-display text-2xl font-extrabold leading-none ${theme.badge}`}>
                {evalData.verdict}
              </h3>
            </div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1">
              {evalData.subtag ? `${evalData.subtag} · ` : ''}
              {Math.round(evalData.pctError)}% {evalData.signedPct >= 0 ? 'higher' : 'lower'} than real rent
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className={`font-display text-2xl sm:text-3xl font-extrabold tabular-nums ${theme.badge}`}>
              +{evalData.points}
            </div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">of 1,000</div>
          </div>
        </div>

        {/* Direct Visual Comparison Bars (Size-Comparison Style!) */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3.5">
          {/* Actual Rent Bar */}
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Actual Rent
              </span>
              <div className="text-right">
                <span className="font-display text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
                  {formatMoney(actualRent, listing.currency, currencies)}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400"> / mo</span>
                {showConverted && (
                  <span className="ml-2 text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                    (≈ {formatMoney(actualConverted, refCurrency, currencies)})
                  </span>
                )}
              </div>
            </div>
            <div className="h-4 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className={`h-full rounded-full animate-bar ${theme.bar}`}
                style={{ width: `${actualPct}%` }}
              />
            </div>
          </div>

          {/* Your Guess Bar */}
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Your Guess
              </span>
              <span className="font-display text-base font-bold tabular-nums text-slate-700 dark:text-slate-300">
                {formatMoney(guess, listing.currency, currencies)} / mo
              </span>
            </div>
            <div className="h-3.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-slate-500 dark:bg-slate-400 animate-bar"
                style={{ width: `${guessPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Plain-English Takeaway */}
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 font-medium px-1">
          {listing.realityCheck}
        </p>

        {/* Learn-as-you-play: What Else This Rent Buys Globally */}
        {globalComparisons.length > 0 && (
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <Globe2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>For the same money around the world</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {globalComparisons.map((cmp) => (
                <div
                  key={cmp.city}
                  className="rounded-xl bg-slate-50 dark:bg-slate-800/70 px-3 py-2 text-xs"
                >
                  <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>{countryCodeToFlag(cmp.countryCode)}</span>
                    <span>{cmp.city}</span>
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                    {cmp.ratioText}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Simple Community Line */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Users className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Beat <strong className="text-slate-900 dark:text-white">{benchmark.beatPct}%</strong> of players
          </span>
          <span>
            Average guess:{' '}
            <strong className="text-slate-800 dark:text-slate-200 tabular-nums">
              {formatMoney(benchmark.avgGuess, listing.currency, currencies, true)}
            </strong>
          </span>
        </div>
      </div>

      {/* Next CTA */}
      <button
        type="button"
        onClick={onNext}
        className="w-full py-4 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-display font-bold text-base sm:text-lg flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.99]"
      >
        <span>{nextLabel}</span>
        <ArrowRight className="w-5 h-5" />
      </button>
    </section>
  );
};
