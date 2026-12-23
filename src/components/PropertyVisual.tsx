import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Compass, Layers, Building2, Ruler } from 'lucide-react';
import { Listing } from '../types';

interface PropertyVisualProps {
  listing: Listing;
}

const FACADE_PALETTES: Record<string, { skyDay: string; skyNight: string; accent: string; label: string }> = {
  glass_tower: { skyDay: '#E7EEF4', skyNight: '#121A24', accent: '#3B7EA1', label: 'High-Rise Curtain Wall' },
  coastal_modern: { skyDay: '#E4F0F2', skyNight: '#111D22', accent: '#2D8A8A', label: 'Coastal Contemporary' },
  brownstone: { skyDay: '#EFE6DC', skyNight: '#1F1815', accent: '#9E4B32', label: 'Masonry Brownstone' },
  victorian_bay: { skyDay: '#ECEAE4', skyNight: '#19191E', accent: '#6B6258', label: 'Victorian / Georgian Terrace' },
  haussmann: { skyDay: '#F1ECE2', skyNight: '#1C1A17', accent: '#A6885B', label: 'Classic European Altbau / Haussmann' },
  canal_house: { skyDay: '#E7ECEF', skyNight: '#14191F', accent: '#B34D38', label: 'Narrow Gabled Canal House' },
  tokyo_compact: { skyDay: '#EAEEF0', skyNight: '#15181C', accent: '#5A6D7E', label: 'Reinforced Concrete Urban Block' },
  micro_studio: { skyDay: '#EFEBE6', skyNight: '#1C1917', accent: '#C84B31', label: 'High-Density Micro-Unit' },
  tropical_villa: { skyDay: '#E8F0E6', skyNight: '#131D15', accent: '#3E7A55', label: 'Tropical Courtyard Villa' },
  tropical_modern: { skyDay: '#EBF0E8', skyNight: '#151D17', accent: '#487B5C', label: 'Modern Tropical Residence' },
  heritage_deco: { skyDay: '#F2EBE0', skyNight: '#1E1A15', accent: '#B87A2A', label: 'Heritage Art Deco Block' },
  heritage_terrace: { skyDay: '#F0E9DE', skyNight: '#1D1914', accent: '#B66A3C', label: 'Low-Rise Terrace Residence' },
  mediterranean: { skyDay: '#F4EAE0', skyNight: '#1E1814', accent: '#C8663B', label: 'Mediterranean Masonry & Shutters' },
  nordic_minimal: { skyDay: '#EBF0F2', skyNight: '#14191D', accent: '#4D6B7C', label: 'Nordic Functionalist Block' },
  alpine_modern: { skyDay: '#E8EFF4', skyNight: '#131A21', accent: '#4C738E', label: 'Alpine Modernist Timber-Glass' },
  stalinka: { skyDay: '#EFEAE3', skyNight: '#1B1816', accent: '#9B5A42', label: 'Monumental Brick Stalinka' },
  brick_loft: { skyDay: '#EFE6E0', skyNight: '#1E1715', accent: '#A84832', label: 'Converted Industrial Mill Loft' },
  neoclassical_tower: { skyDay: '#EEEAE4', skyNight: '#19191D', accent: '#8E7755', label: 'Neoclassical Township Tower' },
  urban_midrise: { skyDay: '#ECECE8', skyNight: '#17191D', accent: '#5C6773', label: 'Urban Mid-Rise Apartment' }
};

