-- Rent or Delulu — Cloudflare D1 Schema (Pre-aggregated O(1) design)

CREATE TABLE IF NOT EXISTS listing_stats (
  listing_id TEXT PRIMARY KEY,
  play_count INTEGER NOT NULL DEFAULT 0,
  guess_sum REAL NOT NULL DEFAULT 0,
  b0 INTEGER NOT NULL DEFAULT 0, -- <= 5% error (Spot On)
  b1 INTEGER NOT NULL DEFAULT 0, -- 6-15% error
  b2 INTEGER NOT NULL DEFAULT 0, -- 16-30% error
  b3 INTEGER NOT NULL DEFAULT 0, -- 31-50% error
  b4 INTEGER NOT NULL DEFAULT 0, -- > 50% error
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS daily_aggregates (
  day_key TEXT PRIMARY KEY,
  total_players INTEGER NOT NULL DEFAULT 0,
  score_sum INTEGER NOT NULL DEFAULT 0,
  no_hint_players INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  country TEXT NOT NULL,
  city TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  currency TEXT NOT NULL,
  monthly_rent REAL NOT NULL,
  specs TEXT NOT NULL,
  notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
