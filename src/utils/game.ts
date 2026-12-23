import {
  CurrencyInfo,
  Listing,
  ListingCommunityStats,
  ReferenceCurrency,
  RoundResult,
  ScoreEvaluation
} from '../types';

export function getTodayUtcKey(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyNumber(dayKey: string, launchDate = '2026-12-23'): number {
  const start = Date.parse(`${launchDate}T00:00:00Z`);
  const cur = Date.parse(`${dayKey}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(cur)) return 1;
  const diffDays = Math.floor((cur - start) / 86400000);
  return Math.max(1, diffDays + 1);
}

export function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickDailyListings(allListings: Listing[], dayKey: string): Listing[] {
  const rng = mulberry32(hashString(`rent-or-delulu-v1-${dayKey}`));

  const pickFrom = (pool: Listing[], usedIds: Set<string>): Listing | null => {
    const candidates = pool.filter((l) => !usedIds.has(l.id));
    if (candidates.length === 0) return null;
    const idx = Math.floor(rng() * candidates.length);
    const chosen = candidates[idx];
    usedIds.add(chosen.id);
    return chosen;
  };

  const used = new Set<string>();
  const southAsia = allListings.filter((l) => l.region === 'South Asia');
  const europeUk = allListings.filter((l) => l.region === 'Europe & UK');
  const americas = allListings.filter((l) => l.region === 'Americas');
  const asiaMid = allListings.filter((l) => l.region === 'Asia & Middle East');
  const globalRest = allListings.filter(
    (l) => l.region === 'Africa' || l.region === 'Oceania & Eurasia'
  );
  const bosses = allListings.filter((l) => l.isBoss);

  const selected: Listing[] = [];
  const slots = [southAsia, europeUk, americas, asiaMid, globalRest];

  for (const pool of slots.slice(0, 4)) {
    const item = pickFrom(pool.filter((l) => !l.isBoss), used) || pickFrom(pool, used);
    if (item) selected.push(item);
  }

  const bossPool = rng() > 0.35 ? bosses : globalRest;
  const round5 =
    pickFrom(bossPool, used) ||
    pickFrom(globalRest, used) ||
    pickFrom(allListings, used);
  if (round5) selected.push(round5);

  while (selected.length < 5 && selected.length < allListings.length) {
    const fallback = pickFrom(allListings, used);
    if (!fallback) break;
    selected.push(fallback);
  }

  return selected;
}

export function scoreGuess(guess: number, actual: number): ScoreEvaluation {
  const signedPct = ((guess - actual) / actual) * 100;
  const pctError = Math.abs(signedPct);

  if (pctError <= 5) {
    return {
      points: 1000,
      shortCode: 'EXACT',
      verdict: 'Spot on',
      subtag: 'Within 5%',
      tier: 'spot-on',
      pctError,
      signedPct
    };
  }
  if (pctError <= 15) {
    const t = (pctError - 5) / 10;
    const points = Math.round(950 - t * 200);
    return {
      points,
      shortCode: 'CLOSE',
      verdict: 'Very close',
      subtag: signedPct < 0 ? 'Slightly under' : 'Slightly over',
      tier: 'close',
      pctError,
      signedPct
    };
  }
  if (pctError <= 30) {
    const t = (pctError - 15) / 15;
    const points = Math.round(700 - t * 300);
    return {
      points,
      shortCode: 'OFF',
      verdict: 'Off target',
      subtag: signedPct < 0 ? 'Estimated low' : 'Estimated high',
      tier: 'mild',
      pctError,
      signedPct
    };
  }

  const t = Math.min(1, (pctError - 30) / 55);
  const points = Math.max(0, Math.round(350 * (1 - t)));
  return {
    points,
    shortCode: 'FAR',
    verdict: 'Full delulu',
    subtag: signedPct < 0 ? 'Outdated prices' : 'Landlord pricing',
    tier: 'delulu',
    pctError,
    signedPct
  };
}

export function getOverallRank(totalScore: number): string {
  if (totalScore >= 4450) return 'Sharp market instinct';
  if (totalScore >= 3750) return 'Street-smart renter';
  if (totalScore >= 2950) return 'Grounded estimate';
  if (totalScore >= 2000) return 'Mildly delulu';
  return 'Full delulu';
}

export function convertCurrency(
  amount: number,
  fromCode: string,
  toCode: string,
  currencies: Record<string, CurrencyInfo>
): number {
  const from = currencies[fromCode];
  const to = currencies[toCode];
  if (!from || !to) return amount;
  if (fromCode === toCode) return amount;
  const usd = amount / from.ratePerUsd;
  return usd * to.ratePerUsd;
}

export function formatMoney(
  amount: number,
  currencyCode: string,
  currencies: Record<string, CurrencyInfo>,
  compact = false
): string {
  const info = currencies[currencyCode];
  const sym = info ? info.symbol : `${currencyCode} `;
  const rounded = Math.round(amount);

  if (compact) {
    if (currencyCode === 'INR' && rounded >= 100000) {
      return `₹${(rounded / 100000).toFixed(2).replace(/\.00$/, '')}L`;
    }
    if (rounded >= 1000000) {
      return `${sym}${(rounded / 1000000).toFixed(2).replace(/\.00$/, '')}M`;
    }
    if (rounded >= 10000) {
      return `${sym}${(rounded / 1000).toFixed(1).replace(/\.0$/, '')}k`;
    }
  }

  const locale = currencyCode === 'INR' ? 'en-IN' : 'en-US';
  return `${sym}${rounded.toLocaleString(locale)}`;
}

export function detectDefaultReferenceCurrency(): ReferenceCurrency {
  try {
    const saved = localStorage.getItem('rod_ref_currency');
    if (saved === 'INR' || saved === 'USD' || saved === 'GBP' || saved === 'EUR') {
      return saved;
    }
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const lang = navigator.language || '';
    if (tz.includes('Kolkata') || tz.includes('Calcutta') || lang.endsWith('-IN')) return 'INR';
    if (tz.includes('London') || lang.endsWith('-GB')) return 'GBP';
    if (tz.startsWith('Europe/')) return 'EUR';
  } catch {
    // ignore
  }
  return 'USD';
}

export function describeApartmentSize(areaSqFt: number): {
  headline: string;
  comparison: string;
  barPct: number;
} {
  const parkingSpots = Math.max(1, Number((areaSqFt / 160).toFixed(1)));
  const hotelRooms = Number((areaSqFt / 320).toFixed(1));
  const barPct = Math.max(10, Math.min(100, Math.round((areaSqFt / 2000) * 100)));

  if (areaSqFt < 300) {
    return {
      headline: 'Micro space',
      comparison: `About ${parkingSpots} car parking spaces`,
      barPct
    };
  }
  if (areaSqFt < 550) {
    return {
      headline: 'Compact flat',
      comparison: `About ${hotelRooms} standard hotel room${hotelRooms === 1 ? '' : 's'}`,
      barPct
    };
  }
  if (areaSqFt < 900) {
    return {
      headline: 'Standard city flat',
      comparison: `About ${hotelRooms} hotel rooms (${parkingSpots} parking spaces)`,
      barPct
    };
  }
  if (areaSqFt < 1400) {
    return {
      headline: 'Spacious home',
      comparison: `Nearly half a tennis court (${hotelRooms} hotel rooms)`,
      barPct
    };
  }
  return {
    headline: 'Large residence',
    comparison: `Roughly ${Math.round((areaSqFt / 2800) * 100)}% of a singles tennis court`,
    barPct
  };
}

export function getGlobalRentComparisons(
  current: Listing,
  allListings: Listing[],
  currencies: Record<string, CurrencyInfo>
): Array<{
  city: string;
  countryCode: string;
  ratioText: string;
}> {
  if (allListings.length < 3) return [];
  const currentUsd = convertCurrency(current.actualRent, current.currency, 'USD', currencies);
  if (!currentUsd || currentUsd <= 0) return [];

  const others = allListings
    .filter((l) => l.country !== current.country && l.id !== current.id)
    .map((l) => ({
      listing: l,
      usd: convertCurrency(l.actualRent, l.currency, 'USD', currencies)
    }))
    .filter((x) => x.usd > 0);

  const preferredCities = new Set([
    'Mumbai', 'Bengaluru', 'New York City', 'London', 'Tokyo', 'Dubai',
    'Bangkok', 'Sydney', 'Paris', 'Singapore', 'São Paulo', 'Cape Town'
  ]);

  const cheaper = others
    .filter((x) => x.usd < currentUsd * 0.72)
    .sort((a, b) => (preferredCities.has(b.listing.city) ? 1 : 0) - (preferredCities.has(a.listing.city) ? 1 : 0));

  const pricier = others
    .filter((x) => x.usd > currentUsd * 1.35)
    .sort((a, b) => (preferredCities.has(b.listing.city) ? 1 : 0) - (preferredCities.has(a.listing.city) ? 1 : 0));

  const rng = mulberry32(hashString(`cmp-${current.id}`));
  const picks: Array<{ listing: Listing; usd: number }> = [];

  if (cheaper.length > 0) {
    picks.push(cheaper[Math.floor(rng() * Math.min(5, cheaper.length))]);
  }
  if (pricier.length > 0) {
    picks.push(pricier[Math.floor(rng() * Math.min(5, pricier.length))]);
  }
  while (picks.length < 2 && others.length > picks.length) {
    const candidate = others[Math.floor(rng() * others.length)];
    if (!picks.some((p) => p.listing.id === candidate.listing.id)) {
      picks.push(candidate);
    }
  }

  return picks.map(({ listing, usd }) => {
    const ratio = currentUsd / usd;
    let ratioText = '';
    if (ratio >= 1.35) {
      ratioText = `Covers ${ratio.toFixed(1)}x the monthly rent of a flat in ${listing.city}`;
    } else if (ratio <= 0.75) {
      ratioText = `Only ${Math.round(ratio * 100)}% of the monthly rent in ${listing.city}`;
    } else {
      ratioText = `Similar monthly rent to ${listing.city}`;
    }
    return {
      city: listing.city,
      countryCode: listing.countryCode,
      ratioText
    };
  });
}

// Strict honesty: ONLY compute community metrics from REAL D1 records. Never invent fake players.
export function computeRealCommunityStats(
  pctError: number,
  liveStats?: ListingCommunityStats
): { beatPct: number; avgGuess: number; playCount: number } | null {
  if (!liveStats || liveStats.playCount < 1) return null;

  const buckets = liveStats.buckets;
  const total = buckets.reduce((a, b) => a + b, 0);
  if (total < 1) return null;

  let worseCount = 0;
  if (pctError <= 5) {
    worseCount = buckets[1] + buckets[2] + buckets[3] + buckets[4] + buckets[0] * 0.5;
  } else if (pctError <= 15) {
    worseCount = buckets[2] + buckets[3] + buckets[4] + buckets[1] * 0.5;
  } else if (pctError <= 30) {
    worseCount = buckets[3] + buckets[4] + buckets[2] * 0.5;
  } else if (pctError <= 50) {
    worseCount = buckets[4] + buckets[3] * 0.5;
  } else {
    worseCount = 0;
  }

  const beatPct = Math.max(1, Math.min(99, Math.round((worseCount / total) * 100)));
  return {
    beatPct,
    avgGuess: Math.round(liveStats.avgGuess),
    playCount: liveStats.playCount
  };
}

export function buildShareText(
  dayNumber: number,
  results: RoundResult[],
  totalScore: number,
  noHints: boolean
): string {
  const rank = getOverallRank(totalScore);
  const lines = results.map(
    (r, idx) => `${idx + 1}. ${r.city} (${r.countryCode}): ${r.evalData.verdict} (${r.evalData.points})`
  );
  const bonus = noHints ? ', No clues used' : '';
  const url = typeof window !== 'undefined' ? window.location.origin : 'https://rent-or-delulu.pages.dev';

  return [
    `Rent or Delulu #${String(dayNumber).padStart(3, '0')}`,
    `Score: ${totalScore.toLocaleString()} / 5,000 (${rank}${bonus})`,
    ...lines,
    `Play today: ${url}`
  ].join('\n');
}
