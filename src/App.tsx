import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Sun,
  Moon,
  HelpCircle,
  Flame,
  Calendar,
  Infinity as InfinityIcon,
  PlusCircle,
  Trophy,
  Globe2
} from 'lucide-react';
import {
  CurrencyInfo,
  DailyAggregateStats,
  GameMode,
  GlossaryEntry,
  Listing,
  ListingCommunityStats,
  Manifest,
  ReferenceCurrency,
  RoundResult,
  SavedDailyProgress
} from './types';
import {
  detectDefaultReferenceCurrency,
  getDailyNumber,
  getTodayUtcKey,
  pickDailyListings,
  scoreGuess
} from './utils/game';
import {
  fetchCommunityStats,
  postDailySubmit,
  postEndlessSubmit
} from './utils/api';
import { PropertyCard } from './components/PropertyCard';
import { GuessControls } from './components/GuessControls';
import { RoundReveal } from './components/RoundReveal';
import { SummaryModal } from './components/SummaryModal';
import { EndlessFilterBar } from './components/EndlessFilterBar';
import { SubmitModal } from './components/SubmitModal';
import { HowToPlayModal } from './components/HowToPlayModal';

const STORAGE_DAILY = 'rod_daily_progress_v1';
const STORAGE_STREAK = 'rod_streak_v1';

function readStreak(): { count: number; lastDay: string } {
  try {
    const raw = localStorage.getItem(STORAGE_STREAK);
    if (!raw) return { count: 0, lastDay: '' };
    const parsed = JSON.parse(raw);
    return { count: Number(parsed.count) || 0, lastDay: String(parsed.lastDay || '') };
  } catch {
    return { count: 0, lastDay: '' };
  }
}

