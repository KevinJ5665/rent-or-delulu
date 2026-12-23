import React from 'react';
import { Listing } from '../types';

interface PropertySceneProps {
  listing: Listing;
}

interface SceneTheme {
  skyTop: string;
  skyBottom: string;
  sun: string;
  farCity: string;
  nearCity: string;
  water?: string;
  accent: string;
  style: 'skyline' | 'coastal' | 'europe' | 'tropical' | 'mountain' | 'cozy';
}

const SCENE_THEMES: Record<string, SceneTheme> = {
  glass_tower: {
    skyTop: '#1E3A8A',
    skyBottom: '#60A5FA',
    sun: '#FDE68A',
    farCity: '#3B82F6',
    nearCity: '#1E293B',
    accent: '#38BDF8',
    style: 'skyline'
  },
  coastal_modern: {
    skyTop: '#0284C7',
    skyBottom: '#7DD3FC',
    sun: '#FEF08A',
    farCity: '#0EA5E9',
    nearCity: '#0F4C81',
    water: '#0369A1',
    accent: '#2DD4BF',
    style: 'coastal'
  },
  tropical_villa: {
    skyTop: '#0D9488',
    skyBottom: '#99F6E4',
    sun: '#FDE047',
    farCity: '#115E59',
    nearCity: '#065F46',
    water: '#14B8A6',
    accent: '#34D399',
    style: 'tropical'
  },
  tropical_modern: {
    skyTop: '#2563EB',
    skyBottom: '#93C5FD',
    sun: '#FEF08A',
    farCity: '#15803D',
    nearCity: '#14532D',
    accent: '#4ADE80',
    style: 'tropical'
  },
  brownstone: {
    skyTop: '#EA580C',
    skyBottom: '#FDBA74',
    sun: '#FEF3C7',
    farCity: '#9A3412',
    nearCity: '#7C2D12',
    accent: '#FB923C',
    style: 'skyline'
  },
  brick_loft: {
    skyTop: '#C2410C',
    skyBottom: '#FDE68A',
    sun: '#FFFBEB',
    farCity: '#7C2D12',
    nearCity: '#451A03',
    accent: '#F97316',
    style: 'skyline'
  },
  victorian_bay: {
    skyTop: '#334155',
    skyBottom: '#94A3B8',
    sun: '#F8FAFC',
    farCity: '#475569',
    nearCity: '#1E293B',
    accent: '#60A5FA',
    style: 'europe'
  },
  haussmann: {
    skyTop: '#3B82F6',
    skyBottom: '#FDE68A',
    sun: '#FFFBEB',
    farCity: '#64748B',
    nearCity: '#334155',
    accent: '#F59E0B',
    style: 'europe'
  },
  canal_house: {
    skyTop: '#1D4ED8',
    skyBottom: '#BFDBFE',
    sun: '#FEF08A',
    farCity: '#3B82F6',
    nearCity: '#1E3A5F',
    water: '#1D4ED8',
    accent: '#F43F5E',
    style: 'europe'
  },
  mediterranean: {
    skyTop: '#0369A1',
    skyBottom: '#FDE68A',
    sun: '#FEF08A',
    farCity: '#D97706',
    nearCity: '#B45309',
    water: '#0284C7',
    accent: '#F59E0B',
    style: 'coastal'
  },
  tokyo_compact: {
    skyTop: '#312E81',
    skyBottom: '#EC4899',
    sun: '#FBCFE8',
    farCity: '#4338CA',
    nearCity: '#1E1B4B',
    accent: '#F472B6',
    style: 'skyline'
  },
  micro_studio: {
    skyTop: '#4338CA',
    skyBottom: '#FB7185',
    sun: '#FDE68A',
    farCity: '#3730A3',
    nearCity: '#1E1B4B',
    accent: '#FB7185',
    style: 'cozy'
  },
  alpine_modern: {
    skyTop: '#0369A1',
    skyBottom: '#BAE6FD',
    sun: '#FFFFFF',
    farCity: '#64748B',
    nearCity: '#334155',
    accent: '#38BDF8',
    style: 'mountain'
  },
  nordic_minimal: {
    skyTop: '#1E40AF',
    skyBottom: '#93C5FD',
    sun: '#EFF6FF',
    farCity: '#475569',
    nearCity: '#1E293B',
    water: '#2563EB',
    accent: '#60A5FA',
    style: 'mountain'
  },
  heritage_deco: {
    skyTop: '#D97706',
    skyBottom: '#FEF08A',
    sun: '#FFFFFF',
    farCity: '#B45309',
    nearCity: '#78350F',
    accent: '#FBBF24',
    style: 'coastal'
  },
  heritage_terrace: {
    skyTop: '#EA580C',
    skyBottom: '#FED7AA',
    sun: '#FFF7ED',
    farCity: '#9A3412',
    nearCity: '#572814',
    accent: '#FB923C',
    style: 'tropical'
  },
  stalinka: {
    skyTop: '#1E3A8A',
    skyBottom: '#C4B5FD',
    sun: '#FEF3C7',
    farCity: '#4C1D95',
    nearCity: '#1E1B4B',
    accent: '#A78BFA',
    style: 'europe'
  },
  neoclassical_tower: {
    skyTop: '#0284C7',
    skyBottom: '#BAE6FD',
    sun: '#FEF9C3',
    farCity: '#334155',
    nearCity: '#1E293B',
    water: '#0EA5E9',
    accent: '#38BDF8',
    style: 'skyline'
  },
  urban_midrise: {
    skyTop: '#2563EB',
    skyBottom: '#BFDBFE',
    sun: '#FEF08A',
    farCity: '#475569',
    nearCity: '#1E293B',
    accent: '#60A5FA',
    style: 'skyline'
  }
};

