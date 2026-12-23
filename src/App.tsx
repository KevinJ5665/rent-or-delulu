import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  ActiveView,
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
import { GameSkeleton } from './components/GameSkeleton';
import { LegalPages } from './components/LegalPages';
import { BrandMark, MoonMark, SunMark } from './components/Icons';

const STORAGE_DAILY = 'rod_daily_progress_v2';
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

function getInitialView(): ActiveView {
  if (typeof window === 'undefined') return 'game';
  if (window.location.hash === '#/terms') return 'terms';
  if (window.location.hash === '#/privacy') return 'privacy';
  return 'game';
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );
  const [refCurrency, setRefCurrency] = useState<ReferenceCurrency>(() =>
    detectDefaultReferenceCurrency()
  );

  const [view, setView] = useState<ActiveView>(() => getInitialView());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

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

  // Sync hash navigation for Terms and Privacy pages
  useEffect(() => {
    const onHash = () => setView(getInitialView());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigateTo = (nextView: ActiveView) => {
    setView(nextView);
    if (typeof window !== 'undefined') {
      const targetHash = nextView === 'game' ? '' : `#/${nextView}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash || window.location.pathname);
      }
      window.scrollTo({ top: 0 });
    }
  };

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
    setLoading(true);
    setLoadError(null);

    async function boot() {
      try {
        const [mRes, cRes, gRes] = await Promise.all([
          fetch('/data/manifest.json'),
          fetch('/data/currencies.json'),
          fetch('/data/glossary.json')
        ]);
        if (!mRes.ok || !cRes.ok || !gRes.ok) {
          throw new Error('Could not load global property data.');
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
            }
          }
        } catch {
          // ignore
        }

        setLoading(false);
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load game data.');
          setLoading(false);
        }
      }
    }
    boot();
    return () => {
      cancelled = true;
    };
  }, [dayKey, reloadTick]);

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
      {/* Solid Masthead Bar (Zero glassmorphism, zero drop shadow) */}
      <header className="sticky top-0 z-30 border-b border-stone-rule dark:border-forest-rule bg-stone-surface dark:bg-forest-surface">
        <div className="w-full max-w-[1440px] mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => {
              navigateTo('game');
              setMode('daily');
            }}
            className="flex items-center gap-2.5 text-left shrink-0"
          >
            <BrandMark className="w-7 h-7 text-pine dark:text-pine-darkbtn" />
            <div>
              <h1 className="font-display text-xl font-semibold tracking-tight text-ink-primary dark:text-forest-ink leading-none">
                Rent or Delulu
              </h1>
              <span className="hidden sm:block text-[11px] text-ink-muted dark:text-forest-muted mt-0.5">
                Edition #{String(dayNumber).padStart(3, '0')} | 52 countries
              </span>
            </div>
          </button>

          {/* Center Mode Switcher + Inline Daily Stepper */}
          <div className="flex items-center gap-4">
            <nav
              aria-label="Game mode"
              className="inline-flex items-center rounded border border-stone-rule dark:border-forest-rule bg-stone-well dark:bg-forest-well p-0.5"
            >
              <button
                type="button"
                onClick={() => {
                  navigateTo('game');
                  setMode('daily');
                }}
                className={`px-3.5 py-1.5 rounded-sm text-xs font-semibold transition-colors ${
                  view === 'game' && mode === 'daily'
                    ? 'bg-stone-surface dark:bg-forest-surface text-ink-primary dark:text-forest-ink'
                    : 'text-ink-muted dark:text-forest-muted hover:text-ink-primary dark:hover:text-forest-ink'
                }`}
              >
                Daily 5
              </button>
              <button
                type="button"
                onClick={() => {
                  navigateTo('game');
                  setMode('endless');
                  if (!endlessCurrent && endlessPool.length > 0) {
                    setEndlessCurrent(pickNextEndless(endlessPool, endlessSeen));
                  }
                }}
                className={`px-3.5 py-1.5 rounded-sm text-xs font-semibold transition-colors ${
                  view === 'game' && mode === 'endless'
                    ? 'bg-stone-surface dark:bg-forest-surface text-ink-primary dark:text-forest-ink'
                    : 'text-ink-muted dark:text-forest-muted hover:text-ink-primary dark:hover:text-forest-ink'
                }`}
              >
                Endless
              </button>
            </nav>

            {view === 'game' && mode === 'daily' && dailyListings.length > 0 && (
              <div className="hidden xl:flex items-center gap-1.5 pl-4 border-l border-stone-rule dark:border-forest-rule">
                {dailyListings.map((l, idx) => {
                  const res = dailyResults[idx];
                  const isActive = idx === dailyIndex && !dailyCompleted;
                  return (
                    <span
                      key={l.id}
                      className={`h-7 min-w-[30px] px-2 rounded-sm border text-xs font-semibold flex items-center justify-center tabular-nums ${
                        res
                          ? 'border-pine/40 bg-pine-tint text-pine dark:border-pine-light/40 dark:bg-pine-darktint dark:text-forest-ink'
                          : isActive
                          ? 'border-pine bg-pine text-stone-surface dark:border-pine-darkbtn dark:bg-pine-darkbtn'
                          : 'border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas text-ink-muted dark:text-forest-muted'
                      }`}
                    >
                      {res ? res.evalData.points : idx + 1}
                    </span>
                  );
                })}
                <span className="ml-2 text-xs font-semibold text-ink-secondary dark:text-forest-secondary tabular-nums">
                  {dailyScoreSoFar.toLocaleString()} / 5,000
                </span>
              </div>
            )}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {streak > 0 && (
              <span className="hidden sm:inline-block px-2.5 py-1 rounded-sm border border-stone-rule dark:border-forest-rule bg-stone-well dark:bg-forest-well text-xs font-semibold text-ink-primary dark:text-forest-ink tabular-nums">
                {streak}d streak
              </span>
            )}

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="hidden md:inline-block px-3 py-1.5 rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas hover:bg-stone-well dark:hover:bg-forest-well text-xs font-semibold text-ink-primary dark:text-forest-ink transition-colors"
            >
              Submit rent
            </button>

            <button
              type="button"
              onClick={() => setShowHelp(true)}
              className="px-2.5 py-1.5 rounded text-xs font-semibold text-ink-secondary dark:text-forest-secondary hover:text-ink-primary dark:hover:text-forest-ink transition-colors"
            >
              Rules
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-8 h-8 rounded border border-stone-rule dark:border-forest-rule bg-stone-canvas dark:bg-forest-canvas hover:bg-stone-well dark:hover:bg-forest-well text-ink-primary dark:text-forest-ink flex items-center justify-center transition-colors"
            >
              {isDark ? <SunMark className="w-4 h-4" /> : <MoonMark className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-4 lg:py-6 flex flex-col gap-4">
        {view === 'terms' || view === 'privacy' ? (
          <LegalPages page={view} onBack={() => navigateTo('game')} />
        ) : loading ? (
          <GameSkeleton />
        ) : loadError ? (
          <div className="max-w-md mx-auto my-auto rounded-md border border-verdict-farText/30 bg-stone-surface dark:bg-forest-surface p-6 text-center space-y-3">
            <h2 className="font-display text-2xl text-ink-primary dark:text-forest-ink">
              Could not load listings
            </h2>
            <p className="text-xs text-ink-secondary dark:text-forest-secondary">{loadError}</p>
            <button
              type="button"
              onClick={() => setReloadTick((t) => t + 1)}
              className="px-4 py-2 rounded bg-pine hover:bg-pine-hover text-stone-surface text-xs font-semibold"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            {/* Compact Daily Stepper for Mobile / Tablet */}
            {mode === 'daily' && (
              <div className="flex xl:hidden items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {dailyListings.map((l, idx) => {
                    const res = dailyResults[idx];
                    const isActive = idx === dailyIndex && !dailyCompleted;
                    return (
                      <span
                        key={l.id}
                        className={`h-7 min-w-[28px] px-1.5 rounded-sm border text-xs font-semibold flex items-center justify-center tabular-nums ${
                          res
                            ? 'border-pine/40 bg-pine-tint text-pine dark:border-pine-light/40 dark:bg-pine-darktint dark:text-forest-ink'
                            : isActive
                            ? 'border-pine bg-pine text-stone-surface dark:border-pine-darkbtn dark:bg-pine-darkbtn'
                            : 'border-stone-rule dark:border-forest-rule bg-stone-surface dark:bg-forest-surface text-ink-muted dark:text-forest-muted'
                        }`}
                      >
                        {res ? res.evalData.points : idx + 1}
                      </span>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-ink-secondary dark:text-forest-secondary tabular-nums">
                  <span>{dailyScoreSoFar.toLocaleString()} / 5,000</span>
                  {dailyCompleted && (
                    <button
                      type="button"
                      onClick={() => setShowSummary(true)}
                      className="px-2.5 py-1 rounded bg-pine text-stone-surface text-xs font-semibold"
                    >
                      Summary
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Endless Country & Region Filter Bar */}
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

            {/* Daily Finished State */}
            {mode === 'daily' && dailyCompleted && !dailyReveal ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="w-full max-w-xl rounded-md border border-stone-rule dark:border-forest-rule bg-stone-surface dark:bg-forest-surface p-8 text-center space-y-5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-pine dark:text-pine-light">
                    Daily edition #{String(dayNumber).padStart(3, '0')} complete
                  </span>
                  <h2 className="font-display text-4xl sm:text-5xl font-semibold text-ink-primary dark:text-forest-ink tabular-nums">
                    {dailyScoreSoFar.toLocaleString()} / 5,000
                  </h2>
                  <p className="text-sm text-ink-secondary dark:text-forest-secondary">
                    Five new global properties unlock at midnight UTC. You can continue exploring all 52 countries right now in Endless mode.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowSummary(true)}
                      className="px-5 py-3 rounded border border-stone-strong dark:border-forest-strong bg-stone-canvas dark:bg-forest-canvas hover:bg-stone-well dark:hover:bg-forest-well text-sm font-semibold text-ink-primary dark:text-forest-ink transition-colors"
                    >
                      Open result card
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('endless')}
                      className="px-5 py-3 rounded bg-pine hover:bg-pine-hover dark:bg-pine-darkbtn dark:hover:bg-pine-darkhover text-stone-surface text-sm font-semibold transition-colors"
                    >
                      Play Endless mode
                    </button>
                  </div>
                </div>
              </div>
            ) : !activeListing ? (
              /* Explicit Empty State (Point #21) */
              <div className="max-w-md mx-auto my-auto rounded-md border border-stone-rule dark:border-forest-rule bg-stone-surface dark:bg-forest-surface p-6 text-center space-y-3">
                <h2 className="font-display text-2xl text-ink-primary dark:text-forest-ink">
                  No listings match this filter
                </h2>
                <p className="text-xs text-ink-secondary dark:text-forest-secondary">
                  Reset the region or country selection to browse all available homes.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEndlessCountry('ALL');
                    setEndlessRegion('ALL');
                  }}
                  className="px-4 py-2 rounded bg-pine text-stone-surface text-xs font-semibold"
                >
                  Show all 52 countries
                </button>
              </div>
            ) : (
              /* Full-Viewport Asymmetric 12-Column Split Stage */
              <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
                <div className="lg:col-span-7 flex flex-col">
                  <PropertyCard
                    listing={activeListing}
                    glossary={glossary}
                    roundBadge={
                      mode === 'daily'
                        ? `Round ${dailyIndex + 1} of 5`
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
                            ? 'View final summary'
                            : `Next property (${dailyIndex + 2} of 5)`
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
                      nextLabel="Next property"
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
            )}
          </>
        )}
      </main>

      {/* Editorial Footer with Terms of Service & Privacy Policy Links */}
      <footer className="border-t border-stone-rule dark:border-forest-rule bg-stone-surface dark:bg-forest-surface mt-6">
        <div className="w-full max-w-[1440px] mx-auto px-4 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted dark:text-forest-muted">
          <div>
            <span className="font-semibold text-ink-primary dark:text-forest-ink">Rent or Delulu</span>
            <span className="mx-2">|</span>
            <span>
              {manifest
                ? `${manifest.totalListings} curated homes across ${manifest.totalCountries} countries`
                : 'Global housing cost game'}
            </span>
          </div>

          <nav aria-label="Footer links" className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="hover:text-ink-primary dark:hover:text-forest-ink transition-colors"
            >
              Submit rent
            </button>
            <button
              type="button"
              onClick={() => setShowHelp(true)}
              className="hover:text-ink-primary dark:hover:text-forest-ink transition-colors"
            >
              How it works
            </button>
            <a
              href="#/terms"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('terms');
              }}
              className="hover:text-ink-primary dark:hover:text-forest-ink transition-colors"
            >
              Terms of Service
            </a>
            <a
              href="#/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('privacy');
              }}
              className="hover:text-ink-primary dark:hover:text-forest-ink transition-colors"
            >
              Privacy Policy
            </a>
          </nav>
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
        onStartEndless={() => {
          navigateTo('game');
          setMode('endless');
        }}
      />
      <SubmitModal open={showSubmitModal} onClose={() => setShowSubmitModal(false)} />
      <HowToPlayModal open={showHelp} onClose={() => setShowHelp(false)} />
    </div>
  );
}
