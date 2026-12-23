import React, { useState } from 'react';
import { X, Copy, Check, Download, Infinity as InfinityIcon, Sparkles, Flame, Globe } from 'lucide-react';
import { CurrencyInfo, DailyAggregateStats, RoundResult } from '../types';
import {
  buildShareText,
  countryCodeToFlag,
  formatMoney,
  getOverallRank
} from '../utils/game';
import { downloadDeluluReceipt } from '../utils/receiptCanvas';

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
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-lg rounded-2xl border border-paper-border dark:border-studio-border bg-paper-card dark:bg-studio-card shadow-2xl overflow-hidden my-auto animate-fade-up">
        {/* Top Accent Strip */}
        <div className="h-1.5 bg-accent-day dark:bg-accent-night w-full" />

        <div className="p-5 sm:p-6 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-paper-muted dark:text-studio-muted">
                Daily Dossier #{String(dayNumber).padStart(3, '0')} · {dayKey}
              </span>
              <h2 className="font-serif text-3xl text-paper-ink dark:text-studio-ink leading-tight mt-0.5">
                {rank}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close summary"
              className="p-1.5 rounded-lg text-paper-muted dark:text-studio-muted hover:bg-paper-subtle dark:hover:bg-studio-subtle"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Hero Score Metrics */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-paper-border dark:border-studio-border bg-paper-subtle/70 dark:bg-studio-subtle/70 p-3 text-center">
              <div className="text-[10px] font-mono uppercase text-paper-muted dark:text-studio-muted">Score</div>
              <div className="text-xl sm:text-2xl font-mono font-semibold tabular-nums text-paper-ink dark:text-studio-ink mt-0.5">
                {totalScore.toLocaleString()}
              </div>
              <div className="text-[10px] font-mono text-paper-muted dark:text-studio-muted">/ 5,000</div>
            </div>

            <div className="rounded-xl border border-paper-border dark:border-studio-border bg-paper-subtle/70 dark:bg-studio-subtle/70 p-3 text-center">
              <div className="text-[10px] font-mono uppercase text-paper-muted dark:text-studio-muted">Streak</div>
              <div className="text-xl sm:text-2xl font-mono font-semibold tabular-nums text-accent-day dark:text-accent-night mt-0.5 flex items-center justify-center gap-1">
                <Flame className="w-4 h-4" />
                {streak}
              </div>
              <div className="text-[10px] font-mono text-paper-muted dark:text-studio-muted">days</div>
            </div>

            <div className="rounded-xl border border-paper-border dark:border-studio-border bg-paper-subtle/70 dark:bg-studio-subtle/70 p-3 text-center">
              <div className="text-[10px] font-mono uppercase text-paper-muted dark:text-studio-muted">
                {dailyStats ? 'Global Avg' : 'Badge'}
              </div>
              {dailyStats ? (
                <>
                  <div className="text-xl sm:text-2xl font-mono font-semibold tabular-nums text-paper-ink dark:text-studio-ink mt-0.5">
                    {dailyStats.avgScore.toLocaleString()}
                  </div>
                  <div className="text-[10px] font-mono text-paper-muted dark:text-studio-muted">
                    {dailyStats.totalPlayers.toLocaleString()} played
                  </div>
                </>
              ) : (
                <>
                  <div className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mt-1.5">
                    {noHints ? '✦ Purist' : 'Explorer'}
                  </div>
                  <div className="text-[10px] font-mono text-paper-muted dark:text-studio-muted mt-0.5">
                    {noHints ? '0 hints used' : 'Hints used'}
                  </div>
                </>
              )}
            </div>
          </div>

          {noHints && (
            <div className="rounded-lg border border-emerald-700/25 dark:border-emerald-400/30 bg-emerald-700/10 dark:bg-emerald-500/10 px-3 py-2 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span><strong>No-Hint Purist Seal</strong> unlocked — you solved all 5 global cities blind!</span>
            </div>
          )}

          {/* Round-by-Round Receipt */}
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {results.map((r, i) => (
              <div
                key={r.listingId}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-paper-border/80 dark:border-studio-border bg-paper-bg/50 dark:bg-studio-bg/50 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base">{r.evalData.tile}</span>
                  <div className="truncate">
                    <div className="font-semibold text-paper-ink dark:text-studio-ink truncate">
                      {i + 1}. {countryCodeToFlag(r.countryCode)} {r.city}, {r.country}
                    </div>
                    <div className="font-mono text-[11px] text-paper-muted dark:text-studio-muted">
                      You: {formatMoney(r.guess, r.currency, currencies, true)} · Real:{' '}
                      {formatMoney(r.actualRent, r.currency, currencies, true)}
                    </div>
                  </div>
                </div>
                <div className="font-mono font-semibold text-paper-ink dark:text-studio-ink shrink-0">
                  +{r.evalData.points}
                </div>
              </div>
            ))}
          </div>

          {/* Share Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="py-3 px-4 rounded-xl bg-paper-ink text-paper-bg dark:bg-studio-ink dark:text-studio-bg font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied for WhatsApp / X!' : 'Copy Share Card'}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="py-3 px-4 rounded-xl border border-paper-border dark:border-studio-border bg-paper-subtle dark:bg-studio-subtle text-paper-ink dark:text-studio-ink font-semibold text-sm flex items-center justify-center gap-2 hover:border-accent-day dark:hover:border-accent-night transition-colors"
            >
              <Download className="w-4 h-4" />
              Save PNG Receipt
            </button>
          </div>

          {/* Endless Upsell */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onStartEndless();
            }}
            className="w-full py-3 px-4 rounded-xl bg-accent-day/15 dark:bg-accent-night/20 text-accent-day dark:text-accent-night font-semibold text-sm flex items-center justify-center gap-2 hover:bg-accent-day/20 dark:hover:bg-accent-night/25 transition-colors"
          >
            <InfinityIcon className="w-4 h-4" />
            Keep Playing Endless Mode (52 Countries)
            <Globe className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
