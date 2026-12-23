import React from 'react';
import { X, Info, Sparkles, Globe2 } from 'lucide-react';

interface HowToPlayModalProps {
  open: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      data-modal-open="true"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A29] shadow-2xl p-6 my-auto animate-pop space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
              Quick Guide
            </span>
            <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
              How to Play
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

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Every day, everyone gets the same <strong>5 real homes from around the world</strong>. Drag the slider to guess the real monthly rent — the closer you get, the higher you score!
        </p>

        <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
            <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900 dark:text-white">Tap any ⓘ icon:</strong>{' '}
              Not sure what <em>1BHK</em>, <em>Council Tax</em>, or <em>Reikin</em> means? Tap it for a plain-English explanation.
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
            <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900 dark:text-white">Free City Clues:</strong>{' '}
              Never heard of a city? Tap <em>Area vibe</em>, <em>Getting around</em>, or <em>Local salary</em> anytime.
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
            <Globe2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900 dark:text-white">Switch Currencies Anytime:</strong>{' '}
              See live conversions in ₹ INR, $ USD, £ GBP, or € EUR as you slide.
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs font-semibold pt-1">
          <div className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">🟩 Within 5% · 1,000 pts</div>
          <div className="px-3 py-2 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300">🟨 Within 15% · Very Close</div>
          <div className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300">🟧 Within 30% · A Bit Off</div>
          <div className="px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300">🟥 Over 30% · Full Delulu</div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/20"
        >
          Let's Play!
        </button>
      </div>
    </div>
  );
};
