import React from 'react';
import { CloseMark } from './Icons';

interface HowToPlayModalProps {
  open: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      data-modal-open="true"
      className="fixed inset-0 z-50 bg-ink-primary/60 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-md rounded-md border-2 border-stone-strong dark:border-forest-strong bg-stone-surface dark:bg-forest-surface p-6 my-auto space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-3xl font-semibold text-ink-primary dark:text-forest-ink leading-tight">
              How it works
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="p-1.5 rounded text-ink-muted dark:text-forest-muted hover:text-ink-primary dark:hover:text-forest-ink"
          >
            <CloseMark className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-ink-secondary dark:text-forest-secondary leading-relaxed">
          Each day features five curated residential properties from around the world. Estimate the real monthly rent in the local currency using the slider or numeric input.
        </p>

        <ol className="space-y-2.5 text-xs text-ink-secondary dark:text-forest-secondary list-decimal list-inside leading-relaxed">
          <li>
            <strong className="text-ink-primary dark:text-forest-ink">Local term definitions:</strong> Select any boxed <strong className="text-pine dark:text-pine-light">i</strong> button next to regional housing terms such as 1BHK, Council Tax, Reikin, or Warmmiete for equivalents in other countries.
          </li>
          <li>
            <strong className="text-ink-primary dark:text-forest-ink">Optional city clues:</strong> Open Area comparison, Transit &amp; access, or Typical local salary if a neighbourhood is unfamiliar.
          </li>
          <li>
            <strong className="text-ink-primary dark:text-forest-ink">Currency reference:</strong> Toggle INR, USD, GBP, or EUR at any point to see live converted monthly equivalents.
          </li>
        </ol>

        <div className="border-t border-stone-rule dark:border-forest-rule pt-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted dark:text-forest-muted mb-2">
            Scoring bands (up to 1,000 points per round)
          </div>
          <dl className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded border border-stone-rule dark:border-forest-rule px-2.5 py-1.5 bg-stone-well dark:bg-forest-well">
              <dt className="font-semibold text-verdict-exactText dark:text-verdict-exactDarkText">Spot on</dt>
              <dd className="text-ink-muted dark:text-forest-muted">Within 5%: 1,000 pts</dd>
            </div>
            <div className="rounded border border-stone-rule dark:border-forest-rule px-2.5 py-1.5 bg-stone-well dark:bg-forest-well">
              <dt className="font-semibold text-verdict-closeText dark:text-verdict-closeDarkText">Very close</dt>
              <dd className="text-ink-muted dark:text-forest-muted">6% to 15%: 750-950 pts</dd>
            </div>
            <div className="rounded border border-stone-rule dark:border-forest-rule px-2.5 py-1.5 bg-stone-well dark:bg-forest-well">
              <dt className="font-semibold text-verdict-midText dark:text-verdict-midDarkText">Off target</dt>
              <dd className="text-ink-muted dark:text-forest-muted">16% to 30%: 400-700 pts</dd>
            </div>
            <div className="rounded border border-stone-rule dark:border-forest-rule px-2.5 py-1.5 bg-stone-well dark:bg-forest-well">
              <dt className="font-semibold text-verdict-farText dark:text-verdict-farDarkText">Full delulu</dt>
              <dd className="text-ink-muted dark:text-forest-muted">Over 30%: 0-350 pts</dd>
            </div>
          </dl>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded bg-pine hover:bg-pine-hover dark:bg-pine-darkbtn dark:hover:bg-pine-darkhover text-stone-surface font-semibold text-sm transition-colors"
        >
          Back to game
        </button>
      </div>
    </div>
  );
};
