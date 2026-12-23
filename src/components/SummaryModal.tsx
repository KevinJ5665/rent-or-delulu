import React, { useState } from 'react';
import { CurrencyInfo, DailyAggregateStats, RoundResult } from '../types';
import { buildShareText, formatMoney, getOverallRank } from '../utils/game';
import { downloadDeluluReceipt } from '../utils/receiptCanvas';
import { CloseMark } from './Icons';

interface SummaryModalProps {
  open: boolean;
  onClose: () => void;
  dayNumber: number;
  dayKey: string;
  results: RoundResult[];
  streak: number;
  dailyStats: DailyAggregateStats | null;
  currencies: Record<string, CurrencyInfo>;
  isDark: boolean;
  onStartEndless: () => void;
}

export const SummaryModal: React.FC<SummaryModalProps> = ({
  open,
  onClose,
  dayNumber,
  dayKey,
  results,
  streak,
  dailyStats,
  currencies,
  isDark,
  onStartEndless
}) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const totalScore = results.reduce((sum, r) => sum + r.evalData.points, 0);
  const noHints = results.every((r) => r.hintsOpened === 0);
  const rank = getOverallRank(totalScore);

  const handleCopy = async () => {
    const text = buildShareText(dayNumber, results, totalScore, noHints);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleDownload = () => {
    downloadDeluluReceipt({
      dayNumber,
      dayKey,
      results,
      totalScore,
      noHints,
      streak,
      currencies,
      isDark
    });
  };

  return (
    <div
      data-modal-open="true"
      className="fixed inset-0 z-50 bg-ink-primary/60 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-lg rounded-md border-2 border-stone-strong dark:border-forest-strong bg-stone-surface dark:bg-forest-surface p-6 space-y-5 my-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-pine dark:text-pine-light">
              Daily edition #{String(dayNumber).padStart(3, '0')} | {dayKey}
            </span>
            <h2 className="font-display text-3xl font-semibold text-ink-primary dark:text-forest-ink leading-tight mt-0.5">
              {rank}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close summary"
            className="p-1.5 rounded text-ink-muted dark:text-forest-muted hover:text-ink-primary dark:hover:text-forest-ink"
          >
            <CloseMark className="w-4 h-4" />
          </button>
        </div>

        {/* Key Figure Ledger Bar (Editorial hairline dividers, not 3 feature cards) */}
        <div className="rounded border border-stone-rule dark:border-forest-rule bg-stone-well dark:bg-forest-well p-4 flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-wide text-ink-muted dark:text-forest-muted">
              Final score
            </div>
            <div className="text-3xl font-bold tabular-nums text-ink-primary dark:text-forest-ink">
              {totalScore.toLocaleString()}{' '}
              <span className="text-sm font-normal text-ink-muted dark:text-forest-muted">/ 5,000</span>
            </div>
          </div>

          <div className="flex items-center gap-5 text-xs">
            <div>
              <div className="text-[11px] uppercase tracking-wide text-ink-muted dark:text-forest-muted">
                Streak
              </div>
              <div className="text-base font-bold tabular-nums text-ink-primary dark:text-forest-ink">
                {streak} {streak === 1 ? 'day' : 'days'}
              </div>
            </div>

            {dailyStats && dailyStats.totalPlayers > 0 && (
              <div className="border-l border-stone-rule dark:border-forest-rule pl-5">
                <div className="text-[11px] uppercase tracking-wide text-ink-muted dark:text-forest-muted">
                  Today's average
                </div>
                <div className="text-base font-bold tabular-nums text-ink-primary dark:text-forest-ink">
                  {dailyStats.avgScore.toLocaleString()} ({dailyStats.totalPlayers})
                </div>
              </div>
            )}
          </div>
        </div>

        {noHints && (
          <p className="text-xs font-medium text-pine dark:text-pine-light border border-pine/30 dark:border-pine-light/30 bg-pine-tint dark:bg-pine-darktint rounded px-3 py-2">
            Completed all five cities without opening any clues.
          </p>
        )}

        {/* Round Breakdown List */}
        <ol className="divide-y divide-stone-rule dark:divide-forest-rule border-y border-stone-rule dark:border-forest-rule max-h-60 overflow-y-auto">
          {results.map((r, i) => (
            <li key={r.listingId} className="py-2.5 flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <div className="font-semibold text-ink-primary dark:text-forest-ink truncate">
                  {i + 1}. {r.city}, {r.country} ({r.countryCode})
                </div>
                <div className="text-ink-muted dark:text-forest-muted tabular-nums mt-0.5">
                  Estimate {formatMoney(r.guess, r.currency, currencies, true)} | Actual{' '}
                  {formatMoney(r.actualRent, r.currency, currencies, true)}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-bold text-ink-primary dark:text-forest-ink tabular-nums">
                  +{r.evalData.points}
                </div>
                <div className="text-[11px] text-ink-muted dark:text-forest-muted">
                  {r.evalData.verdict}
                </div>
              </div>
            </li>
          ))}
        </ol>

        {/* Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="py-3 px-4 rounded bg-pine hover:bg-pine-hover dark:bg-pine-darkbtn dark:hover:bg-pine-darkhover text-stone-surface font-semibold text-sm transition-colors"
          >
            {copied ? 'Result copied' : 'Copy text result'}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="py-3 px-4 rounded border border-stone-strong dark:border-forest-strong bg-stone-canvas dark:bg-forest-canvas hover:bg-stone-well dark:hover:bg-forest-well text-ink-primary dark:text-forest-ink font-semibold text-sm transition-colors"
          >
            Download PNG card
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onStartEndless();
          }}
          className="w-full py-2.5 px-4 rounded border border-stone-rule dark:border-forest-rule text-ink-secondary dark:text-forest-secondary hover:text-ink-primary dark:hover:text-forest-ink text-xs font-semibold transition-colors"
        >
          Continue in Endless mode across 52 countries
        </button>
      </div>
    </div>
  );
};
