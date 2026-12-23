import React, { useState, useEffect } from 'react';
import { Listing } from '../types';
import { ChevronLeftMark, ChevronRightMark } from './Icons';

interface PropertyPhotoProps {
  listing: Listing;
}

const BACKUP_PHOTOS = [
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80'
];

export const PropertyPhoto: React.FC<PropertyPhotoProps> = ({ listing }) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [fallbackStep, setFallbackStep] = useState<Record<number, number>>({});

  useEffect(() => {
    setActiveSlide(0);
    setLoaded(false);
    setFallbackStep({});
  }, [listing.id]);

  const slides = [
    {
      label: 'Interior',
      primary: listing.images[0] || BACKUP_PHOTOS[0]
    },
    {
      label: 'Area & building',
      primary: listing.images[1] || BACKUP_PHOTOS[1]
    }
  ];

  const step = fallbackStep[activeSlide] || 0;
  const currentSrc =
    step === 0
      ? slides[activeSlide].primary
      : BACKUP_PHOTOS[(step - 1) % BACKUP_PHOTOS.length];
  const exhausted = step > BACKUP_PHOTOS.length;

  const switchSlide = (nextIdx: number) => {
    if (nextIdx === activeSlide) return;
    setLoaded(false);
    setActiveSlide(nextIdx);
  };

  const handleError = () => {
    setFallbackStep((prev) => ({
      ...prev,
      [activeSlide]: (prev[activeSlide] || 0) + 1
    }));
  };

  return (
    <div className="border-b border-stone-rule dark:border-forest-rule bg-stone-well dark:bg-forest-well">
      {/* Photo Viewport */}
      <div className="relative h-64 sm:h-80 lg:h-[360px] w-full overflow-hidden bg-stone-well dark:bg-forest-well">
        {!loaded && !exhausted && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-stone-well dark:bg-forest-well skeleton-block flex items-center justify-center"
          >
            <span className="text-xs font-medium text-ink-muted dark:text-forest-muted">
              Loading photograph...
            </span>
          </div>
        )}

        {!exhausted ? (
          <img
            key={`${listing.id}-${activeSlide}-${step}`}
            src={currentSrc}
            alt={`Representative ${slides[activeSlide].label.toLowerCase()} view for ${listing.neighborhood}, ${listing.city}`}
            onLoad={() => setLoaded(true)}
            onError={handleError}
            className={`w-full h-full object-cover transition-opacity duration-200 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
            <p className="font-display text-xl text-ink-primary dark:text-forest-ink">
              {listing.neighborhood}, {listing.city}
            </p>
            <p className="text-xs text-ink-muted dark:text-forest-muted mt-1">
              Photograph unavailable offline. Use the apartment specs below to estimate rent.
            </p>
          </div>
        )}

        {/* Solid prev/next controls (no glassmorphism, no scale hover) */}
        <button
          type="button"
          onClick={() => switchSlide((activeSlide + slides.length - 1) % slides.length)}
          aria-label="Previous photo"
          className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded border border-stone-rule dark:border-forest-rule bg-stone-surface dark:bg-forest-surface text-ink-primary dark:text-forest-ink flex items-center justify-center hover:bg-stone-well dark:hover:bg-forest-well transition-colors"
        >
          <ChevronLeftMark className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => switchSlide((activeSlide + 1) % slides.length)}
          aria-label="Next photo"
          className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded border border-stone-rule dark:border-forest-rule bg-stone-surface dark:bg-forest-surface text-ink-primary dark:text-forest-ink flex items-center justify-center hover:bg-stone-well dark:hover:bg-forest-well transition-colors"
        >
          <ChevronRightMark className="w-4 h-4" />
        </button>
      </div>

      {/* Photo Caption & View Switcher Bar (100% solid, zero text floating on harsh gradients) */}
      <div className="px-4 sm:px-5 py-2.5 bg-stone-surface dark:bg-forest-surface flex flex-wrap items-center justify-between gap-2 border-t border-stone-rule dark:border-forest-rule">
        <div className="flex items-center gap-1.5">
          {slides.map((s, idx) => (
            <button
              key={s.label}
              type="button"
              onClick={() => switchSlide(idx)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                idx === activeSlide
                  ? 'bg-pine text-stone-surface dark:bg-pine-darkbtn dark:text-forest-ink'
                  : 'bg-stone-well dark:bg-forest-well text-ink-secondary dark:text-forest-secondary hover:text-ink-primary dark:hover:text-forest-ink'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <span className="text-[11px] text-ink-muted dark:text-forest-muted">
          Representative photo of this area and housing type
        </span>
      </div>
    </div>
  );
};
