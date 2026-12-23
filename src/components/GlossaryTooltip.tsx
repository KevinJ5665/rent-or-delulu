import React, { useState, useRef, useEffect } from 'react';
import { Info, X } from 'lucide-react';
import { GlossaryEntry } from '../types';

interface GlossaryTooltipProps {
  entry: GlossaryEntry;
}

export const GlossaryTooltip: React.FC<GlossaryTooltipProps> = ({ entry }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-label={`What does ${entry.term} mean?`}
        className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-600/15 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white transition-colors"
      >
        <Info className="w-3 h-3" />
      </button>

      {open && (
        <div
          role="dialog"
          className="fixed inset-x-4 bottom-4 z-50 sm:absolute sm:inset-x-auto sm:bottom-full sm:left-0 sm:mb-2.5 sm:w-80 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A29] shadow-2xl p-4 text-left animate-pop"
        >
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div>
              <span className="inline-block text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                {entry.region}
              </span>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {entry.term}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mb-3">
            {entry.meaning}
          </p>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-0.5">
              Same thing in other countries
            </div>
            <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-snug">
              {entry.equivalents}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
