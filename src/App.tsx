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
  Globe2,
  Home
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

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [currencies, setCurrencies] = useState<Record<string, CurrencyInfo>>({});
  const [glossary, setGlossary] = useState<Record<string, GlossaryEntry>>({});
  const [allListings, setAllListings] = useState<Listing[]>([]);

  const [mode, setMode] = useState<GameMode>('daily');
  const [showSummary, setShowSummary] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const dayKey = useMemo(() => getTodayUtcKey(), []);
  const dayNumber = useMemo(
    () => getDailyNumber(dayKey, manifest?.launchDate || '2026-12-23'),
    [dayKey, manifest]
  );
  const [dailyResults, setDailyResults] = useState<RoundResult[]>([]);
  const [dailyCompleted, setDailyCompleted] = useState(false);
  const [dailyIndex, setDailyIndex] = useState(0);
  const [streak, setStreak] = useState<number>(() => readStreak().count);

  const [endlessRegion, setEndlessRegion] = useState<string>('ALL');
  const [endlessCountry, setEndlessCountry] = useState<string>('ALL');
  const [endlessSeen, setEndlessSeen] = useState<Set<string>>(() => new Set());
  const [endlessCurrent, setEndlessCurrent] = useState<Listing | null>(null);
  const [endlessReveal, setEndlessReveal] = useState<RoundResult | null>(null);
  const [endlessScores, setEndlessScores] = useState<number[]>([]);

  const [guessValue, setGuessValue] = useState<number>(0);
  const [hintsOpenedThisRound, setHintsOpenedThisRound] = useState<number>(0);
  const [dailyReveal, setDailyReveal] = useState<RoundResult | null>(null);

  const [communityStats, setCommunityStats] = useState<Record<string, ListingCommunityStats>>({});
  const [dailyAggStats, setDailyAggStats] = useState<DailyAggregateStats | null>(null);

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
          throw new Error('Could not load global apartment data.');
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

  useEffect(() => {
    if (dailyListings.length === 0) return;
    const ids = dailyListings.map((l) => l.id);
    fetchCommunityStats(ids, dayKey).then(({ stats, daily }) => {
      setCommunityStats((prev) => ({ ...prev, ...stats }));
      if (daily) setDailyAggStats(daily);
    });
  }, [dailyListings, dayKey]);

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

  useEffect(() => {
    if (!activeListing) return;
    const rawMid = (activeListing.sliderMin + activeListing.sliderMax) * 0.42;
    const snapped = Math.round(rawMid / activeListing.sliderStep) * activeListing.sliderStep;
    setGuessValue(
      Math.max(activeListing.sliderMin, Math.min(activeListing.sliderMax, snapped))
    );
    setHintsOpenedThisRound(0);
  }, [activeListing?.id]);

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
      {/* Slim Full-Width Consumer Nav Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-[#0B0F19]/90 backdrop-blur-md">
        <div className="w-full max-w-[1440px] mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setMode('daily')}
            className="flex items-center gap-2.5 text-left shrink-0"
          >
            <span className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shadow-blue-600/30">
              <Home className="w-5 h-5" />
            </span>
            <div>
              <h1 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
                Rent or Delulu
              </h1>
              <span className="hidden sm:block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Daily #{String(dayNumber).padStart(3, '0')} · 52 Countries
              </span>
            </div>
          </button>

          {/* Center Mode Switcher + Progress Pills */}
          <div className="flex items-center gap-3">
            <nav className="inline-flex items-center rounded-xl p-1 bg-slate-100 dark:bg-slate-800/90">
              <button
                type="button"
                onClick={() => setMode('daily')}
                className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  mode === 'daily'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Daily 5</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('endless');
                  if (!endlessCurrent && endlessPool.length > 0) {
                    setEndlessCurrent(pickNextEndless(endlessPool, endlessSeen));
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  mode === 'endless'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <InfinityIcon className="w-3.5 h-3.5" />
                <span>Endless</span>
              </button>
            </nav>

            {/* Desktop Inline Daily Progress */}
            {mode === 'daily' && dailyListings.length > 0 && (
              <div className="hidden xl:flex items-center gap-1.5 pl-2 border-l border-slate-200 dark:border-slate-800">
                {dailyListings.map((l, idx) => {
                  const res = dailyResults[idx];
                  const isActive = idx === dailyIndex && !dailyCompleted;
                  return (
                    <span
                      key={l.id}
                      className={`h-7 min-w-[28px] px-2 rounded-lg text-xs font-bold flex items-center justify-center transition-colors ${
                        res
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                          : isActive
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100/70 dark:bg-slate-800/50 text-slate-400'
                      }`}
                    >
                      {res ? res.evalData.tile : idx + 1}
                    </span>
                  );
                })}
                <span className="ml-2 text-xs font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                  {dailyScoreSoFar.toLocaleString()} pts
                </span>
              </div>
            )}
          </div>

          {/* Right Utilities */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {streak > 0 && (
              <div
                title={`${streak}-day streak`}
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 text-xs font-bold tabular-nums"
              >
                <Flame className="w-3.5 h-3.5" />
                {streak}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Add a Rent</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHelp(true)}
              aria-label="How to play"
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <HelpCircle className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Switch theme"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Full-Width Workspace — Optimally utilizes entire viewport! */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-4 lg:py-6 flex flex-col gap-4">
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A29] px-10 py-12 text-center space-y-3 shadow-soft">
              <div className="w-9 h-9 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                Loading homes from 52 countries...
              </p>
            </div>
          </div>
        ) : loadError ? (
          <div className="rounded-3xl border border-rose-300 bg-rose-50 dark:bg-rose-950/40 p-6 text-center text-sm font-medium text-rose-700 dark:text-rose-300">
            {loadError}
          </div>
        ) : (
          <>
            {/* Mobile/Tablet Daily Progress Strip */}
            {mode === 'daily' && (
              <div className="flex xl:hidden items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-1.5">
                  {dailyListings.map((l, idx) => {
                    const res = dailyResults[idx];
                    const isActive = idx === dailyIndex && !dailyCompleted;
                    return (
                      <span
                        key={l.id}
                        className={`h-7 min-w-[30px] px-2 rounded-lg text-xs font-bold flex items-center justify-center ${
                          res
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                            : isActive
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-200/70 dark:bg-slate-800/50 text-slate-400'
                        }`}
                      >
                        {res ? res.evalData.tile : idx + 1}
                      </span>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                  <span>{dailyScoreSoFar.toLocaleString()} / 5,000</span>
                  {dailyCompleted && (
                    <button
                      type="button"
                      onClick={() => setShowSummary(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold"
                    >
                      <Trophy className="w-3.5 h-3.5" /> Score
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Slim Endless Mode Country / Region Filter Strip */}
            {mode === 'endless' && manifest && (
              <EndlessFilterBar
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

            {/* Daily Completed Full Card */}
            {mode === 'daily' && dailyCompleted && !dailyReveal ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="w-full max-w-xl rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A29] p-8 sm:p-10 text-center space-y-5 shadow-soft dark:shadow-soft-dark">
                  <span className="inline-block px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-xs font-bold">
                    Daily #{String(dayNumber).padStart(3, '0')} Finished
                  </span>
                  <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {dailyScoreSoFar.toLocaleString()} / 5,000
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    5 brand-new global homes drop every midnight UTC. Want to keep exploring all 52 countries right now?
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowSummary(true)}
                      className="px-6 py-3.5 rounded-2xl bg-slate-900 dark:bg-slate-800 text-white text-sm font-bold hover:opacity-90"
                    >
                      View Score &amp; Share Card
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('endless')}
                      className="px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-blue-600/25"
                    >
                      <Globe2 className="w-4 h-4" /> Play Endless Mode
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              activeListing && (
                /* FULL-VIEWPORT 12-COLUMN SPLIT STAGE */
                <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
                  <div className="lg:col-span-7 flex flex-col">
                    <PropertyCard
                      listing={activeListing}
                      glossary={glossary}
                      roundBadge={
                        mode === 'daily'
                          ? `Home ${dailyIndex + 1} of 5`
                          : `Endless #${endlessScores.length + (endlessReveal ? 0 : 1)}`
                      }
                    />
                  </div>

                  <div className="lg:col-span-5 flex flex-col">
                    {mode === 'daily' ? (
                      dailyReveal ? (
                        <RoundReveal
                          listing={activeListing}
                          allListings={allListings}
                          result={dailyReveal}
                          currencies={currencies}
                          refCurrency={refCurrency}
                          liveStats={communityStats[activeListing.id]}
                          onNext={handleNext}
                          nextLabel={
                            dailyCompleted
                              ? 'See My Final Score'
                              : `Next Home (${dailyIndex + 2} of 5)`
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
                          onHintsCountChange={setHintsOpenedThisRound}
                        />
                      )
                    ) : endlessReveal ? (
                      <RoundReveal
                        listing={activeListing}
                        allListings={allListings}
                        result={endlessReveal}
                        currencies={currencies}
                        refCurrency={refCurrency}
                        liveStats={communityStats[activeListing.id]}
                        onNext={handleNext}
                        nextLabel="Next Home"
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
                        onHintsCountChange={setHintsOpenedThisRound}
                      />
                    )}
                  </div>
                </div>
              )
            )}
          </>
        )}
      </main>

      {/* Ultra-slim unobtrusive footer */}
      <footer className="w-full max-w-[1440px] mx-auto px-4 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 dark:text-slate-500">
        <span>
          Rent or Delulu · {manifest ? `${manifest.totalListings} real homes across ${manifest.totalCountries} countries` : 'Global Rent Game'}
        </span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="hover:text-blue-600 dark:hover:text-blue-400 font-medium"
          >
            Submit a Rent
          </button>
          <button
            type="button"
            onClick={() => setShowHelp(true)}
            className="hover:text-slate-700 dark:hover:text-slate-300 font-medium"
          >
            How to Play
          </button>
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
