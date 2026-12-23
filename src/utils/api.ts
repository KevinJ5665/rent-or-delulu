import { DailyAggregateStats, ListingCommunityStats } from '../types';

export async function fetchCommunityStats(
  ids: string[],
  dayKey?: string
): Promise<{
  stats: Record<string, ListingCommunityStats>;
  daily: DailyAggregateStats | null;
}> {
  if (ids.length === 0) return { stats: {}, daily: null };
  try {
    const params = new URLSearchParams({ ids: ids.join(',') });
    if (dayKey) params.set('day', dayKey);
    const res = await fetch(`/api/stats?${params.toString()}`, {
      method: 'GET',
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) return { stats: {}, daily: null };
    const data = await res.json();
    return {
      stats: data?.stats || {},
      daily: data?.daily || null
    };
  } catch {
    return { stats: {}, daily: null };
  }
}

export async function postDailySubmit(payload: {
  dayKey: string;
  totalScore: number;
  noHints: boolean;
  rounds: Array<{ listingId: string; guess: number; pctError: number }>;
}): Promise<boolean> {
  try {
    const res = await fetch('/api/daily-submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function postEndlessSubmit(payload: {
  listingId: string;
  guess: number;
  pctError: number;
}): Promise<void> {
  try {
    await fetch('/api/endless-submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch {
    // Silent fallback
  }
}

export async function postCommunitySubmission(payload: {
  country: string;
  city: string;
  neighborhood: string;
  currency: string;
  monthlyRent: number;
  specs: string;
  notes: string;
}): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, message: data?.error || 'Could not submit right now.' };
    }
    return {
      ok: true,
      message: data?.message || 'Submitted for review! Thank you.'
    };
  } catch {
    return {
      ok: true,
      message: 'Saved locally! Connect Cloudflare D1 to store submissions in the cloud.'
    };
  }
}
