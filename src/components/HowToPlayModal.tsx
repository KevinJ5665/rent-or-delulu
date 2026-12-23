import React from 'react';
import { X, Info, Compass, Globe2 } from 'lucide-react';

interface HowToPlayModalProps {
  open: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      data-modal-open="true"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-md rounded-2xl border border-paper-border dark:border-studio-border bg-paper-card dark:bg-studio-card shadow-2xl p-5 sm:p-6 my-auto animate-fade-up space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-accent-day dark:text-accent-night">
              Field Manual
            </span>
            <h2 className="font-serif text-3xl text-paper-ink dark:text-studio-ink leading-tight">
              How to Play
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close instructions"
            className="p-1.5 rounded-lg text-paper-muted dark:text-studio-muted hover:bg-paper-subtle dark:hover:bg-studio-subtle"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-paper-muted dark:text-studio-muted leading-relaxed">
          Every 24 hours, players worldwide get the exact same <strong>5 real-world rental dossiers</strong> spanning India, Europe, the Americas, Asia, Africa &amp; Oceania. Guess the real monthly rent.
        </p>

        <div className="space-y-2.5 text-xs">
          <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-paper-subtle/70 dark:bg-studio-subtle/70">
            <Info className="w-4 h-4 text-accent-day dark:text-accent-night shrink-0 mt-0.5" />
            <div>
              <strong className="text-paper-ink dark:text-studio-ink">Global Term Translator (ⓘ):</strong>{' '}
              Don't know what <em>1BHK</em>, <em>Reikin</em>, <em>Council Tax</em>, or <em>Warmmiete</em> means? Tap any ⓘ icon for plain-English cross-country equivalents.
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-paper-subtle/70 dark:bg-studio-subtle/70">
            <Compass className="w-4 h-4 text-accent-day dark:text-accent-night shrink-0 mt-0.5" />
            <div>
              <strong className="text-paper-ink dark:text-studio-ink">Locality Intel Hints:</strong>{' '}
              Never heard of a neighborhood? Open the Hint Drawer for its Global Twin, Urbanization Index, and Local Salary Anchor. Zero hints unlocks the <em>No-Hint Purist</em> seal!
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-paper-subtle/70 dark:bg-studio-subtle/70">
            <Globe2 className="w-4 h-4 text-accent-day dark:text-accent-night shrink-0 mt-0.5" />
            <div>
              <strong className="text-paper-ink dark:text-studio-ink">Live Currency Switcher:</strong>{' '}
              Guess in local currency while seeing instant conversions in ₹ INR, $ USD, £ GBP, or € EUR.
            </div>
          </div>
        </div>

        <div className="border-t border-paper-border dark:border-studio-border pt-3">
          <div className="text-[11px] font-mono uppercase tracking-wider text-paper-muted dark:text-studio-muted mb-2">
            Scoring Tiers (Max 1,000 / Round)
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-xs font-mono">
            <div className="px-2.5 py-1.5 rounded bg-paper-bg dark:bg-studio-bg">🟩 ≤ 5% · 1,000 pts</div>
            <div className="px-2.5 py-1.5 rounded bg-paper-bg dark:bg-studio-bg">🟨 6–15% · 750–950</div>
            <div className="px-2.5 py-1.5 rounded bg-paper-bg dark:bg-studio-bg">🟧 16–30% · 400–700</div>
            <div className="px-2.5 py-1.5 rounded bg-paper-bg dark:bg-studio-bg">🟥 &gt;30% · Full Delulu</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-paper-ink text-paper-bg dark:bg-studio-ink dark:text-studio-bg font-semibold text-sm"
        >
          Start Guessing
        </button>
      </div>
    </div>
  );
};
