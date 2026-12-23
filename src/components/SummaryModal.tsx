import React, { useState } from 'react';
import { X, Copy, Check, Download, Infinity as InfinityIcon, Flame, Sparkles } from 'lucide-react';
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
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A29] shadow-2xl p-6 space-y-5 my-auto animate-pop">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
              Daily #{String(dayNumber).padStart(3, '0')} Complete
            </span>
            <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5">
              {rank}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Score Cards */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3.5 text-center">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Score</div>
            <div className="font-display text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-0.5">
              {totalScore.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400">out of 5,000</div>
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3.5 text-center">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Streak</div>
            <div className="font-display text-2xl font-extrabold tabular-nums text-amber-500 mt-0.5 flex items-center justify-center gap-1">
              <Flame className="w-5 h-5" />
              {streak}
            </div>
            <div className="text-[11px] text-slate-400">days in a row</div>
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3.5 text-center">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {dailyStats ? 'World Avg' : 'Style'}
            </div>
            {dailyStats ? (
              <>
                <div className="font-display text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-0.5">
                  {dailyStats.avgScore.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-400">
                  {dailyStats.totalPlayers.toLocaleString()} played
                </div>
              </>
            ) : (
              <>
                <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-1.5">
                  {noHints ? 'No Hints!' : 'Explorer'}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {noHints ? 'Pure instinct' : 'Used clues'}
                </div>
              </>
            )}
          </div>
        </div>

        {noHints && (
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>You finished all 5 cities without opening a single hint!</span>
          </div>
        )}

        {/* Rounds List */}
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {results.map((r, i) => (
            <div
              key={r.listingId}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-base">{r.evalData.tile}</span>
                <div className="truncate">
                  <div className="font-bold text-slate-900 dark:text-white truncate">
                    {i + 1}. {countryCodeToFlag(r.countryCode)} {r.city}, {r.country}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 tabular-nums">
                    Guessed {formatMoney(r.guess, r.currency, currencies, true)} · Real{' '}
                    {formatMoney(r.actualRent, r.currency, currencies, true)}
                  </div>
                </div>
              </div>
              <div className="font-display text-sm font-extrabold text-slate-900 dark:text-white shrink-0 tabular-nums">
                +{r.evalData.points}
              </div>
            </div>
          ))}
        </div>

        {/* Share Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="py-3.5 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 transition-all"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied! Share away' : 'Share Score'}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="py-3.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            Save Image Card
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onStartEndless();
          }}
          className="w-full py-3 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <InfinityIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          Keep Playing Endless Mode (52 Countries)
        </button>
      </div>
    </div>
  );
};