function renderArchitecturalFloorplan(listing: Listing) {
  const { beds, baths, areaSqFt, balcony, type } = listing.specs;
  const sqm = Math.round(areaSqFt * 0.0929);

  // Subtle proportion scaling based on sq ft
  const isCompact = areaSqFt < 420;
  const isLarge = areaSqFt >= 1150;

  return (
    <svg viewBox="0 0 640 330" className="w-full h-full select-none" role="img" aria-label={`Architectural floorplan of ${listing.neighborhood}`}>
      {/* Blueprint grid background */}
      <defs>
        <pattern id={`grid-${listing.id}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
        </pattern>
        <pattern id={`hatch-${listing.id}`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1.5" />
        </pattern>
      </defs>
      <rect width="640" height="330" fill={`url(#grid-${listing.id})`} />

      {/* Architectural top-left stamp */}
      <text x="24" y="28" fill="currentColor" fillOpacity="0.5" fontSize="10" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.5">
        PLAN VIEW · SCALE 1:{isCompact ? '50' : isLarge ? '120' : '80'}
      </text>
      <text x="616" y="28" textAnchor="end" fill="currentColor" fillOpacity="0.5" fontSize="10" fontFamily="IBM Plex Mono, monospace">
        {areaSqFt.toLocaleString()} SQ FT ({sqm} M²)
      </text>

      {/* Main outer architectural shell */}
      <g transform={isCompact ? 'translate(135, 56)' : 'translate(78, 48)'}>
        {isCompact ? (
          /* Studio / Micro-Flat Architectural Layout */
          <g>
            {/* Outer walls */}
            <rect x="0" y="0" width="370" height="210" fill="currentColor" fillOpacity="0.025" stroke="currentColor" strokeWidth="3.5" />
            {/* Window ticks on top wall */}
            <line x1="65" y1="0" x2="215" y2="0" stroke="#C84B31" strokeWidth="4.5" />
            {/* Wet room / Bath partition */}
            <rect x="255" y="105" width="115" height="105" fill={`url(#hatch-${listing.id})`} stroke="currentColor" strokeWidth="2.5" />
            {/* Kitchenette strip */}
            <rect x="255" y="0" width="115" height="105" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
            <rect x="330" y="12" width="32" height="76" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="346" cy="30" r="6" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="346" cy="48" r="6" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <rect x="336" y="64" width="20" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" />

            {/* Bed silhouette */}
            <rect x="24" y="28" width="112" height="136" rx="3" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeWidth="1.4" />
            <rect x="34" y="36" width="42" height="24" rx="2" fill="none" stroke="currentColor" strokeWidth="1.1" />
            <rect x="84" y="36" width="42" height="24" rx="2" fill="none" stroke="currentColor" strokeWidth="1.1" />
            <line x1="24" y1="74" x2="136" y2="74" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />

            {/* Compact desk / sofa */}
            <rect x="162" y="34" width="66" height="26" rx="2" fill="currentColor" fillOpacity="0.07" stroke="currentColor" strokeWidth="1.2" />
            <rect x="162" y="138" width="70" height="46" rx="3" fill="currentColor" fillOpacity="0.05" stroke="currentColor" strokeWidth="1.2" />

            {/* Door swing arc */}
            <path d="M 18 210 L 18 174 A 36 36 0 0 1 54 210" fill="none" stroke="#C84B31" strokeWidth="1.4" strokeDasharray="3 2" />

            {/* Labels */}
            <text x="128" y="196" textAnchor="middle" fill="currentColor" fillOpacity="0.65" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              LIVING / SLEEPING ({type.toUpperCase()})
            </text>
            <text x="312" y="162" textAnchor="middle" fill="currentColor" fillOpacity="0.65" fontSize="9" fontFamily="IBM Plex Mono, monospace">
              BATH
            </text>
            <text x="292" y="54" textAnchor="middle" fill="currentColor" fillOpacity="0.65" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
              KITCHEN
            </text>
          </g>
        ) : (
          /* 1-Bed / 2-Bed / 3-Bed Architectural Layout */
          <g>
            {/* Optional Balcony Wing */}
            {balcony && (
              <g>
                <rect x="0" y="0" width="240" height="36" fill={`url(#hatch-${listing.id})`} stroke="currentColor" strokeWidth="1.8" strokeDasharray="5 3" />
                <text x="120" y="22" textAnchor="middle" fill="currentColor" fillOpacity="0.6" fontSize="9" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.5">
                  BALCONY / TERRACE
                </text>
              </g>
            )}

            {/* Main envelope */}
            <rect x="0" y={balcony ? 36 : 12} width="484" height={balcony ? 196 : 216} fill="currentColor" fillOpacity="0.025" stroke="currentColor" strokeWidth="3.5" />

            {/* Glazing accents */}
            <line x1="40" y1={balcony ? 36 : 12} x2="205" y2={balcony ? 36 : 12} stroke="#C84B31" strokeWidth="4.5" />
            <line x1="295" y1={balcony ? 36 : 12} x2="440" y2={balcony ? 36 : 12} stroke="#C84B31" strokeWidth="4.5" />

            {/* Living / Hall zone (left half) */}
            <line x1="248" y1={balcony ? 36 : 12} x2="248" y2={balcony ? 232 : 228} stroke="currentColor" strokeWidth="2.4" />
            {/* Sofa + coffee table */}
            <rect x="28" y={balcony ? 70 : 54} width="102" height="36" rx="4" fill="currentColor" fillOpacity="0.07" stroke="currentColor" strokeWidth="1.3" />
            <rect x="46" y={balcony ? 120 : 104} width="64" height="24" rx="2" fill="none" stroke="currentColor" strokeWidth="1.1" />
            {/* Dining / Kitchen lower-left */}
            <line x1="0" y1={balcony ? 158 : 148} x2="150" y2={balcony ? 158 : 148} stroke="currentColor" strokeWidth="1.6" strokeDasharray="4 3" />
            <rect x="14" y={balcony ? 172 : 162} width="120" height="26" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="38" cy={balcony ? 185 : 175} r="5.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="56" cy={balcony ? 185 : 175} r="5.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <rect x="92" y={balcony ? 177 : 167} width="26" height="16" fill="none" stroke="currentColor" strokeWidth="1.1" />

            {/* Right half: Primary Bedroom + Secondary Bedroom / Bath */}
            {beds >= 2 ? (
              <g>
                {/* Split right side horizontally for Bedroom 1 & Bedroom 2 */}
                <line x1="248" y1={balcony ? 136 : 124} x2="484" y2={balcony ? 136 : 124} stroke="currentColor" strokeWidth="2.2" />
                {/* Master Bed top-right */}
                <rect x="358" y={balcony ? 52 : 34} width="102" height="68" rx="3" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeWidth="1.3" />
                <rect x="434" y={balcony ? 60 : 42} width="18" height="24" rx="2" fill="none" stroke="currentColor" strokeWidth="1" />
                <rect x="434" y={balcony ? 88 : 70} width="18" height="24" rx="2" fill="none" stroke="currentColor" strokeWidth="1" />
                {/* Bedroom 2 bottom-right */}
                <rect x="366" y={balcony ? 150 : 142} width="94" height="64" rx="3" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeWidth="1.3" />
                {/* Bath block center-right */}
                <rect x="248" y={balcony ? 136 : 124} width="92" height={balcony ? 96 : 104} fill={`url(#hatch-${listing.id})`} stroke="currentColor" strokeWidth="2" />
                <text x="294" y={balcony ? 188 : 180} textAnchor="middle" fill="currentColor" fillOpacity="0.7" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                  {baths} BATH{baths > 1 ? 'S' : ''}
                </text>
                <text x="312" y={balcony ? 90 : 72} textAnchor="middle" fill="currentColor" fillOpacity="0.65" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                  PRIMARY
                </text>
                <text x="412" y={balcony ? 224 : 219} textAnchor="middle" fill="currentColor" fillOpacity="0.65" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                  {beds >= 3 ? `BED 2 & 3` : 'BEDROOM 2'}
                </text>
              </g>
            ) : (
              <g>
                {/* 1-Bed + Bath */}
                <rect x="352" y={balcony ? 56 : 40} width="108" height="92" rx="3" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeWidth="1.3" />
                <rect x="432" y={balcony ? 66 : 50} width="20" height="32" rx="2" fill="none" stroke="currentColor" strokeWidth="1.1" />
                <rect x="432" y={balcony ? 104 : 88} width="20" height="32" rx="2" fill="none" stroke="currentColor" strokeWidth="1.1" />
                <rect x="248" y={balcony ? 156 : 146} width="112" height={balcony ? 76 : 82} fill={`url(#hatch-${listing.id})`} stroke="currentColor" strokeWidth="2" />
                <text x="304" y={balcony ? 198 : 192} textAnchor="middle" fill="currentColor" fillOpacity="0.7" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                  BATHROOM
                </text>
                <text x="310" y={balcony ? 102 : 88} textAnchor="middle" fill="currentColor" fillOpacity="0.65" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                  BEDROOM
                </text>
              </g>
            )}

            {/* Entrance door arc */}
            <path
              d={`M 176 ${balcony ? 232 : 228} L 176 ${balcony ? 196 : 192} A 36 36 0 0 1 212 ${balcony ? 232 : 228}`}
              fill="none"
              stroke="#C84B31"
              strokeWidth="1.5"
              strokeDasharray="3 2"
            />

            {/* Room captions */}
            <text x="184" y={balcony ? 112 : 98} textAnchor="middle" fill="currentColor" fillOpacity="0.65" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              LIVING HALL
            </text>
            <text x="74" y={balcony ? 216 : 206} textAnchor="middle" fill="currentColor" fillOpacity="0.6" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
              KITCHEN
            </text>
          </g>
        )}
      </g>

      {/* Bottom dimension line */}
      <g opacity="0.55">
        <line x1="78" y1="304" x2="562" y2="304" stroke="currentColor" strokeWidth="1" />
        <line x1="78" y1="298" x2="78" y2="310" stroke="currentColor" strokeWidth="1" />
        <line x1="562" y1="298" x2="562" y2="310" stroke="currentColor" strokeWidth="1" />
        <text x="320" y="300" textAnchor="middle" fill="currentColor" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
          {listing.specs.floor.toUpperCase()} · {listing.specs.furnishing.toUpperCase()}
        </text>
      </g>
    </svg>
  );
}

function renderFacadeElevation(listing: Listing) {
  const palette = FACADE_PALETTES[listing.specs.facade] || FACADE_PALETTES.urban_midrise;
  const isHighRise = ['glass_tower', 'neoclassical_tower', 'coastal_modern'].includes(listing.specs.facade);
  const isVilla = ['tropical_villa', 'tropical_modern'].includes(listing.specs.facade);

  return (
    <svg viewBox="0 0 640 330" className="w-full h-full select-none" role="img" aria-label={`Architectural elevation of ${listing.city}`}>
      {/* Architectural skyline background silhouette */}
      <rect width="640" height="330" fill="currentColor" fillOpacity="0.02" />
      <g fill="currentColor" fillOpacity="0.05">
        <rect x="24" y="130" width="58" height="160" />
        <rect x="92" y="90" width="46" height="200" />
        <rect x="498" y="110" width="54" height="180" />
        <rect x="562" y="148" width="52" height="142" />
      </g>

      {/* Ground datum line */}
      <line x1="24" y1="290" x2="616" y2="290" stroke="currentColor" strokeWidth="2" />

      {/* Hero Building Elevation */}
      {isHighRise ? (
        <g>
          <rect x="200" y="42" width="240" height="248" fill="currentColor" fillOpacity="0.05" stroke="currentColor" strokeWidth="2.5" />
          {/* Curtain-wall mullions & balconies */}
          {[0, 1, 2, 3, 4, 5, 6].map((row) => (
            <g key={row}>
              <line x1="200" y1={68 + row * 32} x2="440" y2={68 + row * 32} stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.4" />
              {[0, 1, 2, 3].map((col) => (
                <rect
                  key={col}
                  x={214 + col * 56}
                  y={74 + row * 32}
                  width="42"
                  height="20"
                  fill={row === 2 && col === 1 ? palette.accent : 'currentColor'}
                  fillOpacity={row === 2 && col === 1 ? 0.85 : 0.12}
                  stroke="currentColor"
                  strokeOpacity="0.3"
                  strokeWidth="1"
                />
              ))}
            </g>
          ))}
          {/* Roof crown */}
          <rect x="235" y="28" width="170" height="14" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.5" />
        </g>
      ) : isVilla ? (
        <g>
          <rect x="140" y="140" width="360" height="150" fill="currentColor" fillOpacity="0.05" stroke="currentColor" strokeWidth="2.5" />
          <polygon points="122,140 320,76 518,140" fill={palette.accent} fillOpacity="0.18" stroke="currentColor" strokeWidth="2.2" />
          {/* Wide tropical sliding doors */}
          <rect x="172" y="182" width="120" height="108" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.6" />
          <line x1="232" y1="182" x2="232" y2="290" stroke="currentColor" strokeWidth="1.5" />
          <rect x="330" y="176" width="136" height="66" fill={palette.accent} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.5" />
          {/* Palms / Foliage geometric circles */}
          <circle cx="96" cy="242" r="24" fill={palette.accent} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.2" />
          <line x1="96" y1="266" x2="96" y2="290" stroke="currentColor" strokeWidth="2" />
          <circle cx="548" cy="246" r="20" fill={palette.accent} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.2" />
          <line x1="548" y1="266" x2="548" y2="290" stroke="currentColor" strokeWidth="2" />
        </g>
      ) : (
        <g>
          {/* Classic Mid-Rise / Brownstone / European Walk-Up */}
          <rect x="170" y="68" width="300" height="222" fill="currentColor" fillOpacity="0.05" stroke="currentColor" strokeWidth="2.5" />
          {/* Cornice */}
          <rect x="160" y="56" width="320" height="12" fill={palette.accent} fillOpacity="0.25" stroke="currentColor" strokeWidth="2" />
          {[0, 1, 2].map((row) =>
            [0, 1, 2, 3].map((col) => (
              <g key={`${row}-${col}`}>
                <rect
                  x={194 + col * 66}
                  y={90 + row * 56}
                  width="38"
                  height="40"
                  rx={listing.specs.facade === 'mediterranean' ? '14' : '2'}
                  fill={row === 1 && col === 1 ? palette.accent : 'currentColor'}
                  fillOpacity={row === 1 && col === 1 ? 0.85 : 0.12}
                  stroke="currentColor"
                  strokeOpacity="0.45"
                  strokeWidth="1.4"
                />
                <line
                  x1={190 + col * 66}
                  y1={132 + row * 56}
                  x2={236 + col * 66}
                  y2={132 + row * 56}
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
              </g>
            ))
          )}
          {/* Ground entrance arch */}
          <path d="M 294 290 L 294 248 A 26 26 0 0 1 346 248 L 346 290 Z" fill={palette.accent} fillOpacity="0.28" stroke="currentColor" strokeWidth="1.8" />
        </g>
      )}

      {/* Architectural elevation label */}
      <text x="24" y="28" fill="currentColor" fillOpacity="0.5" fontSize="10" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.5">
        ELEVATION · {palette.label.toUpperCase()}
      </text>
      <text x="616" y="28" textAnchor="end" fill={palette.accent} fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
        {listing.locality.urbanTier.toUpperCase()}
      </text>
      <text x="320" y="314" textAnchor="middle" fill="currentColor" fillOpacity="0.55" fontSize="10" fontFamily="IBM Plex Mono, monospace">
        {listing.neighborhood.toUpperCase()} · {listing.city.toUpperCase()}
      </text>
    </svg>
  );
}

export const PropertyVisual: React.FC<PropertyVisualProps> = ({ listing }) => {
  const [slide, setSlide] = useState(0);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSlide(0);
  }, [listing.id]);

  const validPhotos = (listing.images || []).filter((url) => url && !brokenImages[url]);

  const slides: Array<{ id: string; label: string; icon: React.ReactNode }> = [
    ...validPhotos.map((_, idx) => ({
      id: `photo-${idx}`,
      label: `Photo ${idx + 1}`,
      icon: <Building2 className="w-3.5 h-3.5" />
    })),
    { id: 'floorplan', label: 'Floor Plan', icon: <Compass className="w-3.5 h-3.5" /> },
    { id: 'elevation', label: 'Facade & District', icon: <Building2 className="w-3.5 h-3.5" /> },
    { id: 'specs', label: 'Urban Telemetry', icon: <Layers className="w-3.5 h-3.5" /> }
  ];

  const current = slides[Math.min(slide, slides.length - 1)];

  const prev = () => setSlide((s) => (s - 1 + slides.length) % slides.length);
  const next = () => setSlide((s) => (s + 1) % slides.length);

  return (
    <div className="relative rounded-xl border border-paper-border dark:border-studio-border bg-paper-subtle/70 dark:bg-studio-subtle/70 overflow-hidden">
      {/* Main Visual Canvas */}
      <div className="relative h-56 sm:h-64 w-full text-paper-ink dark:text-studio-ink">
        {current.id.startsWith('photo-') ? (
          <img
            src={validPhotos[Number(current.id.split('-')[1])]}
            alt={`${listing.neighborhood}, ${listing.city}`}
            className="w-full h-full object-cover"
            onError={() => {
              const url = validPhotos[Number(current.id.split('-')[1])];
              setBrokenImages((prevMap) => ({ ...prevMap, [url]: true }));
            }}
          />
        ) : current.id === 'floorplan' ? (
          renderArchitecturalFloorplan(listing)
        ) : current.id === 'elevation' ? (
          renderFacadeElevation(listing)
        ) : (
          /* Slide 3: Urban Telemetry Dossier */
          <div className="w-full h-full p-5 sm:p-6 flex flex-col justify-between blueprint-grid">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-paper-muted dark:text-studio-muted">
              <span>DISTRICT TELEMETRY</span>
              <span>{listing.region}</span>
            </div>

            <div className="grid grid-cols-3 gap-3 my-auto">
              <div className="rounded-lg border border-paper-border dark:border-studio-border bg-paper-card/90 dark:bg-studio-card/90 p-3">
                <div className="text-[10px] font-mono uppercase text-paper-muted dark:text-studio-muted">Metro Pop</div>
                <div className="text-lg sm:text-xl font-mono font-semibold mt-0.5 tabular-nums">
                  {listing.locality.metroPop}
                </div>
                <div className="text-[11px] text-paper-muted dark:text-studio-muted mt-0.5">
                  {listing.locality.density} Density
                </div>
              </div>

              <div className="rounded-lg border border-paper-border dark:border-studio-border bg-paper-card/90 dark:bg-studio-card/90 p-3">
                <div className="text-[10px] font-mono uppercase text-paper-muted dark:text-studio-muted">Urban Index</div>
                <div className="text-lg sm:text-xl font-mono font-semibold mt-0.5 tabular-nums text-accent-day dark:text-accent-night">
                  {listing.locality.urbanIndex}/100
                </div>
                <div className="w-full h-1.5 rounded-full bg-paper-border dark:bg-studio-border mt-2 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-accent-day dark:bg-accent-night"
                    style={{ width: `${listing.locality.urbanIndex}%` }}
                  />
                </div>
              </div>

              <div className="rounded-lg border border-paper-border dark:border-studio-border bg-paper-card/90 dark:bg-studio-card/90 p-3">
                <div className="text-[10px] font-mono uppercase text-paper-muted dark:text-studio-muted flex items-center gap-1">
                  <Ruler className="w-3 h-3" /> Area
                </div>
                <div className="text-lg sm:text-xl font-mono font-semibold mt-0.5 tabular-nums">
                  {Math.round(listing.specs.areaSqFt * 0.0929)} m²
                </div>
                <div className="text-[11px] text-paper-muted dark:text-studio-muted mt-0.5 tabular-nums">
                  {listing.specs.areaSqFt.toLocaleString()} sq ft
                </div>
              </div>
            </div>

            <div className="text-xs text-paper-muted dark:text-studio-muted flex items-center justify-between border-t border-paper-border/70 dark:border-studio-border pt-2.5">
              <span>Classification: <strong className="text-paper-ink dark:text-studio-ink">{listing.locality.urbanTier}</strong></span>
              <span className="font-mono text-[11px]">{listing.currency} MARKET</span>
            </div>
          </div>
        )}

        {/* Carousel Prev / Next Arrows */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous architectural view"
          className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-paper-card/90 dark:bg-studio-card/90 border border-paper-border dark:border-studio-border flex items-center justify-center text-paper-ink dark:text-studio-ink hover:border-accent-day dark:hover:border-accent-night transition-colors shadow-sm"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next architectural view"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-paper-card/90 dark:bg-studio-card/90 border border-paper-border dark:border-studio-border flex items-center justify-center text-paper-ink dark:text-studio-ink hover:border-accent-day dark:hover:border-accent-night transition-colors shadow-sm"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom View Switcher Tabs */}
      <div className="flex items-center justify-between px-3 py-2 border-t border-paper-border dark:border-studio-border bg-paper-card dark:bg-studio-card">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlide(idx)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                idx === slide
                  ? 'bg-paper-ink text-paper-bg dark:bg-studio-ink dark:text-studio-bg'
                  : 'text-paper-muted dark:text-studio-muted hover:text-paper-ink dark:hover:text-studio-ink hover:bg-paper-subtle dark:hover:bg-studio-subtle'
              }`}
            >
              {s.icon}
              {s.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] font-mono text-paper-muted dark:text-studio-muted hidden sm:inline">
          {slide + 1} / {slides.length}
        </span>
      </div>
    </div>
  );
};
