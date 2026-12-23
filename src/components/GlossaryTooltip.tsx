import React, { useState, useRef, useEffect } from 'react';
import { Info, X, Globe2 } from 'lucide-react';
import { GlossaryEntry } from '../types';

interface GlossaryTooltipProps {
  entry: GlossaryEntry;
  compact?: boolean;
}

export const GlossaryTooltip: React.FC<GlossaryTooltipProps> = ({ entry, compact = false }) => {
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
        className={`inline-flex items-center justify-center rounded-full transition-colors ${
          compact ? 'w-4 h-4 ml-1' : 'w-4 h-4 ml-1.5'
        } text-accent-day dark:text-accent-night hover:bg-accent-day/10 dark:hover:bg-accent-night/15`}
      >
        <Info className="w-3.5 h-3.5" />
      </button>

      {open && (
        <div
          role="dialog"
          className="fixed inset-x-4 bottom-4 z-50 sm:absolute sm:inset-x-auto sm:bottom-full sm:left-1/2 sm:-translate-x-1/2 sm:mb-2 sm:w-80 rounded-xl border border-paper-border dark:border-studio-border bg-paper-card dark:bg-studio-card shadow-2xl p-4 text-left animate-fade-up"
        >
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div>
              <span className="inline-block text-[10px] font-mono uppercase tracking-wider text-accent-day dark:text-accent-night font-semibold">
                {entry.region}
              </span>
              <h4 className="text-sm font-semibold text-paper-ink dark:text-studio-ink leading-snug">
                {entry.term}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-md text-paper-muted dark:text-studio-muted hover:text-paper-ink dark:hover:text-studio-ink"
              aria-label="Close term explanation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs leading-relaxed text-paper-muted dark:text-studio-muted mb-3">
            {entry.meaning}
          </p>

          <div className="rounded-lg bg-paper-subtle dark:bg-studio-subtle px-2.5 py-2 border border-paper-border/70 dark:border-studio-border">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-paper-muted dark:text-studio-muted mb-1">
              <Globe2 className="w-3 h-3" />
              Global Equivalents
            </div>
            <p className="text-[11px] font-medium text-paper-ink dark:text-studio-ink leading-snug">
              {entry.equivalents}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
