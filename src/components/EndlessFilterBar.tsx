import React from 'react';
import { Globe2, Trophy, RotateCcw } from 'lucide-react';
import { CountryMeta } from '../types';
import { countryCodeToFlag } from '../utils/game';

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

const REGION_PILLS = [
  { key: 'ALL', label: 'All World' },
  { key: 'South Asia', label: 'India' },
  { key: 'Europe & UK', label: 'Europe & UK' },
  { key: 'Americas', label: 'Americas' },
  { key: 'Asia & Middle East', label: 'Asia & Gulf' },
  { key: 'Africa', label: 'Africa' },
  { key: 'Oceania & Eurasia', label: 'Australia & Eurasia' }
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
    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#131A29] px-3.5 py-2.5 shadow-sm flex flex-wrap items-center justify-between gap-2.5">
      {/* Region Quick Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
        {REGION_PILLS.map((r) => {
          const active = selectedCountry === 'ALL' && selectedRegion === r.key;
          return (
            <button
              key={r.key}
              type="button"
              onClick={() => {
                onSelectCountry('ALL');
                onSelectRegion(r.key);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {r.label}
            </button>
          );
        })}
      </div>

      {/* Country Dropdown + Session Score */}
      <div className="flex flex-wrap items-center gap-2.5 ml-auto">
        <div className="flex items-center gap-1.5">
          <Globe2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <select
            aria-label="Pick a specific country"
            value={selectedCountry}
            onChange={(e) => onSelectCountry(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-500 max-w-[200px]"
          >
            <option value="ALL">All {countries.length} Countries ({poolSize})</option>
            {countries.map((c) => (
              <option key={c.country} value={c.country}>
                {countryCodeToFlag(c.countryCode)} {c.country} ({c.count})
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
              title="Reset to all countries"
              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {sessionCount > 0 && (
          <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span>{sessionCount} played · Avg {sessionAvg}</span>
          </div>
        )}
      </div>
    </div>
  );
};
