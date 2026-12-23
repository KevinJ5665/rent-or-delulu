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

// Deterministic hash + PRNG (Mulberry32) so every player worldwide gets identical dailies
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

  // Pick 4 regionally distinct standard rounds + 1 boss/wildcard
  for (const pool of slots.slice(0, 4)) {
    const item = pickFrom(pool.filter((l) => !l.isBoss), used) || pickFrom(pool, used);
    if (item) selected.push(item);
  }

  // Round 5: alternate between Africa/Oceania-Eurasia and a Boss outlier from anywhere
  const bossPool = rng() > 0.35 ? bosses : globalRest;
  const round5 =
    pickFrom(bossPool, used) ||
    pickFrom(globalRest, used) ||
    pickFrom(allListings, used);
  if (round5) selected.push(round5);

  // Ensure exact 5 rounds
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
      tile: '🟩',
      verdict: 'Certified Broker',
      subtag: 'Spot On',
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
      tile: '🟨',
      verdict: 'Street Smart',
      subtag: signedPct < 0 ? 'Slightly Under' : 'Slightly Over',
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
      tile: '🟧',
      verdict: 'Mildly Delulu',
      subtag: signedPct < 0 ? 'Optimistic Renter' : 'Priced Like a Broker',
      tier: 'mild',
      pctError,
      signedPct
    };
  }

  const t = Math.min(1, (pctError - 30) / 55);
  const points = Math.max(0, Math.round(350 * (1 - t)));
  return {
    points,
    tile: '🟥',
    verdict: 'Full Delulu',
    subtag: signedPct < 0 ? 'Living in 2016' : 'Landlord Energy',
    tier: 'delulu',
    pctError,
    signedPct
  };
}

export function getOverallRank(totalScore: number): string {
  if (totalScore >= 4450) return 'Global Real Estate Mogul';
  if (totalScore >= 3750) return 'Bandra-to-Brooklyn Broker';
  if (totalScore >= 2950) return 'Street-Smart Renter';
  if (totalScore >= 2000) return 'Mildly Delulu';
  return 'Certified Full Delulu';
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

export function countryCodeToFlag(cc: string): string {
  if (!cc || cc.length !== 2) return '🌍';
  const base = 127397;
  return String.fromCodePoint(
    cc.toUpperCase().charCodeAt(0) + base,
    cc.toUpperCase().charCodeAt(1) + base
  );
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

// Compute live percentile from D1 histogram, blended cleanly with seeded baseline when playCount is small
export function computeCommunityBenchmark(
  listing: Listing,
  pctError: number,
  liveStats?: ListingCommunityStats
): { beatPct: number; avgGuess: number; sampleSize: number; isLive: boolean } {
  const seed = hashString(`baseline-${listing.id}`);
  const rng = mulberry32(seed);

  // Realistic synthetic baseline distribution (skewed slightly low as most players underestimate rent)
  const baseCount = 24 + Math.floor(rng() * 35);
  const bias = 0.87 + rng() * 0.22; // 0.87 to 1.09
  const baseAvg = Math.round((listing.actualRent * bias) / listing.sliderStep) * listing.sliderStep;
  const baseBuckets: [number, number, number, number, number] = [
    Math.round(baseCount * 0.14), // <= 5%
    Math.round(baseCount * 0.24), // 6-15%
    Math.round(baseCount * 0.28), // 16-30%
    Math.round(baseCount * 0.19), // 31-50%
    Math.max(1, baseCount - Math.round(baseCount * 0.85)) // > 50%
  ];

  const liveCount = liveStats?.playCount || 0;
  const usePureLive = liveCount >= 12;

  const buckets: [number, number, number, number, number] = usePureLive && liveStats
    ? liveStats.buckets
    : [
        baseBuckets[0] + (liveStats?.buckets[0] || 0),
        baseBuckets[1] + (liveStats?.buckets[1] || 0),
        baseBuckets[2] + (liveStats?.buckets[2] || 0),
        baseBuckets[3] + (liveStats?.buckets[3] || 0),
        baseBuckets[4] + (liveStats?.buckets[4] || 0)
      ];

  const total = buckets.reduce((a, b) => a + b, 0) || 1;
  const avgGuess = usePureLive && liveStats
    ? Math.round(liveStats.avgGuess)
    : Math.round((baseAvg * baseCount + (liveStats ? liveStats.avgGuess * liveCount : 0)) / (baseCount + liveCount));

  // Determine user's bucket & smooth intra-bucket percentile
  let worseCount = 0;
  if (pctError <= 5) {
    worseCount = buckets[1] + buckets[2] + buckets[3] + buckets[4] + buckets[0] * (1 - pctError / 5) * 0.85;
  } else if (pctError <= 15) {
    worseCount = buckets[2] + buckets[3] + buckets[4] + buckets[1] * (1 - (pctError - 5) / 10);
  } else if (pctError <= 30) {
    worseCount = buckets[3] + buckets[4] + buckets[2] * (1 - (pctError - 15) / 15);
  } else if (pctError <= 50) {
    worseCount = buckets[4] + buckets[3] * (1 - (pctError - 30) / 20);
  } else {
    worseCount = buckets[4] * Math.max(0.05, 1 - Math.min(1, (pctError - 50) / 60));
  }

  const beatPct = Math.max(4, Math.min(99, Math.round((worseCount / total) * 100)));
  return {
    beatPct,
    avgGuess,
    sampleSize: usePureLive ? liveCount : baseCount + liveCount,
    isLive: liveCount > 0
  };
}

export function buildShareText(
  dayNumber: number,
  results: RoundResult[],
  totalScore: number,
  noHints: boolean
): string {
  const rank = getOverallRank(totalScore);
  const grid = results
    .map((r) => `${countryCodeToFlag(r.countryCode)}${r.evalData.tile}`)
    .join('  ');
  const puristLine = noHints ? ' · ✦ No-Hint Purist' : '';
  const url = typeof window !== 'undefined' ? window.location.origin : 'https://rent-or-delulu.pages.dev';

  return [
    `Rent or Delulu #${String(dayNumber).padStart(3, '0')} 🏠`,
    `Score: ${totalScore.toLocaleString()} / 5,000 · ${rank}${puristLine}`,
    grid,
    `Can you beat my guess? ${url}`
  ].join('\n');
}
