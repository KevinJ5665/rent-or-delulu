import React, { useEffect } from 'react';
import { Minus, Plus, ArrowRightLeft, Check } from 'lucide-react';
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
}

const REF_CURRENCIES: ReferenceCurrency[] = ['INR', 'USD', 'GBP', 'EUR'];

export const GuessControls: React.FC<GuessControlsProps> = ({
  listing,
  guess,
  onChange,
  onSubmit,
  currencies,
  refCurrency,
  onRefCurrencyChange
}) => {
  const pct = Math.max(
    0,
    Math.min(100, ((guess - listing.sliderMin) / (listing.sliderMax - listing.sliderMin)) * 100)
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && (e.target as HTMLElement)?.tagName !== 'TEXTAREA') {
        // Avoid accidental submit when inside modal inputs
        if (document.querySelector('[data-modal-open="true"]')) return;
        e.preventDefault();
        onSubmit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSubmit]);

  const converted = convertCurrency(guess, listing.currency, refCurrency, currencies);
  const showConverted = listing.currency !== refCurrency;

  const nudge = (delta: number) => {
    const next = Math.max(
      listing.sliderMin,
      Math.min(listing.sliderMax, guess + delta * listing.sliderStep)
    );
    onChange(next);
  };

  return (
    <section className="rounded-2xl border border-paper-border dark:border-studio-border bg-paper-card dark:bg-studio-card p-4 sm:p-6 shadow-sm space-y-5">
      {/* Top Bar: Prompt + Reference Currency Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-paper-muted dark:text-studio-muted">
            Your Monthly Rent Valuation ({listing.currency})
          </span>
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg bg-paper-subtle dark:bg-studio-subtle p-1 border border-paper-border/80 dark:border-studio-border">
          <span className="text-[10px] font-mono text-paper-muted dark:text-studio-muted px-1.5 flex items-center gap-1">
            <ArrowRightLeft className="w-3 h-3" /> Compare:
          </span>
          {REF_CURRENCIES.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onRefCurrencyChange(code)}
              className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold transition-colors ${
                refCurrency === code
                  ? 'bg-paper-ink text-paper-bg dark:bg-studio-ink dark:text-studio-bg'
                  : 'text-paper-muted dark:text-studio-muted hover:text-paper-ink dark:hover:text-studio-ink'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {/* Big Tabular Price Display + Quick Stepper */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-mono font-semibold tabular-nums tracking-tight text-paper-ink dark:text-studio-ink">
              {formatMoney(guess, listing.currency, currencies)}
            </span>
            <span className="text-sm font-mono text-paper-muted dark:text-studio-muted">/ mo</span>
          </div>

          {showConverted ? (
            <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-mono text-accent-day dark:text-accent-night bg-accent-day/10 dark:bg-accent-night/15 px-2.5 py-0.5 rounded-md tabular-nums">
              ≈ {formatMoney(converted, refCurrency, currencies)} / mo ({refCurrency})
            </div>
          ) : (
            <div className="mt-1 text-xs font-mono text-paper-muted dark:text-studio-muted">
              Local currency matches your reference ({refCurrency})
            </div>
          )}
        </div>

        {/* Fine-tune controls + Direct input */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => nudge(-1)}
            aria-label="Decrease guess"
            className="w-9 h-9 rounded-lg border border-paper-border dark:border-studio-border bg-paper-subtle dark:bg-studio-subtle flex items-center justify-center hover:border-accent-day dark:hover:border-accent-night transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>

          <input
            type="number"
            min={listing.sliderMin}
            max={listing.sliderMax}
            step={listing.sliderStep}
            value={guess}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (Number.isFinite(v) && v >= 0) {
                onChange(Math.min(listing.sliderMax * 2, Math.max(0, v)));
              }
            }}
            aria-label="Type exact rent guess"
            className="w-28 sm:w-32 h-9 px-2.5 rounded-lg border border-paper-border dark:border-studio-border bg-paper-bg dark:bg-studio-bg font-mono text-sm text-center tabular-nums focus:outline-none focus:border-accent-day dark:focus:border-accent-night"
          />

          <button
            type="button"
            onClick={() => nudge(1)}
            aria-label="Increase guess"
            className="w-9 h-9 rounded-lg border border-paper-border dark:border-studio-border bg-paper-subtle dark:bg-studio-subtle flex items-center justify-center hover:border-accent-day dark:hover:border-accent-night transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tactile Range Slider */}
      <div className="space-y-1.5">
        <div className="relative py-2">
          <div className="w-full h-1.5 rounded-full bg-paper-border dark:bg-studio-border overflow-hidden pointer-events-none absolute top-1/2 -translate-y-1/2">
            <div
              className="h-full bg-accent-day dark:bg-accent-night"
              style={{ width: `${pct}%` }}
            />
          </div>
          <input
            type="range"
            className="rod-slider relative z-10"
            min={listing.sliderMin}
            max={listing.sliderMax}
            step={listing.sliderStep}
            value={Math.min(listing.sliderMax, Math.max(listing.sliderMin, guess))}
            onChange={(e) => onChange(Number(e.target.value))}
          />
        </div>
        <div className="flex justify-between text-[11px] font-mono text-paper-muted dark:text-studio-muted tabular-nums">
          <span>{formatMoney(listing.sliderMin, listing.currency, currencies, true)}</span>
          <span>{formatMoney((listing.sliderMin + listing.sliderMax) / 2, listing.currency, currencies, true)}</span>
          <span>{formatMoney(listing.sliderMax, listing.currency, currencies, true)}</span>
        </div>
      </div>

      {/* Submit CTA */}
      <button
        type="button"
        onClick={onSubmit}
        className="w-full py-3.5 px-5 rounded-xl bg-paper-ink text-paper-bg dark:bg-studio-ink dark:text-studio-bg font-semibold text-sm sm:text-base flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.99] transition-all shadow-sm"
      >
        <Check className="w-4 h-4" />
        Lock In Valuation
        <span className="hidden sm:inline text-xs font-mono opacity-60 ml-1">[Enter]</span>
      </button>
    </section>
  );
};
