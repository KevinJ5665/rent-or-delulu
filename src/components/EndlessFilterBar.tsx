import React from 'react';
import { Globe2, Shuffle, Trophy } from 'lucide-react';
import { CountryMeta, PackMeta } from '../types';
import { countryCodeToFlag } from '../utils/game';

interface EndlessFilterBarProps {
  packs: PackMeta[];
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
  { key: 'ALL', label: 'Global Chaos' },
  { key: 'South Asia', label: 'India & South Asia' },
  { key: 'Europe & UK', label: 'Europe & UK' },
  { key: 'Americas', label: 'Americas' },
  { key: 'Asia & Middle East', label: 'Asia & Middle East' },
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
    <div className="rounded-2xl border border-paper-border dark:border-studio-border bg-paper-card dark:bg-studio-card p-3.5 sm:p-4 space-y-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Globe2 className="w-4 h-4 text-accent-day dark:text-accent-night" />
          <span className="text-xs font-semibold text-paper-ink dark:text-studio-ink">
            Endless Mode Filter
          </span>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-paper-subtle dark:bg-studio-subtle text-paper-muted dark:text-studio-muted">
            {poolSize} flats in pool
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono text-paper-muted dark:text-studio-muted">
          <span className="inline-flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-accent-day dark:text-accent-night" />
            Played: <strong className="text-paper-ink dark:text-studio-ink">{sessionCount}</strong>
          </span>
          {sessionCount > 0 && (
            <span>
              Avg: <strong className="text-paper-ink dark:text-studio-ink">{sessionAvg}</strong>/1000
            </span>
          )}
        </div>
      </div>

      {/* Region Pills */}
      <div className="flex flex-wrap gap-1.5">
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
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                active
                  ? 'bg-paper-ink text-paper-bg dark:bg-studio-ink dark:text-studio-bg'
                  : 'bg-paper-subtle dark:bg-studio-subtle text-paper-muted dark:text-studio-muted hover:text-paper-ink dark:hover:text-studio-ink'
              }`}
            >
              {r.label}
            </button>
          );
        })}
      </div>

      {/* Specific Country Selector (52 Countries) */}
      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-paper-border/60 dark:border-studio-border">
        <label htmlFor="country-select" className="text-[11px] font-mono uppercase tracking-wider text-paper-muted dark:text-studio-muted">
          Or pick a country:
        </label>
        <select
          id="country-select"
          value={selectedCountry}
          onChange={(e) => onSelectCountry(e.target.value)}
          className="flex-1 min-w-[200px] max-w-xs px-3 py-1.5 rounded-lg border border-paper-border dark:border-studio-border bg-paper-bg dark:bg-studio-bg text-xs font-medium text-paper-ink dark:text-studio-ink focus:outline-none focus:border-accent-day dark:focus:border-accent-night"
        >
          <option value="ALL">🌍 All Countries ({countries.length} nations)</option>
          {countries.map((c) => (
            <option key={c.country} value={c.country}>
              {countryCodeToFlag(c.countryCode)} {c.country} ({c.count} {c.count === 1 ? 'listing' : 'listings'})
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
            className="inline-flex items-center gap-1 text-xs text-accent-day dark:text-accent-night hover:underline"
          >
            <Shuffle className="w-3.5 h-3.5" /> Reset to Global
          </button>
        )}
      </div>
    </div>
  );
};
