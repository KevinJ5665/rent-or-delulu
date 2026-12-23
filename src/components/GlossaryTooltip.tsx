import React, { useState, useRef, useEffect } from 'react';
import { GlossaryEntry } from '../types';
import { CloseMark } from './Icons';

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
        aria-label={`Explain ${entry.term}`}
        aria-expanded={open}
        className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-sm border border-pine/40 dark:border-pine-light/50 text-[10px] font-bold leading-none text-pine dark:text-pine-light hover:bg-pine hover:text-stone-surface dark:hover:bg-pine-darkbtn dark:hover:text-forest-ink transition-colors"
      >
        i
      </button>

      {open && (
        <div
          role="dialog"
          className="fixed inset-x-4 bottom-4 z-50 sm:absolute sm:inset-x-auto sm:bottom-full sm:left-0 sm:mb-2 sm:w-80 rounded-md border-2 border-stone-strong dark:border-forest-strong bg-stone-surface dark:bg-forest-surface p-4 text-left"
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-pine dark:text-pine-light">
                {entry.region}
              </span>
              <h4 className="text-sm font-semibold text-ink-primary dark:text-forest-ink leading-snug mt-0.5">
                {entry.term}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded text-ink-muted dark:text-forest-muted hover:text-ink-primary dark:hover:text-forest-ink"
              aria-label="Close definition"
            >
              <CloseMark className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs leading-relaxed text-ink-secondary dark:text-forest-secondary mb-3">
            {entry.meaning}
          </p>

          <div className="rounded bg-stone-well dark:bg-forest-well px-3 py-2 border border-stone-rule dark:border-forest-rule">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-muted dark:text-forest-muted mb-0.5">
              Equivalents elsewhere
            </div>
            <p className="text-xs font-medium text-ink-primary dark:text-forest-ink leading-snug">
              {entry.equivalents}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
