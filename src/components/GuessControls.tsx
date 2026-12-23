import React, { useEffect, useState } from 'react';
import { Minus, Plus, Sparkles, TrainFront, Wallet, Compass, ArrowRight } from 'lucide-react';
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
}

const REF_CURRENCIES: Array<{ code: ReferenceCurrency; label: string }> = [
  { code: 'INR', label: '₹ INR' },
  { code: 'USD', label: '$ USD' },
  { code: 'GBP', label: '£ GBP' },
  { code: 'EUR', label: '€ EUR' }
];

export const GuessControls: React.FC<GuessControlsProps> = ({
  listing,
  guess,
  onChange,
  onSubmit,
  currencies,
  refCurrency,
  onRefCurrencyChange,
  onHintsCountChange
}) => {
  const [hints, setHints] = useState<[boolean, boolean, boolean]>([false, false, false]);

  useEffect(() => {
    setHints([false, false, false]);
  }, [listing.id]);

  const toggleHint = (idx: 0 | 1 | 2) => {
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
        e.preventDefault();
        onSubmit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSubmit]);

  const pct = Math.max(
    0,
    Math.min(100, ((guess - listing.sliderMin) / (listing.sliderMax - listing.sliderMin)) * 100)
  );

  const converted = convertCurrency(guess, listing.currency, refCurrency, currencies);
  const showConverted = listing.currency !== refCurrency;

  const snapToStep = (raw: number) => {
    const snapped = Math.round(raw / listing.sliderStep) * listing.sliderStep;
    return Math.max(listing.sliderMin, Math.min(listing.sliderMax, snapped));
  };

  const nudge = (delta: number) => {
    onChange(snapToStep(guess + delta * listing.sliderStep));
  };

  const quickPresets = [
    { label: 'Budget', val: snapToStep(listing.sliderMin + (listing.sliderMax - listing.sliderMin) * 0.2) },
    { label: 'Mid-Range', val: snapToStep(listing.sliderMin + (listing.sliderMax - listing.sliderMin) * 0.45) },
    { label: 'Pricey', val: snapToStep(listing.sliderMin + (listing.sliderMax - listing.sliderMin) * 0.72) }
  ];

  const anyHintOpen = hints.some(Boolean);

  return (
    <section className="h-full flex flex-col justify-between rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#131A29] p-5 sm:p-6 shadow-soft dark:shadow-soft-dark gap-5">
      {/* Top Question + Currency Switcher */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Guess the monthly rent
          </h3>

          <div className="inline-flex items-center rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {REF_CURRENCIES.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => onRefCurrencyChange(c.code)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  refCurrency === c.code
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Big Clear Price Readout */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 sm:p-5 text-center space-y-1.5">
          <div className="flex items-baseline justify-center gap-1.5">
            <span className="font-display text-4xl sm:text-5xl font-extrabold tabular-nums tracking-tight text-slate-900 dark:text-white">
              {formatMoney(guess, listing.currency, currencies)}
            </span>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">/ month</span>
          </div>

          {showConverted ? (
            <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-600/10 dark:bg-blue-400/15 text-blue-700 dark:text-blue-300 tabular-nums">
              That's about {formatMoney(converted, refCurrency, currencies)} / month
            </div>
          ) : (
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Shown in {listing.currency} (local currency)
            </div>
          )}
        </div>

        {/* Tactile Slider + Quick Nudge */}
        <div className="space-y-3">
          <div className="relative py-3">
            <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden pointer-events-none absolute top-1/2 -translate-y-1/2">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-blue-600 dark:from-blue-500 dark:to-blue-400 rounded-full"
                style={{ width: `${pct}%` }}
              />
            </div>
            <input
              type="range"
              className="rent-slider relative z-10"
              min={listing.sliderMin}
              max={listing.sliderMax}
              step={listing.sliderStep}
              value={Math.min(listing.sliderMax, Math.max(listing.sliderMin, guess))}
              onChange={(e) => onChange(Number(e.target.value))}
            />
          </div>

          <div className="flex items-center justify-between text-xs font-medium text-slate-400 dark:text-slate-500 tabular-nums">
            <span>{formatMoney(listing.sliderMin, listing.currency, currencies, true)}</span>
            <span>{formatMoney(listing.sliderMax, listing.currency, currencies, true)}</span>
          </div>

          {/* Quick Jump + Fine-Tune Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              {quickPresets.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => onChange(p.val)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-950/60 dark:hover:text-blue-300 transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => nudge(-1)}
                aria-label="Lower rent guess"
                className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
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
                aria-label="Type exact rent"
                className="w-24 h-8 px-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-center tabular-nums focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => nudge(1)}
                aria-label="Raise rent guess"
                className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Simple Friendly Hints (Zero Clutter!) */}
      <div className="space-y-2.5 border-t border-slate-100 dark:border-slate-800 pt-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Not familiar with {listing.city}? Tap a free clue:
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => toggleHint(0)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              hints[0]
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-slate-700'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Area vibe
          </button>

          <button
            type="button"
            onClick={() => toggleHint(1)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              hints[1]
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-slate-700'
            }`}
          >
            <TrainFront className="w-3.5 h-3.5" />
            Getting around
          </button>

          <button
            type="button"
            onClick={() => toggleHint(2)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              hints[2]
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-slate-700'
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            Local salary
          </button>
        </div>

        {anyHintOpen && (
          <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/35 border border-blue-100 dark:border-blue-900/60 p-3 space-y-1.5 text-xs text-slate-700 dark:text-slate-200 animate-pop">
            {hints[0] && (
              <p>
                <strong className="text-slate-900 dark:text-white">Area vibe:</strong>{' '}
                {listing.locality.globalTwin}
              </p>
            )}
            {hints[1] && (
              <p>
                <strong className="text-slate-900 dark:text-white">Getting around:</strong>{' '}
                {listing.locality.transitVibe}
              </p>
            )}
            {hints[2] && (
              <p>
                <strong className="text-slate-900 dark:text-white">Typical local salary:</strong>{' '}
                Around <strong>{listing.locality.medianLocalSalary}</strong> take-home per month.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Big Primary Action Button */}
      <button
        type="button"
        onClick={onSubmit}
        className="w-full py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-display font-bold text-base sm:text-lg flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 transition-all"
      >
        <span>Guess Rent</span>
        <ArrowRight className="w-5 h-5" />
      </button>
    </section>
  );
};
