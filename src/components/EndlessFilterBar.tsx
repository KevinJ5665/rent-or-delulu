import React from 'react';
import { CountryMeta } from '../types';

interface EndlessFilterBarProps {
  countries: CountryMeta[];
  selectedRegion: string;
  selectedCountry: string;
  onSelectRegion: (region: string) => void;
  onSelectCountry: (country: string) => void;
  sessionCount: number;
  sessionAvg: number;
  poolSize: number;
}

const REGION_OPTIONS = [
  { key: 'ALL', label: 'All regions' },
  { key: 'South Asia', label: 'India' },
  { key: 'Europe & UK', label: 'Europe & UK' },
  { key: 'Americas', label: 'Americas' },
  { key: 'Asia & Middle East', label: 'Asia & Gulf' },
  { key: 'Africa', label: 'Africa' },
  { key: 'Oceania & Eurasia', label: 'Oceania & Eurasia' }
];

export const EndlessFilterBar: React.FC<EndlessFilterBarProps> = ({
  countries,
  selectedRegion,
  selectedCountry,
  onSelectRegion,
  onSelectCountry,
  sessionCount,
  sessionAvg,
  poolSize
}) => {
  return (
    <div className="rounded-md border border-stone-rule dark:border-forest-rule bg-stone-surface dark:bg-forest-surface px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-1.5 overflow-x-auto">
        {REGION_OPTIONS.map((r) => {
          const active = selectedCountry === 'ALL' && selectedRegion === r.key;
          return (
            <button
              key={r.key}
              type="button"
              onClick={() => {
                onSelectCountry('ALL');
                onSelectRegion(r.key);
              }}
              className={`px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-pine text-stone-surface dark:bg-pine-darkbtn dark:text-forest-ink'
                  : 'bg-stone-well dark:bg-forest-well text-ink-secondary dark:text-forest-secondary hover:text-ink-primary dark:hover:text-forest-ink'
              }`}
            >
              {r.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 ml-auto">
        <div className="flex items-center gap-2">
          <label htmlFor="endless-country" className="text-xs text-ink-muted dark:text-forest-muted">
            Country
          </label>
          <select
            id="endless-country"
            value={selectedCountry}
            onChange={(e) => onSelectCountry(e.target.value)}
            className="px-2.5 py-1.5 rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas text-xs font-medium text-ink-primary dark:text-forest-ink max-w-[200px]"
          >
            <option value="ALL">All {countries.length} countries ({poolSize})</option>
            {countries.map((c) => (
              <option key={c.country} value={c.country}>
                {c.country} ({c.countryCode}) - {c.count}
              </option>
            ))}
          </select>
          {selectedCountry !== 'ALL' && (
            <button
              type="button"
              onClick={() => {
                onSelectCountry('ALL');
                onSelectRegion('ALL');
              }}
              className="text-xs font-medium text-pine dark:text-pine-light underline underline-offset-2"
            >
              Reset
            </button>
          )}
        </div>

        {sessionCount > 0 && (
          <div className="hidden md:block text-xs text-ink-secondary dark:text-forest-secondary border-l border-stone-rule dark:border-forest-rule pl-3 tabular-nums">
            Played: <strong className="text-ink-primary dark:text-forest-ink">{sessionCount}</strong> | Avg:{' '}
            <strong className="text-ink-primary dark:text-forest-ink">{sessionAvg}</strong>
          </div>
        )}
      </div>
    </div>
  );
};