function updateStreakOnComplete(dayKey: string): number {
  const cur = readStreak();
  if (cur.lastDay === dayKey) return cur.count;

  const prevDate = cur.lastDay ? Date.parse(`${cur.lastDay}T00:00:00Z`) : 0;
  const todayDate = Date.parse(`${dayKey}T00:00:00Z`);
  const diffDays = prevDate ? Math.round((todayDate - prevDate) / 86400000) : 99;
  const nextCount = diffDays === 1 ? cur.count + 1 : 1;

  try {
    localStorage.setItem(STORAGE_STREAK, JSON.stringify({ count: nextCount, lastDay: dayKey }));
  } catch {
    // ignore
  }
  return nextCount;
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );
  const [refCurrency, setRefCurrency] = useState<ReferenceCurrency>(() =>
    detectDefaultReferenceCurrency()
  );

  // Core data loaded from static edge CDN
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [currencies, setCurrencies] = useState<Record<string, CurrencyInfo>>({});
  const [glossary, setGlossary] = useState<Record<string, GlossaryEntry>>({});
  const [allListings, setAllListings] = useState<Listing[]>([]);

  // Mode & Modals
  const [mode, setMode] = useState<GameMode>('daily');
  const [showSummary, setShowSummary] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Daily State
  const dayKey = useMemo(() => getTodayUtcKey(), []);
  const dayNumber = useMemo(
    () => getDailyNumber(dayKey, manifest?.launchDate || '2026-12-23'),
    [dayKey, manifest]
  );
  const [dailyResults, setDailyResults] = useState<RoundResult[]>([]);
  const [dailyCompleted, setDailyCompleted] = useState(false);
  const [dailyIndex, setDailyIndex] = useState(0);
  const [streak, setStreak] = useState<number>(() => readStreak().count);

  // Endless State
  const [endlessRegion, setEndlessRegion] = useState<string>('ALL');
  const [endlessCountry, setEndlessCountry] = useState<string>('ALL');
  const [endlessSeen, setEndlessSeen] = useState<Set<string>>(() => new Set());
  const [endlessCurrent, setEndlessCurrent] = useState<Listing | null>(null);
  const [endlessReveal, setEndlessReveal] = useState<RoundResult | null>(null);
  const [endlessScores, setEndlessScores] = useState<number[]>([]);

  // Active Round Input State
  const [guessValue, setGuessValue] = useState<number>(0);
  const [hintsOpenedThisRound, setHintsOpenedThisRound] = useState<number>(0);
  const [dailyReveal, setDailyReveal] = useState<RoundResult | null>(null);

  // Community Stats from Cloudflare D1
  const [communityStats, setCommunityStats] = useState<Record<string, ListingCommunityStats>>({});
  const [dailyAggStats, setDailyAggStats] = useState<DailyAggregateStats | null>(null);

  // Theme toggle
  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem('rod_theme', next ? 'dark' : 'light');
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleRefCurrencyChange = (c: ReferenceCurrency) => {
    setRefCurrency(c);
    try {
      localStorage.setItem('rod_ref_currency', c);
    } catch {
      // ignore
    }
  };

  // Initial Data Fetch (Edge CDN static JSON)
  useEffect(() => {
    let cancelled = false;
    async function boot() {
      try {
        const [mRes, cRes, gRes] = await Promise.all([
          fetch('/data/manifest.json'),
          fetch('/data/currencies.json'),
          fetch('/data/glossary.json')
        ]);
        if (!mRes.ok || !cRes.ok || !gRes.ok) {
          throw new Error('Could not load global housing packs.');
        }
        const [mData, cData, gData] = (await Promise.all([
          mRes.json(),
          cRes.json(),
          gRes.json()
        ])) as [Manifest, Record<string, CurrencyInfo>, Record<string, GlossaryEntry>];

        const packResponses = await Promise.all(mData.packs.map((p) => fetch(p.file)));
        const packArrays = (await Promise.all(packResponses.map((r) => r.json()))) as Listing[][];
        const merged = packArrays.flat();

        if (cancelled) return;
        setManifest(mData);
        setCurrencies(cData);
        setGlossary(gData);
        setAllListings(merged);

        // Restore today's saved daily progress if present
        try {
          const savedRaw = localStorage.getItem(STORAGE_DAILY);
          if (savedRaw) {
            const saved = JSON.parse(savedRaw) as SavedDailyProgress;
            if (saved.dayKey === dayKey && Array.isArray(saved.results)) {
              setDailyResults(saved.results);
              setDailyCompleted(Boolean(saved.completed));
              setDailyIndex(Math.min(4, saved.results.length));
              if (saved.completed) {
                setShowSummary(true);
              }
            }
          }
        } catch {
          // ignore
        }

        setLoading(false);
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Failed to load data.');
          setLoading(false);
        }
      }
    }
    boot();
    return () => {
      cancelled = true;
    };
  }, [dayKey]);

  const dailyListings = useMemo(
    () => (allListings.length > 0 ? pickDailyListings(allListings, dayKey) : []),
    [allListings, dayKey]
  );

  // Fetch live D1 stats for today's 5 daily properties once loaded
  useEffect(() => {
    if (dailyListings.length === 0) return;
    const ids = dailyListings.map((l) => l.id);
    fetchCommunityStats(ids, dayKey).then(({ stats, daily }) => {
      setCommunityStats((prev) => ({ ...prev, ...stats }));
      if (daily) setDailyAggStats(daily);
    });
  }, [dailyListings, dayKey]);

  // Filtered pool for Endless Mode
  const endlessPool = useMemo(() => {
    if (endlessCountry !== 'ALL') {
      return allListings.filter((l) => l.country === endlessCountry);
    }
    if (endlessRegion !== 'ALL') {
      return allListings.filter((l) => l.region === endlessRegion);
    }
    return allListings;
  }, [allListings, endlessRegion, endlessCountry]);

  const pickNextEndless = useCallback(
    (pool: Listing[], seen: Set<string>, excludeId?: string): Listing | null => {
      if (pool.length === 0) return null;
      let unseen = pool.filter((l) => !seen.has(l.id) && l.id !== excludeId);
      if (unseen.length === 0) {
        unseen = pool.filter((l) => l.id !== excludeId);
      }
      if (unseen.length === 0) unseen = pool;
      return unseen[Math.floor(Math.random() * unseen.length)];
    },
    []
  );

  // When switching to Endless or changing filters, pick a fresh listing
  useEffect(() => {
    if (mode !== 'endless' || endlessPool.length === 0) return;
    if (endlessCurrent && endlessPool.some((l) => l.id === endlessCurrent.id)) return;
    const picked = pickNextEndless(endlessPool, endlessSeen);
    setEndlessCurrent(picked);
    setEndlessReveal(null);
    setHintsOpenedThisRound(0);
    if (picked) {
      fetchCommunityStats([picked.id]).then(({ stats }) => {
        setCommunityStats((prev) => ({ ...prev, ...stats }));
      });
    }
  }, [mode, endlessPool, endlessCurrent, endlessSeen, pickNextEndless]);

  const activeListing: Listing | null =
    mode === 'daily'
      ? dailyListings[Math.min(dailyIndex, Math.max(0, dailyListings.length - 1))] || null
      : endlessCurrent;

  // Reset slider midpoint whenever active listing changes
  useEffect(() => {
    if (!activeListing) return;
    const rawMid = (activeListing.sliderMin + activeListing.sliderMax) * 0.42;
    const snapped = Math.round(rawMid / activeListing.sliderStep) * activeListing.sliderStep;
    setGuessValue(
      Math.max(activeListing.sliderMin, Math.min(activeListing.sliderMax, snapped))
    );
    setHintsOpenedThisRound(0);
  }, [activeListing?.id]);

  // Submit active round guess
  const handleSubmitGuess = useCallback(() => {
    if (!activeListing) return;
    if (mode === 'daily' && (dailyReveal || dailyCompleted)) return;
    if (mode === 'endless' && endlessReveal) return;

    const evalData = scoreGuess(guessValue, activeListing.actualRent);
    const result: RoundResult = {
      listingId: activeListing.id,
      country: activeListing.country,
      countryCode: activeListing.countryCode,
      city: activeListing.city,
      neighborhood: activeListing.neighborhood,
      currency: activeListing.currency,
      guess: guessValue,
      actualRent: activeListing.actualRent,
      hintsOpened: hintsOpenedThisRound,
      evalData
    };

    if (mode === 'daily') {
      const nextResults = [...dailyResults, result];
      const finished = nextResults.length >= dailyListings.length;
      setDailyResults(nextResults);
      setDailyReveal(result);

      if (finished) {
        setDailyCompleted(true);
        const newStreak = updateStreakOnComplete(dayKey);
        setStreak(newStreak);
        const totalScore = nextResults.reduce((s, r) => s + r.evalData.points, 0);
        const noHints = nextResults.every((r) => r.hintsOpened === 0);

        const payload: SavedDailyProgress = {
          dayKey,
          results: nextResults,
          completed: true,
          synced: false
        };
        try {
          localStorage.setItem(STORAGE_DAILY, JSON.stringify(payload));
        } catch {
          // ignore
        }

        // Single batched write to Cloudflare D1
        postDailySubmit({
          dayKey,
          totalScore,
          noHints,
          rounds: nextResults.map((r) => ({
            listingId: r.listingId,
            guess: r.guess,
            pctError: r.evalData.pctError
          }))
        }).then((ok) => {
          if (ok) {
            try {
              localStorage.setItem(
                STORAGE_DAILY,
                JSON.stringify({ ...payload, synced: true })
              );
            } catch {
              // ignore
            }
            fetchCommunityStats(
              dailyListings.map((l) => l.id),
              dayKey
            ).then(({ stats, daily }) => {
              setCommunityStats((prev) => ({ ...prev, ...stats }));
              if (daily) setDailyAggStats(daily);
            });
          }
        });
      } else {
        try {
          localStorage.setItem(
            STORAGE_DAILY,
            JSON.stringify({
              dayKey,
              results: nextResults,
              completed: false,
              synced: false
            } as SavedDailyProgress)
          );
        } catch {
          // ignore
        }
      }
    } else {
      // Endless Mode
      setEndlessReveal(result);
      setEndlessScores((prev) => [...prev, evalData.points]);
      setEndlessSeen((prev) => new Set(prev).add(activeListing.id));
      postEndlessSubmit({
        listingId: activeListing.id,
        guess: guessValue,
        pctError: evalData.pctError
      });
    }
  }, [
    activeListing,
    mode,
    dailyReveal,
    dailyCompleted,
    endlessReveal,
    guessValue,
    hintsOpenedThisRound,
    dailyResults,
    dailyListings,
    dayKey
  ]);

  const handleNext = useCallback(() => {
    if (mode === 'daily') {
      if (dailyCompleted) {
        setShowSummary(true);
      } else {
        setDailyReveal(null);
        setDailyIndex((i) => Math.min(dailyListings.length - 1, i + 1));
      }
    } else {
      const next = pickNextEndless(endlessPool, endlessSeen, endlessCurrent?.id);
      setEndlessReveal(null);
      setEndlessCurrent(next);
      if (next) {
        fetchCommunityStats([next.id]).then(({ stats }) => {
          setCommunityStats((prev) => ({ ...prev, ...stats }));
        });
      }
    }
  }, [mode, dailyCompleted, dailyListings.length, pickNextEndless, endlessPool, endlessSeen, endlessCurrent?.id]);

  const endlessAvg =
    endlessScores.length > 0
      ? Math.round(endlessScores.reduce((a, b) => a + b, 0) / endlessScores.length)
      : 0;

  const dailyScoreSoFar = dailyResults.reduce((s, r) => s + r.evalData.points, 0);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Editorial Masthead */}
      <header className="sticky top-0 z-30 border-b border-paper-border dark:border-studio-border bg-paper-bg/95 dark:bg-studio-bg/95 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          {/* Brand Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMode('daily')}
              className="text-left group"
            >
              <div className="flex items-baseline gap-2">
                <h1 className="font-serif text-2xl sm:text-3xl leading-none tracking-tight text-paper-ink dark:text-studio-ink">
                  Rent <span className="italic text-accent-day dark:text-accent-night">or</span> Delulu
                </h1>
                <span className="hidden md:inline text-[10px] font-mono uppercase tracking-widest text-paper-muted dark:text-studio-muted">
                  #{String(dayNumber).padStart(3, '0')}
                </span>
              </div>
            </button>
          </div>

          {/* Mode Switcher */}
          <nav className="inline-flex items-center rounded-xl p-1 bg-paper-subtle dark:bg-studio-subtle border border-paper-border dark:border-studio-border">
            <button
              type="button"
              onClick={() => setMode('daily')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'daily'
                  ? 'bg-paper-card dark:bg-studio-card text-paper-ink dark:text-studio-ink shadow-sm'
                  : 'text-paper-muted dark:text-studio-muted hover:text-paper-ink dark:hover:text-studio-ink'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Daily</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('endless');
                if (!endlessCurrent && endlessPool.length > 0) {
                  setEndlessCurrent(pickNextEndless(endlessPool, endlessSeen));
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'endless'
                  ? 'bg-paper-card dark:bg-studio-card text-paper-ink dark:text-studio-ink shadow-sm'
                  : 'text-paper-muted dark:text-studio-muted hover:text-paper-ink dark:hover:text-studio-ink'
              }`}
            >
              <InfinityIcon className="w-3.5 h-3.5" />
              <span>Endless</span>
            </button>
          </nav>

          {/* Utility Buttons */}
          <div className="flex items-center gap-1.5">
            {streak > 0 && (
              <div
                title={`${streak}-day streak`}
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-accent-day/15 dark:bg-accent-night/20 text-accent-day dark:text-accent-night font-mono text-xs font-semibold"
              >
                <Flame className="w-3.5 h-3.5" />
                {streak}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              title="Submit an insane rent"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-paper-border dark:border-studio-border bg-paper-card dark:bg-studio-card text-xs font-medium text-paper-ink dark:text-studio-ink hover:border-accent-day dark:hover:border-accent-night transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5 text-accent-day dark:text-accent-night" />
              <span>Submit Rent</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHelp(true)}
              aria-label="How to play"
              className="p-2 rounded-lg text-paper-muted dark:text-studio-muted hover:text-paper-ink dark:hover:text-studio-ink hover:bg-paper-subtle dark:hover:bg-studio-subtle transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Day / Night Mode"
              className="p-2 rounded-lg border border-paper-border dark:border-studio-border bg-paper-card dark:bg-studio-card text-paper-ink dark:text-studio-ink hover:border-accent-day dark:hover:border-accent-night transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 sm:py-7 space-y-4">
        {loading ? (
          <div className="rounded-2xl border border-paper-border dark:border-studio-border bg-paper-card dark:bg-studio-card p-10 text-center space-y-3">
            <div className="w-8 h-8 border-2 border-accent-day border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-mono text-paper-muted dark:text-studio-muted">
              Loading 130+ global property dossiers across 52 countries...
            </p>
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-red-400/40 bg-red-500/10 p-6 text-center text-sm text-red-700 dark:text-red-300">
            {loadError}
          </div>
        ) : (
          <>
            {/* Daily Mode Progress Ribbon */}
            {mode === 'daily' && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-1.5">
                  {dailyListings.map((l, idx) => {
                    const res = dailyResults[idx];
                    const isActive = idx === dailyIndex && !dailyCompleted;
                    return (
                      <div
                        key={l.id}
                        className={`h-7 px-2.5 rounded-lg text-xs font-mono flex items-center gap-1 border transition-colors ${
                          res
                            ? 'bg-paper-card dark:bg-studio-card border-paper-border dark:border-studio-border text-paper-ink dark:text-studio-ink'
                            : isActive
                            ? 'bg-paper-ink text-paper-bg dark:bg-studio-ink dark:text-studio-bg border-transparent font-semibold'
                            : 'bg-paper-subtle/60 dark:bg-studio-subtle/60 border-transparent text-paper-muted dark:text-studio-muted'
                        }`}
                      >
                        <span>{res ? res.evalData.tile : `0${idx + 1}`}</span>
                        {res && <span className="hidden sm:inline">{res.evalData.points}</span>}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="text-paper-muted dark:text-studio-muted">
                    Total:{' '}
                    <strong className="text-paper-ink dark:text-studio-ink tabular-nums">
                      {dailyScoreSoFar.toLocaleString()}
                    </strong>
                    /5,000
                  </span>
                  {dailyCompleted && (
                    <button
                      type="button"
                      onClick={() => setShowSummary(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent-day dark:bg-accent-night text-white font-sans font-semibold text-xs"
                    >
                      <Trophy className="w-3.5 h-3.5" /> View Receipt
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Endless Mode Country/Region Filter Bar */}
            {mode === 'endless' && manifest && (
              <EndlessFilterBar
                packs={manifest.packs}
                countries={manifest.countries}
                selectedRegion={endlessRegion}
                selectedCountry={endlessCountry}
                onSelectRegion={(r) => {
                  setEndlessRegion(r);
                  setEndlessCurrent(null);
                }}
                onSelectCountry={(c) => {
                  setEndlessCountry(c);
                  setEndlessCurrent(null);
                }}
                sessionCount={endlessScores.length}
                sessionAvg={endlessAvg}
                poolSize={endlessPool.length}
              />
            )}

            {/* Daily Completed Banner (when viewing daily after finishing) */}
            {mode === 'daily' && dailyCompleted && !dailyReveal ? (
              <div className="rounded-2xl border border-paper-border dark:border-studio-border bg-paper-card dark:bg-studio-card p-6 sm:p-8 text-center space-y-4 shadow-sm">
                <span className="inline-block text-[11px] font-mono uppercase tracking-widest text-accent-day dark:text-accent-night">
                  Daily Challenge #{String(dayNumber).padStart(3, '0')} Complete
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl text-paper-ink dark:text-studio-ink">
                  You scored {dailyScoreSoFar.toLocaleString()} / 5,000
                </h2>
                <p className="text-sm text-paper-muted dark:text-studio-muted max-w-md mx-auto">
                  A fresh set of 5 global properties unlocks at midnight UTC. Ready to test your instincts across all 52 countries right now?
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSummary(true)}
                    className="px-5 py-2.5 rounded-xl bg-paper-ink text-paper-bg dark:bg-studio-ink dark:text-studio-bg text-sm font-semibold"
                  >
                    Open Share Card &amp; PNG Receipt
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('endless')}
                    className="px-5 py-2.5 rounded-xl bg-accent-day dark:bg-accent-night text-white text-sm font-semibold inline-flex items-center gap-1.5"
                  >
                    <Globe2 className="w-4 h-4" /> Play Endless Mode
                  </button>
                </div>
              </div>
            ) : (
              activeListing && (
                <>
                  <PropertyCard
                    listing={activeListing}
                    glossary={glossary}
                    currencies={currencies}
                    roundLabel={
                      mode === 'daily'
                        ? `Daily Round ${dailyIndex + 1} of 5`
                        : `Endless #${endlessScores.length + (endlessReveal ? 0 : 1)}`
                    }
                    onHintOpened={(count) => setHintsOpenedThisRound(count)}
                    locked={Boolean(mode === 'daily' ? dailyReveal : endlessReveal)}
                  />

                  {mode === 'daily' ? (
                    dailyReveal ? (
                      <RoundReveal
                        listing={activeListing}
                        result={dailyReveal}
                        currencies={currencies}
                        refCurrency={refCurrency}
                        liveStats={communityStats[activeListing.id]}
                        onNext={handleNext}
                        nextLabel={
                          dailyCompleted
                            ? 'View Final Score & Receipt'
                            : `Next City (Round ${dailyIndex + 2} of 5)`
                        }
                      />
                    ) : (
                      <GuessControls
                        listing={activeListing}
                        guess={guessValue}
                        onChange={setGuessValue}
                        onSubmit={handleSubmitGuess}
                        currencies={currencies}
                        refCurrency={refCurrency}
                        onRefCurrencyChange={handleRefCurrencyChange}
                      />
                    )
                  ) : endlessReveal ? (
                    <RoundReveal
                      listing={activeListing}
                      result={endlessReveal}
                      currencies={currencies}
                      refCurrency={refCurrency}
                      liveStats={communityStats[activeListing.id]}
                      onNext={handleNext}
                      nextLabel="Next Random Apartment"
                    />
                  ) : (
                    <GuessControls
                      listing={activeListing}
                      guess={guessValue}
                      onChange={setGuessValue}
                      onSubmit={handleSubmitGuess}
                      currencies={currencies}
                      refCurrency={refCurrency}
                      onRefCurrencyChange={handleRefCurrencyChange}
                    />
                  )}
                </>
              )
            )}
          </>
        )}
      </main>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-paper-border dark:border-studio-border mt-10">
        <div className="max-w-4xl mx-auto px-4 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-paper-muted dark:text-studio-muted">
          <div className="flex items-center gap-2">
            <span className="font-serif text-base text-paper-ink dark:text-studio-ink">Rent or Delulu</span>
            <span>·</span>
            <span className="font-mono text-[11px]">
              {manifest ? `${manifest.totalListings} listings · ${manifest.totalCountries} countries` : 'Global Real Estate Guesser'}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="hover:text-accent-day dark:hover:text-accent-night underline underline-offset-2"
            >
              Submit an Insane Rent
            </button>
            <button
              type="button"
              onClick={() => setShowHelp(true)}
              className="hover:text-paper-ink dark:hover:text-studio-ink"
            >
              Rules &amp; Glossary
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SummaryModal
        open={showSummary}
        onClose={() => setShowSummary(false)}
        dayNumber={dayNumber}
        dayKey={dayKey}
        results={dailyResults}
        streak={streak}
        dailyStats={dailyAggStats}
        currencies={currencies}
        isDark={isDark}
        onStartEndless={() => setMode('endless')}
      />
      <SubmitModal open={showSubmitModal} onClose={() => setShowSubmitModal(false)} />
      <HowToPlayModal open={showHelp} onClose={() => setShowHelp(false)} />
    </div>
  );
}
