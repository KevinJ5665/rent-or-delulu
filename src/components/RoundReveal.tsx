import React, { useEffect } from 'react';
import { ArrowRight, Users, TrendingUp, Award } from 'lucide-react';
import {
  CurrencyInfo,
  Listing,
  ListingCommunityStats,
  ReferenceCurrency,
  RoundResult
} from '../types';
import { computeCommunityBenchmark, convertCurrency, formatMoney } from '../utils/game';

interface RoundRevealProps {
  listing: Listing;
  result: RoundResult;
  currencies: Record<string, CurrencyInfo>;
  refCurrency: ReferenceCurrency;
  liveStats?: ListingCommunityStats;
  onNext: () => void;
  nextLabel: string;
}

const TIER_STYLES: Record<string, string> = {
  'spot-on': 'bg-emerald-700/15 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300 border-emerald-700/25 dark:border-emerald-400/30',
  close: 'bg-amber-600/15 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300 border-amber-600/25 dark:border-amber-400/30',
  mild: 'bg-orange-600/15 text-orange-900 dark:bg-orange-500/15 dark:text-orange-300 border-orange-600/25 dark:border-orange-400/30',
  delulu: 'bg-red-700/15 text-red-800 dark:bg-red-500/15 dark:text-red-300 border-red-700/25 dark:border-red-400/30'
};

export const RoundReveal: React.FC<RoundRevealProps> = ({
  listing,
  result,
  currencies,
  refCurrency,
  liveStats,
  onNext,
  nextLabel
}) => {
  const { evalData, guess, actualRent } = result;
  const benchmark = computeCommunityBenchmark(listing, evalData.pctError, liveStats);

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

  const toPos = (v: number) =>
    Math.max(0, Math.min(100, ((v - listing.sliderMin) / (listing.sliderMax - listing.sliderMin)) * 100));

  const guessPos = toPos(guess);
  const actualPos = toPos(actualRent);
  const leftPos = Math.min(guessPos, actualPos);
  const gapWidth = Math.abs(guessPos - actualPos);

  const actualConverted = convertCurrency(actualRent, listing.currency, refCurrency, currencies);
  const showConverted = listing.currency !== refCurrency;

  return (
    <section className="rounded-2xl border border-paper-border dark:border-studio-border bg-paper-card dark:bg-studio-card p-4 sm:p-6 shadow-sm space-y-5 animate-fade-up">
      {/* Verdict Banner */}
      <div className={`rounded-xl border px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 ${TIER_STYLES[evalData.tier]}`}>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg">{evalData.tile}</span>
            <h3 className="font-serif text-2xl sm:text-3xl leading-none">
              {evalData.verdict}
            </h3>
            {evalData.subtag && (
              <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-black/5 dark:bg-white/10">
                {evalData.subtag}
              </span>
            )}
          </div>
          <p className="text-xs font-mono mt-1 opacity-85">
            Off by {Math.round(evalData.pctError)}% ({evalData.signedPct >= 0 ? '+' : ''}
            {Math.round(evalData.signedPct)}%)
          </p>
        </div>

        <div className="text-right">
          <div className="text-2xl sm:text-3xl font-mono font-semibold tabular-nums">
            +{evalData.points}
          </div>
          <div className="text-[11px] font-mono uppercase opacity-75">out of 1,000 pts</div>
        </div>
      </div>

      {/* Actual vs Your Guess Comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl border border-paper-border dark:border-studio-border bg-paper-subtle/60 dark:bg-studio-subtle/60 p-3.5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-paper-muted dark:text-studio-muted">
            Actual Market Rent
          </div>
          <div className="text-2xl font-mono font-semibold tabular-nums text-paper-ink dark:text-studio-ink mt-1">
            {formatMoney(actualRent, listing.currency, currencies)}
            <span className="text-xs font-normal text-paper-muted dark:text-studio-muted"> / mo</span>
          </div>
          {showConverted && (
            <div className="text-xs font-mono text-accent-day dark:text-accent-night mt-0.5 tabular-nums">
              ≈ {formatMoney(actualConverted, refCurrency, currencies)} / mo ({refCurrency})
            </div>
          )}
        </div>

        <div className="rounded-xl border border-paper-border dark:border-studio-border bg-paper-bg/60 dark:bg-studio-bg/60 p-3.5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-paper-muted dark:text-studio-muted">
            Your Valuation
          </div>
          <div className="text-2xl font-mono font-semibold tabular-nums text-paper-ink dark:text-studio-ink mt-1">
            {formatMoney(guess, listing.currency, currencies)}
            <span className="text-xs font-normal text-paper-muted dark:text-studio-muted"> / mo</span>
          </div>
          <div className="text-xs font-mono text-paper-muted dark:text-studio-muted mt-0.5">
            Local salary benchmark: {listing.locality.medianLocalSalary}
          </div>
        </div>
      </div>

      {/* Visual Range Accuracy Gauge */}
      <div className="space-y-2 pt-1">
        <div className="relative h-3 rounded-full bg-paper-subtle dark:bg-studio-subtle border border-paper-border dark:border-studio-border">
          {/* Gap highlight */}
          <div
            className="absolute top-0 bottom-0 bg-accent-day/30 dark:bg-accent-night/35 rounded-full"
            style={{ left: `${leftPos}%`, width: `${Math.max(1.5, gapWidth)}%` }}
          />
          {/* Actual Marker */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-emerald-600 dark:bg-emerald-400 border-2 border-white dark:border-studio-card shadow"
            style={{ left: `${actualPos}%` }}
            title="Actual Rent"
          />
          {/* Guess Marker */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-paper-ink dark:bg-studio-ink border-2 border-white dark:border-studio-card shadow"
            style={{ left: `${guessPos}%` }}
            title="Your Guess"
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-mono text-paper-muted dark:text-studio-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400 inline-block" />
            Actual
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-paper-ink dark:bg-studio-ink inline-block" />
            Your Guess
          </span>
        </div>
      </div>

      {/* Editorial Reality Check */}
      <blockquote className="border-l-2 border-accent-day dark:border-accent-night pl-3.5 py-0.5 text-sm text-paper-ink dark:text-studio-ink leading-relaxed">
        {listing.realityCheck}
      </blockquote>

      {/* Community Stats Strip */}
      <div className="rounded-xl bg-paper-subtle/70 dark:bg-studio-subtle/70 border border-paper-border/80 dark:border-studio-border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-paper-ink dark:text-studio-ink font-medium">
          <Award className="w-4 h-4 text-accent-day dark:text-accent-night shrink-0" />
          <span>
            You beat <strong className="font-mono">{benchmark.beatPct}%</strong> of players on this flat
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px] text-paper-muted dark:text-studio-muted">
          <span className="inline-flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            Avg guess: {formatMoney(benchmark.avgGuess, listing.currency, currencies, true)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {benchmark.sampleSize.toLocaleString()} {benchmark.isLive ? 'live' : 'baseline'}
          </span>
        </div>
      </div>

      {/* Next Round Button */}
      <button
        type="button"
        onClick={onNext}
        className="w-full py-3.5 px-5 rounded-xl bg-accent-day dark:bg-accent-night text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.99] transition-all shadow-sm"
      >
        <span>{nextLabel}</span>
        <ArrowRight className="w-4 h-4" />
        <span className="hidden sm:inline text-xs font-mono opacity-75">[Enter]</span>
      </button>
    </section>
  );
};
