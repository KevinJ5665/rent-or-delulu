export interface ListingTag {
  label: string;
  glossaryKey: string | null;
}

export interface ListingSpecs {
  type: string;
  typeGlossaryKey: string | null;
  areaSqFt: number;
  beds: number;
  baths: number;
  furnishing: string;
  floor: string;
  balcony: boolean;
  facade: string;
}

export interface LocalityInfo {
  urbanTier: string;
  metroPop: string;
  density: string;
  urbanIndex: number;
  globalTwin: string;
  transitVibe: string;
  medianLocalSalary: string;
}

export interface Listing {
  id: string;
  country: string;
  countryCode: string;
  region: string;
  city: string;
  neighborhood: string;
  currency: string;
  actualRent: number;
  sliderMin: number;
  sliderMax: number;
  sliderStep: number;
  isBoss: boolean;
  specs: ListingSpecs;
  tags: ListingTag[];
  locality: LocalityInfo;
  realityCheck: string;
  images: string[];
}

export interface GlossaryEntry {
  term: string;
  region: string;
  meaning: string;
  equivalents: string;
}

export interface CurrencyInfo {
  symbol: string;
  name: string;
  ratePerUsd: number;
  locale: string;
}

export interface PackMeta {
  key: string;
  label: string;
  file: string;
  count: number;
}

export interface CountryMeta {
  country: string;
  countryCode: string;
  region: string;
  pack: string;
  count: number;
}

export interface Manifest {
  version: string;
  launchDate: string;
  totalListings: number;
  totalCountries: number;
  packs: PackMeta[];
  countries: CountryMeta[];
}

export type ReferenceCurrency = 'INR' | 'USD' | 'GBP' | 'EUR';
export type GameMode = 'daily' | 'endless';
export type ActiveView = 'game' | 'terms' | 'privacy';

export interface ScoreEvaluation {
  points: number;
  shortCode: 'EXACT' | 'CLOSE' | 'OFF' | 'FAR';
  verdict: string;
  subtag: string | null;
  tier: 'spot-on' | 'close' | 'mild' | 'delulu';
  pctError: number;
  signedPct: number;
}

export interface RoundResult {
  listingId: string;
  country: string;
  countryCode: string;
  city: string;
  neighborhood: string;
  currency: string;
  guess: number;
  actualRent: number;
  hintsOpened: number;
  evalData: ScoreEvaluation;
}

export interface ListingCommunityStats {
  playCount: number;
  avgGuess: number;
  buckets: [number, number, number, number, number];
}

export interface DailyAggregateStats {
  totalPlayers: number;
  avgScore: number;
  noHintPlayers: number;
}

export interface SavedDailyProgress {
  dayKey: string;
  results: RoundResult[];
  completed: boolean;
  synced: boolean;
}
