import React from 'react';
import { GlossaryEntry, Listing } from '../types';
import { describeApartmentSize } from '../utils/game';
import { PropertyPhoto } from './PropertyPhoto';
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
    <article className="h-full flex flex-col rounded-md border border-stone-rule dark:border-forest-rule bg-stone-surface dark:bg-forest-surface overflow-visible">
      {/* Real Property & Neighbourhood Photography */}
      <div className="rounded-t-md overflow-hidden">
        <PropertyPhoto listing={listing} />
      </div>

      {/* Location Header & Key Details */}
      <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted dark:text-forest-muted mb-1">
                <span className="inline-block px-1.5 py-0.5 rounded-sm border border-stone-rule dark:border-forest-rule bg-stone-well dark:bg-forest-well font-semibold text-[11px] text-ink-primary dark:text-forest-ink">
                  {listing.countryCode}
                </span>
                <span className="font-medium text-ink-secondary dark:text-forest-secondary">
                  {listing.city}, {listing.country}
                </span>
                <span>|</span>
                <span>{listing.locality.urbanTier}</span>
                <span>|</span>
                <span>Metro pop. {listing.locality.metroPop}</span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink-primary dark:text-forest-ink leading-tight">
                {listing.neighborhood}
              </h2>
            </div>

            <span className="px-2.5 py-1 rounded-sm border border-stone-rule dark:border-forest-rule bg-stone-well dark:bg-forest-well text-xs font-semibold text-ink-secondary dark:text-forest-secondary shrink-0">
              {roundBadge}
            </span>
          </div>

          {/* Clean Specification Row (Editorial hairline grid, no cards-inside-cards clutter) */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 border-y border-stone-rule dark:border-forest-rule divide-y sm:divide-y-0 sm:divide-x divide-stone-rule dark:divide-forest-rule">
            <div className="py-2.5 sm:pr-3">
              <dt className="text-[11px] uppercase tracking-wide text-ink-muted dark:text-forest-muted">
                Layout
              </dt>
              <dd className="text-sm font-semibold text-ink-primary dark:text-forest-ink mt-0.5 flex items-center">
                <span>{listing.specs.type}</span>
                {typeEntry && <GlossaryTooltip entry={typeEntry} />}
              </dd>
            </div>

            <div className="py-2.5 sm:px-3">
              <dt className="text-[11px] uppercase tracking-wide text-ink-muted dark:text-forest-muted">
                Floor area
              </dt>
              <dd className="text-sm font-semibold text-ink-primary dark:text-forest-ink mt-0.5 tabular-nums">
                {listing.specs.areaSqFt.toLocaleString()} sq ft ({sqm} m²)
              </dd>
            </div>

            <div className="py-2.5 sm:px-3">
              <dt className="text-[11px] uppercase tracking-wide text-ink-muted dark:text-forest-muted">
                Furnishing
              </dt>
              <dd className="text-sm font-semibold text-ink-primary dark:text-forest-ink mt-0.5">
                {listing.specs.furnishing}
              </dd>
            </div>

            <div className="py-2.5 sm:pl-3">
              <dt className="text-[11px] uppercase tracking-wide text-ink-muted dark:text-forest-muted">
                Floor
              </dt>
              <dd className="text-sm font-semibold text-ink-primary dark:text-forest-ink mt-0.5">
                {listing.specs.floor}
              </dd>
            </div>
          </dl>

          {/* Everyday Visual Size Comparison Bar (Flat Deep Pine fill, zero gradient) */}
          <div className="rounded border border-stone-rule dark:border-forest-rule bg-stone-well/70 dark:bg-forest-well/70 p-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-ink-primary dark:text-forest-ink">
                Size reference: {sizeInfo.headline}
              </span>
              <span className="text-xs text-ink-secondary dark:text-forest-secondary">
                {sizeInfo.comparison}
              </span>
            </div>

            <div className="relative h-2.5 rounded-sm bg-stone-rule dark:bg-forest-rule overflow-hidden">
              <div
                className="h-full bg-pine dark:bg-pine-light"
                style={{ width: `${sizeInfo.barPct}%` }}
              />
              <div
                className="absolute top-0 bottom-0 w-px bg-stone-surface dark:bg-forest-surface"
                style={{ left: '16%' }}
                title="Standard hotel room (320 sq ft)"
              />
              <div
                className="absolute top-0 bottom-0 w-px bg-stone-surface dark:bg-forest-surface"
                style={{ left: '70%' }}
                title="Half a tennis court (1,400 sq ft)"
              />
            </div>
            <div className="flex justify-between text-[11px] text-ink-muted dark:text-forest-muted mt-1.5">
              <span>Parking spot</span>
              <span>Hotel room</span>
              <span>Half tennis court</span>
              <span>Large home</span>
            </div>
          </div>
        </div>

        {/* Local Lease Terms with Plain 'i' Explainers */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-ink-muted dark:text-forest-muted">
            <span className="uppercase tracking-wide font-semibold">Local lease details</span>
            <span>Select i for plain-English definitions</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {listing.tags.map((tag, i) => {
              const gEntry = tag.glossaryKey ? glossary[tag.glossaryKey] : null;
              return (
                <div
                  key={i}
                  className="inline-flex items-center px-2.5 py-1 rounded-sm border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas text-xs font-medium text-ink-primary dark:text-forest-ink"
                >
                  <span>{tag.label}</span>
                  {gEntry && <GlossaryTooltip entry={gEntry} />}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
};