export const PropertyScene: React.FC<PropertySceneProps> = ({ listing }) => {
  const theme = SCENE_THEMES[listing.specs.facade] || SCENE_THEMES.urban_midrise;
  const gradId = `sky-${listing.id}`;
  const isTiny = listing.specs.areaSqFt < 400;

  return (
    <svg
      viewBox="0 0 800 420"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full select-none"
      role="img"
      aria-label={`Illustration of ${listing.neighborhood}, ${listing.city}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={theme.skyTop} />
          <stop offset="100%" stopColor={theme.skyBottom} />
        </linearGradient>
        <linearGradient id={`scrim-${listing.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.18" />
          <stop offset="48%" stopColor="#0F172A" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0.82" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="800" height="420" fill={`url(#${gradId})`} />

      {/* Soft sun / moon glow */}
      <circle cx="640" cy="105" r="72" fill={theme.sun} opacity="0.22" />
      <circle cx="640" cy="105" r="38" fill={theme.sun} opacity="0.88" />

      {/* Soft ambient clouds */}
      <g fill="#FFFFFF" opacity="0.22">
        <rect x="85" y="74" width="110" height="22" rx="11" />
        <rect x="120" y="60" width="64" height="22" rx="11" />
        <rect x="360" y="96" width="96" height="18" rx="9" />
      </g>

      {/* Distant landscape based on city style */}
      {theme.style === 'mountain' && (
        <g>
          <polygon points="0,330 160,150 320,330" fill={theme.farCity} opacity="0.65" />
          <polygon points="160,150 132,186 155,178 175,192 188,184" fill="#FFFFFF" opacity="0.85" />
          <polygon points="220,330 430,118 650,330" fill={theme.nearCity} opacity="0.78" />
          <polygon points="430,118 394,160 422,150 448,166 466,154" fill="#FFFFFF" opacity="0.9" />
          <polygon points="520,330 700,170 820,330" fill={theme.farCity} opacity="0.7" />
        </g>
      )}

      {theme.style === 'coastal' && (
        <g>
          {/* Distant coastal headland & skyline */}
          <path d="M0 248 Q180 212 360 245 T800 238 L800 320 L0 320 Z" fill={theme.farCity} opacity="0.45" />
          <rect x="82" y="162" width="46" height="104" rx="4" fill={theme.nearCity} opacity="0.75" />
          <rect x="138" y="138" width="54" height="128" rx="4" fill={theme.nearCity} opacity="0.85" />
          <rect x="202" y="180" width="44" height="86" rx="4" fill={theme.nearCity} opacity="0.7" />
          <rect x="550" y="170" width="60" height="96" rx="4" fill={theme.nearCity} opacity="0.7" />
          {/* Shimmering sea */}
          <rect x="0" y="256" width="800" height="164" fill={theme.water || '#0284C7'} opacity="0.85" />
          <g fill="#FFFFFF" opacity="0.32">
            <rect x="595" y="274" width="90" height="4" rx="2" />
            <rect x="615" y="288" width="58" height="4" rx="2" />
            <rect x="240" y="294" width="76" height="3" rx="1.5" />
            <rect x="440" y="312" width="60" height="3" rx="1.5" />
          </g>
        </g>
      )}

      {theme.style === 'tropical' && (
        <g>
          {/* Lush rolling hills */}
          <path d="M0 265 Q200 205 420 250 T800 232 L800 420 L0 420 Z" fill={theme.farCity} opacity="0.55" />
          <path d="M0 295 Q280 245 540 288 T800 270 L800 420 L0 420 Z" fill={theme.nearCity} opacity="0.75" />
          {/* Stylized palms */}
          <g stroke={theme.nearCity} strokeWidth="7" strokeLinecap="round" fill="none">
            <path d="M120 340 Q132 250 112 182" />
            <path d="M685 340 Q672 260 692 195" />
          </g>
          <g fill={theme.accent} opacity="0.9">
            <ellipse cx="86" cy="182" rx="34" ry="10" transform="rotate(-18 86 182)" />
            <ellipse cx="140" cy="178" rx="36" ry="10" transform="rotate(14 140 178)" />
            <ellipse cx="115" cy="166" rx="30" ry="9" transform="rotate(-50 115 166)" />
            <ellipse cx="662" cy="196" rx="34" ry="10" transform="rotate(-14 662 196)" />
            <ellipse cx="720" cy="192" rx="34" ry="10" transform="rotate(18 720 192)" />
          </g>
        </g>
      )}

      {theme.style === 'europe' && (
        <g>
          {/* Charming European sloped roofs & chimneys */}
          <g fill={theme.farCity} opacity="0.55">
            <polygon points="40,260 110,200 180,260" />
            <rect x="40" y="260" width="140" height="120" />
            <polygon points="310,250 390,185 470,250" />
            <rect x="310" y="250" width="160" height="130" />
            <polygon points="560,255 645,195 730,255" />
            <rect x="560" y="255" width="170" height="125" />
          </g>
          <g fill={theme.nearCity} opacity="0.88">
            <rect x="130" y="206" width="146" height="165" rx="3" />
            <polygon points="124,206 203,156 282,206" />
            <rect x="420" y="218" width="165" height="155" rx="3" />
            <polygon points="414,218 502,172 591,218" />
          </g>
          {/* Warm lit windows */}
          <g fill="#FDE68A" opacity="0.82">
            {[0, 1, 2].map((c) => (
              <React.Fragment key={c}>
                <rect x={152 + c * 38} y="228" width="22" height="30" rx="3" />
                <rect x={152 + c * 38} y="274" width="22" height="30" rx="3" />
                <rect x={444 + c * 42} y="240" width="24" height="30" rx="3" />
              </React.Fragment>
            ))}
          </g>
        </g>
      )}

      {(theme.style === 'skyline' || theme.style === 'cozy') && (
        <g>
          {/* Far skyline */}
          <g fill={theme.farCity} opacity="0.55">
            <rect x="48" y="150" width="64" height="210" rx="4" />
            <rect x="128" y="110" width="76" height="250" rx="4" />
            <rect x="224" y="170" width="60" height="190" rx="4" />
            <rect x="480" y="125" width="84" height="235" rx="4" />
            <rect x="580" y="160" width="62" height="200" rx="4" />
            <rect x="658" y="135" width="76" height="225" rx="4" />
          </g>
          {/* Near skyline */}
          <g fill={theme.nearCity} opacity="0.88">
            <rect x="86" y="185" width="88" height="190" rx="5" />
            <rect x="260" y="138" width="104" height="235" rx="5" />
            <rect x="384" y="196" width="82" height="175" rx="5" />
            <rect x="520" y="166" width="94" height="205" rx="5" />
          </g>
          {/* Glowing skyscraper windows */}
          <g fill={theme.accent} opacity="0.5">
            {[0, 1, 2, 3, 4].map((row) => (
              <React.Fragment key={row}>
                <rect x="278" y={158 + row * 26} width="68" height="9" rx="2" />
                <rect x="536" y={184 + row * 24} width="62" height="8" rx="2" />
              </React.Fragment>
            ))}
          </g>
        </g>
      )}

      {/* Subtle balcony railing / apartment window sill framing the bottom foreground */}
      <g opacity="0.92">
        {listing.specs.balcony ? (
          <g stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2.5">
            <line x1="0" y1="318" x2="800" y2="318" strokeWidth="4" />
            {[40, 110, 180, 250, 320, 390, 460, 530, 600, 670, 740].map((x) => (
              <line key={x} x1={x} y1="318" x2={x} y2="420" />
            ))}
          </g>
        ) : (
          <g>
            {/* Clean interior window frame hint */}
            <rect x="0" y="0" width="22" height="420" fill="#0F172A" opacity="0.22" />
            <rect x="778" y="0" width="22" height="420" fill="#0F172A" opacity="0.22" />
            {isTiny && (
              <line x1="400" y1="0" x2="400" y2="330" stroke="#0F172A" strokeOpacity="0.18" strokeWidth="6" />
            )}
          </g>
        )}
      </g>

      {/* Bottom dark gradient scrim for crisp readable white typography */}
      <rect width="800" height="420" fill={`url(#scrim-${listing.id})`} />
    </svg>
  );
};
