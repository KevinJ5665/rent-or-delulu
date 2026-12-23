interface Env {
  DB?: D1Database;
}

interface ListingStatRow {
  listing_id: string;
  play_count: number;
  guess_sum: number;
  b0: number;
  b1: number;
  b2: number;
  b3: number;
  b4: number;
}

interface DailyAggRow {
  day_key: string;
  total_players: number;
  score_sum: number;
  no_hint_players: number;
}

function jsonResponse(data: unknown, status = 200, cacheSeconds = 0): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };
  if (cacheSeconds > 0) {
    headers['Cache-Control'] = `public, max-age=${cacheSeconds}, s-maxage=${cacheSeconds}`;
  }
  return new Response(JSON.stringify(data), { status, headers });
}

function errorBucket(pctError: number): number {
  if (pctError <= 5) return 0;
  if (pctError <= 15) return 1;
  if (pctError <= 30) return 2;
  if (pctError <= 50) return 3;
  return 4;
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;

  if (request.method === 'OPTIONS') {
    return jsonResponse({ ok: true }, 204);
  }

  const routeParam = params.route;
  const route = Array.isArray(routeParam) ? routeParam.join('/') : (routeParam || '');

  // Health check
  if (route === 'health' && request.method === 'GET') {
    return jsonResponse({ ok: true, dbConnected: Boolean(env.DB) });
  }

  // Graceful fallback if D1 binding hasn't been added yet
  if (!env.DB) {
    if (route === 'stats') {
      return jsonResponse({ stats: {}, daily: null, mode: 'local-fallback' }, 200, 30);
    }
    if (route === 'daily-submit' || route === 'endless-submit') {
      return jsonResponse({ ok: true, mode: 'local-fallback' }, 200);
    }
    if (route === 'submit') {
      return jsonResponse({ ok: true, stored: false, message: 'Submission received (connect D1 database to persist).' }, 200);
    }
    return jsonResponse({ error: 'Not found' }, 404);
  }

  try {
    // GET /api/stats?ids=id1,id2,...&day=YYYY-MM-DD
    if (route === 'stats' && request.method === 'GET') {
      const url = new URL(request.url);
      const idsRaw = (url.searchParams.get('ids') || '').trim();
      const dayKey = (url.searchParams.get('day') || '').trim();
      const ids = idsRaw
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && s.length <= 64)
        .slice(0, 20);

      const statsMap: Record<string, {
        playCount: number;
        avgGuess: number;
        buckets: [number, number, number, number, number];
      }> = {};

      if (ids.length > 0) {
        const placeholders = ids.map(() => '?').join(',');
        const stmt = env.DB.prepare(
          `SELECT listing_id, play_count, guess_sum, b0, b1, b2, b3, b4 FROM listing_stats WHERE listing_id IN (${placeholders})`
        ).bind(...ids);
        const result = await stmt.all<ListingStatRow>();
        for (const row of result.results || []) {
          statsMap[row.listing_id] = {
            playCount: row.play_count,
            avgGuess: row.play_count > 0 ? row.guess_sum / row.play_count : 0,
            buckets: [row.b0, row.b1, row.b2, row.b3, row.b4]
          };
        }
      }

      let daily: { totalPlayers: number; avgScore: number; noHintPlayers: number } | null = null;
      if (dayKey && /^\d{4}-\d{2}-\d{2}$/.test(dayKey)) {
        const dRow = await env.DB.prepare(
          'SELECT day_key, total_players, score_sum, no_hint_players FROM daily_aggregates WHERE day_key = ?'
        ).bind(dayKey).first<DailyAggRow>();
        if (dRow && dRow.total_players > 0) {
          daily = {
            totalPlayers: dRow.total_players,
            avgScore: Math.round(dRow.score_sum / dRow.total_players),
            noHintPlayers: dRow.no_hint_players
          };
        }
      }

      return jsonResponse({ stats: statsMap, daily, mode: 'd1-live' }, 200, 15);
    }

    // POST /api/daily-submit — Single batched write for all 5 daily rounds
    if (route === 'daily-submit' && request.method === 'POST') {
      const body = await request.json<{
        dayKey: string;
        totalScore: number;
        noHints: boolean;
        rounds: Array<{ listingId: string; guess: number; pctError: number }>;
      }>();

      if (!body || !/^\d{4}-\d{2}-\d{2}$/.test(body.dayKey || '') || !Array.isArray(body.rounds)) {
        return jsonResponse({ error: 'Invalid payload' }, 400);
      }

      const statements: D1PreparedStatement[] = [];
      for (const r of body.rounds.slice(0, 5)) {
        if (!r.listingId || typeof r.guess !== 'number' || !Number.isFinite(r.guess) || r.guess <= 0) continue;
        const b = errorBucket(Math.abs(r.pctError || 0));
        statements.push(
          env.DB.prepare(
            `INSERT INTO listing_stats (listing_id, play_count, guess_sum, b0, b1, b2, b3, b4, updated_at)
             VALUES (?, 1, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
             ON CONFLICT(listing_id) DO UPDATE SET
               play_count = play_count + 1,
               guess_sum = guess_sum + excluded.guess_sum,
               b0 = b0 + excluded.b0,
               b1 = b1 + excluded.b1,
               b2 = b2 + excluded.b2,
               b3 = b3 + excluded.b3,
               b4 = b4 + excluded.b4,
               updated_at = CURRENT_TIMESTAMP`
          ).bind(
            r.listingId.slice(0, 64),
            r.guess,
            b === 0 ? 1 : 0,
            b === 1 ? 1 : 0,
            b === 2 ? 1 : 0,
            b === 3 ? 1 : 0,
            b === 4 ? 1 : 0
          )
        );
      }

      const clampedScore = Math.max(0, Math.min(5000, Math.round(body.totalScore || 0)));
      statements.push(
        env.DB.prepare(
          `INSERT INTO daily_aggregates (day_key, total_players, score_sum, no_hint_players, updated_at)
           VALUES (?, 1, ?, ?, CURRENT_TIMESTAMP)
           ON CONFLICT(day_key) DO UPDATE SET
             total_players = total_players + 1,
             score_sum = score_sum + excluded.score_sum,
             no_hint_players = no_hint_players + excluded.no_hint_players,
             updated_at = CURRENT_TIMESTAMP`
        ).bind(body.dayKey, clampedScore, body.noHints ? 1 : 0)
      );

      if (statements.length > 0) {
        await env.DB.batch(statements);
      }

      return jsonResponse({ ok: true, mode: 'd1-live' });
    }

    // POST /api/endless-submit — Lightweight single-round update
    if (route === 'endless-submit' && request.method === 'POST') {
      const body = await request.json<{ listingId: string; guess: number; pctError: number }>();
      if (!body?.listingId || typeof body.guess !== 'number' || !Number.isFinite(body.guess) || body.guess <= 0) {
        return jsonResponse({ error: 'Invalid payload' }, 400);
      }
      const b = errorBucket(Math.abs(body.pctError || 0));
      await env.DB.prepare(
        `INSERT INTO listing_stats (listing_id, play_count, guess_sum, b0, b1, b2, b3, b4, updated_at)
         VALUES (?, 1, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(listing_id) DO UPDATE SET
           play_count = play_count + 1,
           guess_sum = guess_sum + excluded.guess_sum,
           b0 = b0 + excluded.b0,
           b1 = b1 + excluded.b1,
           b2 = b2 + excluded.b2,
           b3 = b3 + excluded.b3,
           b4 = b4 + excluded.b4,
           updated_at = CURRENT_TIMESTAMP`
      ).bind(
        body.listingId.slice(0, 64),
        body.guess,
        b === 0 ? 1 : 0,
        b === 1 ? 1 : 0,
        b === 2 ? 1 : 0,
        b === 3 ? 1 : 0,
        b === 4 ? 1 : 0
      ).run();

      return jsonResponse({ ok: true, mode: 'd1-live' });
    }

    // POST /api/submit — Community "Submit an Insane Rent"
    if (route === 'submit' && request.method === 'POST') {
      const body = await request.json<{
        country: string;
        city: string;
        neighborhood: string;
        currency: string;
        monthlyRent: number;
        specs: string;
        notes?: string;
      }>();

      if (
        !body?.country?.trim() ||
        !body?.city?.trim() ||
        !body?.neighborhood?.trim() ||
        !body?.currency?.trim() ||
        typeof body.monthlyRent !== 'number' ||
        body.monthlyRent <= 0
      ) {
        return jsonResponse({ error: 'Please complete all required fields.' }, 400);
      }

      await env.DB.prepare(
        `INSERT INTO submissions (country, city, neighborhood, currency, monthly_rent, specs, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        body.country.trim().slice(0, 80),
        body.city.trim().slice(0, 80),
        body.neighborhood.trim().slice(0, 120),
        body.currency.trim().toUpperCase().slice(0, 8),
        body.monthlyRent,
        (body.specs || '').trim().slice(0, 240),
        (body.notes || '').trim().slice(0, 600)
      ).run();

      return jsonResponse({ ok: true, stored: true, message: 'Submitted! Our editors will review it for upcoming dailies.' });
    }

    return jsonResponse({ error: 'Endpoint not found' }, 404);
  } catch (err) {
    return jsonResponse({ error: 'Server error', detail: err instanceof Error ? err.message : 'Unknown' }, 500);
  }
};
