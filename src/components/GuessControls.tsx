import React, { useEffect, useState } from 'react';
import { CurrencyInfo, Listing, ReferenceCurrency } from '../types';
import { convertCurrency, formatMoney } from '../utils/game';

interface GuessControlsProps {
  listing: Listing;
  guess: number;
  onChange: (val: number) => void;
  onSubmit: () => void;
  currencies: Record<string, CurrencyInfo>;
  refCurrency: ReferenceCurrency;
  onRefCurrencyChange: (c: ReferenceCurrency) => void;
  onHintsCountChange: (count: number) => void;
  canGoPrevious?: boolean;
  onGoPrevious?: () => void;
  previousLabel?: string;
}

const REF_CURRENCIES: Array<{ code: ReferenceCurrency; label: string }> = [
  { code: 'INR', label: 'INR' },
  { code: 'USD', label: 'USD' },
  { code: 'GBP', label: 'GBP' },
  { code: 'EUR', label: 'EUR' }
];

export const GuessControls: React.FC<GuessControlsProps> = ({
  listing,
  guess,
  onChange,
  onSubmit,
  currencies,
  refCurrency,
  onRefCurrencyChange,
  onHintsCountChange,
  canGoPrevious = false,
  onGoPrevious,
  previousLabel = 'Previous result'
}) => {
  const [hints, setHints] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [inputText, setInputText] = useState<string>(String(guess));

  useEffect(() => {
    setHints([false, false, false]);
  }, [listing.id]);

  useEffect(() => {
    setInputText(String(guess));
  }, [guess]);

  const unlockHint = (idx: 0 | 1 | 2) => {
    setHints((prev) => {
      if (prev[idx]) return prev;
      const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
      next[idx] = true;
      onHintsCountChange(next.filter(Boolean).length);
      return next;
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && (e.target as HTMLElement)?.tagName !== 'TEXTAREA') {
        if (document.querySelector('[data-modal-open="true"]')) return;
        if (guess <= 0) return;
        e.preventDefault();
        onSubmit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSubmit, guess]);

  const sliderMax = listing.sliderMax;
  const pct = Math.max(0, Math.min(100, (guess / sliderMax) * 100));

  const converted = convertCurrency(guess, listing.currency, refCurrency, currencies);
  const showConverted = listing.currency !== refCurrency;

  const snapToStep = (raw: number) => {
    const snapped = Math.round(raw / listing.sliderStep) * listing.sliderStep;
    return Math.max(0, Math.min(sliderMax, snapped));
  };

  const nudge = (delta: number) => {
    onChange(snapToStep(guess + delta * listing.sliderStep));
  };

  const anyHintOpen = hints.some(Boolean);
  const canSubmit = guess > 0;

  return (
    <section className="h-full flex flex-col justify-between rounded-md border border-stone-rule dark:border-forest-rule bg-stone-surface dark:bg-forest-surface p-5 sm:p-6 gap-6">
      <div className="space-y-5">
        {/* Heading + Currency Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-semibold text-ink-primary dark:text-forest-ink">
              Estimate monthly rent
            </h3>
            <p className="text-xs text-ink-muted dark:text-forest-muted mt-0.5">
              Drag the slider from 0 or type an amount in {listing.currency}.
            </p>
          </div>

          <div
            role="group"
            aria-label="Compare in currency"
            className="inline-flex items-center rounded border border-stone-rule dark:border-forest-rule bg-stone-well dark:bg-forest-well p-0.5"
          >
            {REF_CURRENCIES.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => onRefCurrencyChange(c.code)}
                className={`px-2 py-1 rounded-sm text-xs font-semibold transition-colors ${
                  refCurrency === c.code
                    ? 'bg-stone-surface dark:bg-forest-surface text-ink-primary dark:text-forest-ink'
                    : 'text-ink-muted dark:text-forest-muted hover:text-ink-primary dark:hover:text-forest-ink'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Price Display Box */}
        <div className="rounded border border-stone-rule dark:border-forest-rule bg-stone-well dark:bg-forest-well px-4 py-5 text-center space-y-1.5">
          <div className="flex items-baseline justify-center gap-1.5">
            <span className="text-4xl sm:text-5xl font-bold tabular-nums tracking-tight text-ink-primary dark:text-forest-ink">
              {formatMoney(guess, listing.currency, currencies)}
            </span>
            <span className="text-sm font-medium text-ink-muted dark:text-forest-muted">/ month</span>
          </div>

          {guess <= 0 ? (
            <p className="text-xs text-ink-muted dark:text-forest-muted">
              Slide right or type a monthly rent above 0
            </p>
          ) : showConverted ? (
            <p className="text-xs font-medium text-pine dark:text-pine-light tabular-nums">
              Approximately {formatMoney(converted, refCurrency, currencies)} per month in {refCurrency}
            </p>
          ) : (
            <p className="text-xs text-ink-muted dark:text-forest-muted">
              Local currency ({listing.currency})
            </p>
          )}
        </div>

        {/* Flat Slider starting at 0 */}
        <div className="space-y-3">
          <div className="relative py-3">
            <div className="w-full h-2 rounded-sm bg-stone-rule dark:bg-forest-rule overflow-hidden pointer-events-none absolute top-1/2 -translate-y-1/2">
              <div
                className="h-full bg-pine dark:bg-pine-light"
                style={{ width: `${pct}%` }}
              />
            </div>
            <input
              type="range"
              aria-label="Monthly rent slider"
              className="rent-slider relative z-10"
              min={0}
              max={sliderMax}
              step={listing.sliderStep}
              value={Math.min(sliderMax, Math.max(0, guess))}
              onChange={(e) => onChange(Number(e.target.value))}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-ink-muted dark:text-forest-muted tabular-nums">
            <span>{formatMoney(0, listing.currency, currencies)}</span>
            <span>{formatMoney(sliderMax / 2, listing.currency, currencies, true)}</span>
            <span>{formatMoney(sliderMax, listing.currency, currencies, true)}</span>
          </div>

          {/* Exact Numeric Adjuster */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-rule dark:border-forest-rule">
            <label htmlFor="exact-rent-input" className="text-xs font-medium text-ink-secondary dark:text-forest-secondary">
              Exact amount ({listing.currency})
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => nudge(-1)}
                aria-label="Decrease amount"
                className="w-8 h-8 rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas text-sm font-semibold text-ink-primary dark:text-forest-ink hover:bg-stone-well dark:hover:bg-forest-well transition-colors"
              >
                -
              </button>
              <input
                id="exact-rent-input"
                type="number"
                min={0}
                max={sliderMax * 2}
                step={listing.sliderStep}
                value={inputText}
                onChange={(e) => {
                  const raw = e.target.value;
                  setInputText(raw);
                  if (raw === '') {
                    onChange(0);
                    return;
                  }
                  const v = Number(raw);
                  if (Number.isFinite(v) && v >= 0) {
                    onChange(Math.min(sliderMax * 2, v));
                  }
                }}
                onBlur={() => setInputText(String(guess))}
                className="w-28 h-8 px-2 rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas text-xs font-semibold text-center tabular-nums text-ink-primary dark:text-forest-ink"
              />
              <button
                type="button"
                onClick={() => nudge(1)}
                aria-label="Increase amount"
                className="w-8 h-8 rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas text-sm font-semibold text-ink-primary dark:text-forest-ink hover:bg-stone-well dark:hover:bg-forest-well transition-colors"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Plain-English Context Clues */}
      <div className="space-y-2.5 border-t border-stone-rule dark:border-forest-rule pt-4">
        <div className="text-xs font-medium text-ink-secondary dark:text-forest-secondary">
          Unfamiliar with {listing.city}? Open optional clues:
        </div>

        <div className="flex flex-wrap gap-2">
          {(['Area comparison', 'Transit & access', 'Typical local salary'] as const).map((label, idx) => {
            const active = hints[idx as 0 | 1 | 2];
            return (
              <button
                key={label}
                type="button"
                onClick={() => unlockHint(idx as 0 | 1 | 2)}
                className={`px-3 py-1.5 rounded border text-xs font-medium transition-colors ${
                  active
                    ? 'border-pine bg-pine-tint text-pine dark:border-pine-light dark:bg-pine-darktint dark:text-forest-ink'
                    : 'border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas text-ink-secondary dark:text-forest-secondary hover:border-stone-strong dark:hover:border-forest-strong hover:text-ink-primary dark:hover:text-forest-ink'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {anyHintOpen && (
          <div className="rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas p-3 space-y-1.5 text-xs text-ink-secondary dark:text-forest-secondary leading-relaxed">
            {hints[0] && (
              <p>
                <strong className="text-ink-primary dark:text-forest-ink">Area comparison:</strong>{' '}
                {listing.locality.globalTwin}
              </p>
            )}
            {hints[1] && (
              <p>
                <strong className="text-ink-primary dark:text-forest-ink">Transit &amp; access:</strong>{' '}
                {listing.locality.transitVibe}
              </p>
            )}
            {hints[2] && (
              <p>
                <strong className="text-ink-primary dark:text-forest-ink">Typical local salary:</strong>{' '}
                Around {listing.locality.medianLocalSalary} monthly take-home pay.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Action Footer: Optional Previous Result + Submit Estimate */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit}
          className="w-full py-3.5 px-5 rounded bg-pine hover:bg-pine-hover dark:bg-pine-darkbtn dark:hover:bg-pine-darkhover text-stone-surface font-semibold text-sm sm:text-base transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
        >
          {canSubmit ? 'Submit estimate' : 'Set an estimate above 0'}
        </button>

        {canGoPrevious && onGoPrevious && (
          <button
            type="button"
            onClick={onGoPrevious}
            className="w-full py-2.5 px-4 rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas hover:bg-stone-well dark:hover:bg-forest-well text-xs font-semibold text-ink-secondary dark:text-forest-secondary hover:text-ink-primary dark:hover:text-forest-ink transition-colors"
          >
            {previousLabel}
          </button>
        )}
      </div>
    </section>
  );
};
