import React from 'react';
import { BedDouble, Maximize2, Sofa, Building, MapPin } from 'lucide-react';
import { GlossaryEntry, Listing } from '../types';
import { countryCodeToFlag, describeApartmentSize } from '../utils/game';
import { PropertyScene } from './PropertyScene';
import { GlossaryTooltip } from './GlossaryTooltip';

interface PropertyCardProps {
  listing: Listing;
  glossary: Record<string, GlossaryEntry>;
  roundBadge: string;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  listing,
  glossary,
  roundBadge
}) => {
  const sizeInfo = describeApartmentSize(listing.specs.areaSqFt);
  const sqm = Math.round(listing.specs.areaSqFt * 0.0929);
  const typeEntry = listing.specs.typeGlossaryKey
    ? glossary[listing.specs.typeGlossaryKey]
    : null;

  return (
    <article className="h-full flex flex-col rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#131A29] shadow-soft dark:shadow-soft-dark overflow-visible">
      {/* Big Full-Bleed Visual Scene */}
      <div className="relative h-60 sm:h-72 lg:flex-1 lg:min-h-[290px] w-full rounded-t-3xl overflow-hidden">
        <PropertyScene listing={listing} />

        {/* Top Bar Overlay */}
        <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 dark:bg-slate-900/85 backdrop-blur-md text-xs font-semibold text-slate-900 dark:text-white shadow-sm">
            <span className="text-sm leading-none">{countryCodeToFlag(listing.countryCode)}</span>
            <span>{listing.city}, {listing.country}</span>
          </div>

          <span className="px-3 py-1.5 rounded-full bg-slate-900/65 backdrop-blur-md text-xs font-semibold text-white">
            {roundBadge}
          </span>
        </div>

        {/* Bottom Title & Quick Specs Overlay */}
        <div className="absolute bottom-4 inset-x-4 sm:inset-x-6 text-white space-y-2.5">
          <div>
            <div className="inline-flex items-center gap-1 text-xs font-medium text-white/85 mb-0.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>{listing.locality.urbanTier} · Metro Pop {listing.locality.metroPop}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-tight drop-shadow-sm">
              {listing.neighborhood}
            </h2>
          </div>

          {/* 4 Instant-Glance Spec Pills */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/20">
              <BedDouble className="w-3.5 h-3.5" />
              <span>{listing.specs.type}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/20 tabular-nums">
              <Maximize2 className="w-3.5 h-3.5" />
              <span>{listing.specs.areaSqFt.toLocaleString()} sq ft ({sqm} m²)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/20">
              <Sofa className="w-3.5 h-3.5" />
              <span>{listing.specs.furnishing}</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/20">
              <Building className="w-3.5 h-3.5" />
              <span>{listing.specs.floor}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Clean Info Strip: Visual Size Comparison + Local Quirks */}
      <div className="p-4 sm:p-5 space-y-4">
        {/* Visual Size Comparison Bar (Size-Comparison Game Vibe!) */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3.5 sm:p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                How big is this place?
              </span>
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                {sizeInfo.headline}
              </span>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {sizeInfo.subtext}
            </span>
          </div>

          {/* Visual proportional size scale */}
          <div className="relative h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-300"
              style={{ width: `${sizeInfo.barPct}%` }}
            />
            {/* Reference tick marks: Hotel Room (320 sq ft = 16%) & Half Tennis Court (1400 sq ft = 70%) */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white/80 dark:bg-slate-900/70"
              style={{ left: '16%' }}
              title="Standard Hotel Room (320 sq ft)"
            />
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white/80 dark:bg-slate-900/70"
              style={{ left: '70%' }}
              title="Half a Tennis Court (1,400 sq ft)"
            />
          </div>
          <div className="flex justify-between text-[11px] text-slate-400 dark:text-slate-500 mt-1.5 font-medium">
            <span>Parking spot</span>
            <span>Hotel room</span>
            <span>Half tennis court</span>
            <span>Big house</span>
          </div>
        </div>

        {/* Local Details & Terms with Friendly ⓘ Explainers */}
        <div className="flex flex-wrap items-center gap-2">
          {typeEntry && (
            <div className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/60">
              <span>What is {listing.specs.type}?</span>
              <GlossaryTooltip entry={typeEntry} />
            </div>
          )}
          {listing.tags.map((tag, i) => {
            const gEntry = tag.glossaryKey ? glossary[tag.glossaryKey] : null;
            return (
              <div
                key={i}
                className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                <span>{tag.label}</span>
                {gEntry && <GlossaryTooltip entry={gEntry} />}
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
};
