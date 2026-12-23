import React, { useEffect, useMemo } from 'react';
import {
  CurrencyInfo,
  Listing,
  ListingCommunityStats,
  ReferenceCurrency,
  RoundResult
} from '../types';
import {
  computeRealCommunityStats,
  convertCurrency,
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
  canGoPrevious?: boolean;
  onGoPrevious?: () => void;
  previousLabel?: string;
  reviewNotice?: string | null;
  onReturnToActive?: () => void;
  returnToActiveLabel?: string;
}

const TIER_STYLES: Record<string, { box: string; text: string; bar: string }> = {
  'spot-on': {
    box: 'bg-verdict-exactBg dark:bg-verdict-exactDarkBg border-verdict-exactText/25 dark:border-verdict-exactDarkText/30',
    text: 'text-verdict-exactText dark:text-verdict-exactDarkText',
    bar: 'bg-verdict-exactText dark:bg-verdict-exactDarkText'
  },
  close: {
    box: 'bg-verdict-closeBg dark:bg-verdict-closeDarkBg border-verdict-closeText/25 dark:border-verdict-closeDarkText/30',
    text: 'text-verdict-closeText dark:text-verdict-closeDarkText',
    bar: 'bg-verdict-closeText dark:bg-verdict-closeDarkText'
  },
  mild: {
    box: 'bg-verdict-midBg dark:bg-verdict-midDarkBg border-verdict-midText/25 dark:border-verdict-midDarkText/30',
    text: 'text-verdict-midText dark:text-verdict-midDarkText',
    bar: 'bg-verdict-midText dark:bg-verdict-midDarkText'
  },
  delulu: {
    box: 'bg-verdict-farBg dark:bg-verdict-farDarkBg border-verdict-farText/25 dark:border-verdict-farDarkText/30',
    text: 'text-verdict-farText dark:text-verdict-farDarkText',
    bar: 'bg-verdict-farText dark:bg-verdict-farDarkText'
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
  nextLabel,
  canGoPrevious = false,
  onGoPrevious,
  previousLabel = 'Previous result',
  reviewNotice = null,
  onReturnToActive,
  returnToActiveLabel
}) => {
  const { evalData, guess, actualRent } = result;
  const style = TIER_STYLES[evalData.tier] || TIER_STYLES.mild;
  const realCommunity = computeRealCommunityStats(evalData.pctError, liveStats);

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

  const maxVal = Math.max(guess, actualRent, 1);
  const guessPct = Math.max(8, Math.round((guess / maxVal) * 100));
  const actualPct = Math.max(8, Math.round((actualRent / maxVal) * 100));

  const actualConverted = convertCurrency(actualRent, listing.currency, refCurrency, currencies);
  const showConverted = listing.currency !== refCurrency;

  return (
    <section className="h-full flex flex-col justify-between rounded-md border border-stone-rule dark:border-forest-rule bg-stone-surface dark:bg-forest-surface p-5 sm:p-6 gap-5">
      <div className="space-y-4">
        {reviewNotice && (
          <div className="rounded border border-stone-rule dark:border-forest-rule bg-stone-well dark:bg-forest-well px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-ink-secondary dark:text-forest-secondary">
              {reviewNotice}
            </span>
            {onReturnToActive && returnToActiveLabel && (
              <button
                type="button"
                onClick={onReturnToActive}
                className="font-semibold text-pine dark:text-pine-light underline underline-offset-2"
              >
                {returnToActiveLabel}
              </button>
            )}
          </div>
        )}

        {/* Verdict Box */}
        <div className={`rounded border px-4 py-3.5 flex items-center justify-between gap-3 ${style.box}`}>
          <div>
            <h3 className={`font-display text-2xl font-semibold leading-tight ${style.text}`}>
              {evalData.verdict}
            </h3>
            <p className="text-xs text-ink-secondary dark:text-forest-secondary mt-0.5">
              {evalData.subtag ? `${evalData.subtag}. ` : ''}
              {Math.round(evalData.pctError)}% {evalData.signedPct >= 0 ? 'above' : 'below'} estimated market rent.
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className={`text-2xl font-bold tabular-nums ${style.text}`}>
              +{evalData.points}
            </div>
            <div className="text-[11px] text-ink-muted dark:text-forest-muted">of 1,000 pts</div>
          </div>
        </div>

        {/* Visual Comparison Bars */}
        <div className="rounded border border-stone-rule dark:border-forest-rule bg-stone-well/65 dark:bg-forest-well/65 p-4 space-y-3.5">
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <span className="text-xs font-semibold text-ink-primary dark:text-forest-ink">
                Market benchmark
              </span>
              <div className="text-right">
                <span className="text-lg font-bold tabular-nums text-ink-primary dark:text-forest-ink">
                  {formatMoney(actualRent, listing.currency, currencies)}
                </span>
                <span className="text-xs text-ink-muted dark:text-forest-muted"> / mo</span>
                {showConverted && (
                  <span className="ml-2 text-xs font-medium text-pine dark:text-pine-light tabular-nums">
                    ({formatMoney(actualConverted, refCurrency, currencies)})
                  </span>
                )}
              </div>
            </div>
            <div className="h-3 rounded-sm bg-stone-rule dark:bg-forest-rule overflow-hidden">
              <div className={`h-full ${style.bar}`} style={{ width: `${actualPct}%` }} />
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <span className="text-xs font-medium text-ink-secondary dark:text-forest-secondary">
                Your estimate
              </span>
              <span className="text-sm font-semibold tabular-nums text-ink-secondary dark:text-forest-secondary">
                {formatMoney(guess, listing.currency, currencies)} / mo
              </span>
            </div>
            <div className="h-2.5 rounded-sm bg-stone-rule dark:bg-forest-rule overflow-hidden">
              <div
                className="h-full bg-ink-secondary dark:bg-forest-secondary"
                style={{ width: `${guessPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Context Note */}
        <p className="text-sm leading-relaxed text-ink-primary dark:text-forest-ink">
          {listing.realityCheck}
        </p>

        {/* Cross-City Comparison */}
        {globalComparisons.length > 0 && (
          <div className="border-t border-stone-rule dark:border-forest-rule pt-3.5 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted dark:text-forest-muted">
              Same monthly budget elsewhere
            </div>
            <ul className="space-y-1.5">
              {globalComparisons.map((cmp) => (
                <li
                  key={cmp.city}
                  className="text-xs text-ink-secondary dark:text-forest-secondary flex items-baseline gap-2"
                >
                  <span className="font-semibold text-ink-primary dark:text-forest-ink shrink-0">
                    {cmp.city} ({cmp.countryCode}):
                  </span>
                  <span>{cmp.ratioText}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Strictly Honest Community Metrics */}
        <div className="border-t border-stone-rule dark:border-forest-rule pt-3 text-xs text-ink-muted dark:text-forest-muted flex flex-wrap items-center justify-between gap-2">
          {realCommunity ? (
            <>
              <span>
                More accurate than <strong className="text-ink-primary dark:text-forest-ink">{realCommunity.beatPct}%</strong> of {realCommunity.playCount} recorded {realCommunity.playCount === 1 ? 'entry' : 'entries'}
              </span>
              <span className="tabular-nums">
                Mean estimate: {formatMoney(realCommunity.avgGuess, listing.currency, currencies, true)}
              </span>
            </>
          ) : (
            <span>
              Local salary reference: {listing.locality.medianLocalSalary}. Curated 2026 market estimate.
            </span>
          )}
        </div>
      </div>

      {/* Navigation Footer: Previous Result + Next Action */}
      <div className={canGoPrevious && onGoPrevious ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5' : ''}>
        {canGoPrevious && onGoPrevious && (
          <button
            type="button"
            onClick={onGoPrevious}
            className="py-3.5 px-4 rounded border border-stone-strong dark:border-forest-strong bg-stone-canvas dark:bg-forest-canvas hover:bg-stone-well dark:hover:bg-forest-well text-ink-primary dark:text-forest-ink font-semibold text-sm transition-colors"
          >
            {previousLabel}
          </button>
        )}
        <button
          type="button"
          onClick={onNext}
          className="w-full py-3.5 px-5 rounded bg-ink-primary hover:bg-ink-secondary dark:bg-pine-darkbtn dark:hover:bg-pine-darkhover text-stone-surface font-semibold text-sm sm:text-base transition-colors"
        >
          {nextLabel}
        </button>
      </div>
    </section>
  );
};
