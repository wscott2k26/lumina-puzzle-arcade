import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  ACHIEVEMENTS,
  MAX_STREAK_SHIELDS,
  STREAK_SHIELD_COST,
  addDaysKey,
  buildFallbackChallenges,
  challengePassed,
  clearDeck,
  deriveSkillScores,
  ensureShieldWeek,
  freshPlayer,
  levelFromXp,
  loadDeck,
  loadPlayer,
  loadPlayerOwner,
  mergePlayerProgress,
  saveDeck,
  savePlayer,
  savePlayerOwner,
  streakAtRisk,
  streakForActivity,
  todayKey,
  validateChallenges,
  xpIntoLevel,
} from "@/lib/playerProgress";
import { REVIEW_SNOOZE_DAYS, reviewEligibility } from "@/lib/review";
import {
  PREMIUM_PRICE_FALLBACK,
  effectiveCoachKind,
  effectiveThemeId,
  labAccessFor,
  labStateFor,
  loadCachedEntitlement,
  purchasePremium,
  recordLabPlay,
  restorePremium,
  revalidatePremium,
} from "@/lib/premium";
import { useAuth } from "@/lib/AuthContext";

const PlayerContext = createContext(null);

function withTodayDaily(player, date) {
  if (player.daily?.date === date) return player;
  return { ...player, daily: { date, completed: [], claimed: false } };
}

function withActivity(player, date) {
  const ensured = { ...player, retention: ensureShieldWeek(player.retention, date) };
  if (ensured.lastActiveDate === date) return ensured;
  const { streak, shieldConsumed } = streakForActivity(ensured, date);
  const retention = shieldConsumed
    ? { ...ensured.retention, shields: Math.max(0, Number(ensured.retention.shields || 0) - 1), shieldUsedDate: date }
    : ensured.retention;
  const activeDates = [...new Set([...(ensured.activeDates || []), date])].slice(-90);
  return { ...ensured, lastActiveDate: date, streak, activeDates, retention };
}

function unlockFor(player) {
  const unlocked = new Set(player.unlocked || []);
  if (player.totalGames >= 1) unlocked.add("first-play");
  const playedTypes = Object.values(player.stats || {}).filter((stat) => Number(stat?.plays || 0) > 0).length;
  if (playedTypes >= 6) unlocked.add("all-rounder");
  if (player.streak >= 3) unlocked.add("streak-3");
  if (player.streak >= 7) unlocked.add("streak-7");
  if ((player.daily?.completed || []).length >= 5) unlocked.add("daily-clean-sweep");
  if ((player.stats?.block?.best || 0) >= 1000) unlocked.add("block-1000");
  if ((player.stats?.["2048"]?.maxTile || 0) >= 512) unlocked.add("tile-512");
  if (player.stats?.memory?.bestMoves && player.stats.memory.bestMoves <= 14) unlocked.add("memory-14");
  if ((player.stats?.focus?.best || 0) >= 1000) unlocked.add("focus-1000");
  if (player.stats?.speed?.bestMs && player.stats.speed.bestMs <= 550) unlocked.add("speed-550");
  if (levelFromXp(player.xp) >= 5) unlocked.add("level-5");
  return { ...player, unlocked: [...unlocked] };
}

function bestLower(current, value) {
  const next = Number(value || 0);
  if (!next) return current || null;
  return current ? Math.min(Number(current), next) : next;
}

export function PlayerProvider({ children }) {
  const date = todayKey();
  const { user, isAuthenticated, isLoadingAuth, authError } = useAuth();
  const [player, setPlayer] = useState(() => withTodayDaily(loadPlayer(), date));
  const savedDeck = useMemo(() => loadDeck(date), [date]);
  const [challenges, setChallenges] = useState(() => savedDeck?.challenges || buildFallbackChallenges(date, loadPlayer()));
  const [challengeSource, setChallengeSource] = useState(savedDeck?.source || "local");
  const [challengeLoading, setChallengeLoading] = useState(savedDeck?.source !== "ai");
  const playerRef = useRef(player);
  const cloudReadyRef = useRef(null);
  const [cloudState, setCloudState] = useState("guest");
  // Premium entitlement: starts from the local cache for first paint, then a
  // live store bridge (when this build has one) revalidates. No bridge ->
  // fail-closed free, exactly as the free tier should be.
  const [premiumState, setPremiumState] = useState(() => ({
    entitled: false,
    storeAvailable: false,
    price: PREMIUM_PRICE_FALLBACK,
    cachedEntitled: loadCachedEntitlement().entitled,
  }));

  useEffect(() => {
    let cancelled = false;
    revalidatePremium()
      .then((state) => { if (!cancelled) setPremiumState({ ...state, cachedEntitled: state.entitled }); })
      .catch(() => { /* fail-closed: stay free */ });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    playerRef.current = player;
    savePlayer(player);
    if (typeof document !== "undefined") {
      document.documentElement.dataset.comfort = player.settings?.comfortMode ? "true" : "false";
      document.documentElement.dataset.theme = effectiveThemeId(player, premiumState.entitled);
    }
  }, [player, premiumState.entitled]);

  useEffect(() => {
    setPlayer((prev) => withTodayDaily(prev, date));
  }, [date]);

  useEffect(() => {
    if (isLoadingAuth) return;
    if (!isAuthenticated || !user?.id) {
      cloudReadyRef.current = null;
      const owner = loadPlayerOwner();
      if (authError && owner !== "guest") {
        setCloudState("offline");
        return;
      }
      if (owner !== "guest") {
        const guest = withTodayDaily(freshPlayer(), date);
        playerRef.current = guest;
        setPlayer(guest);
        savePlayerOwner("guest");
        clearDeck();
        const fallback = buildFallbackChallenges(date, guest);
        setChallenges(fallback);
        setChallengeSource("local");
        saveDeck(date, "local", fallback);
      }
      setCloudState("guest");
      return;
    }
    let cancelled = false;
    const owner = loadPlayerOwner();
    const switchingAccount = owner !== "guest" && owner !== user.id;
    const localForMerge = switchingAccount ? withTodayDaily(freshPlayer(), date) : playerRef.current;
    if (switchingAccount) {
      clearDeck();
      const fallback = buildFallbackChallenges(date, localForMerge);
      setChallenges(fallback);
      setChallengeSource("local");
      saveDeck(date, "local", fallback);
    }
    setCloudState("syncing");
    fetch("/api/player", { credentials: "include" })
      .then((res) => { if (!res.ok) throw new Error("Cloud profile unavailable"); return res.json(); })
      .then(async (data) => {
        if (cancelled) return;
        const merged = mergePlayerProgress(localForMerge, data?.progress || {});
        setPlayer(merged);
        playerRef.current = merged;
        const saved = await fetch("/api/player", {
          method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ progress: merged }),
        });
        if (!saved.ok) throw new Error("Cloud save failed");
        if (!cancelled) { savePlayerOwner(user.id); cloudReadyRef.current = user.id; setCloudState("synced"); }
      })
      .catch(() => { if (!cancelled) setCloudState("offline"); });
    return () => { cancelled = true; };
  }, [isAuthenticated, isLoadingAuth, user?.id, authError, date]);

  useEffect(() => {
    if (!isAuthenticated || !user?.id || cloudReadyRef.current !== user.id) return undefined;
    const timer = setTimeout(() => {
      fetch("/api/player", {
        method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress: playerRef.current }),
      }).then((res) => setCloudState(res.ok ? "synced" : "offline")).catch(() => setCloudState("offline"));
    }, 900);
    return () => clearTimeout(timer);
  }, [player, isAuthenticated, user?.id]);

  useEffect(() => {
    let cancelled = false;
    const existing = loadDeck(date);
    const latestPlayer = playerRef.current;
    const progressAlreadyStarted = latestPlayer.daily?.date === date && (latestPlayer.daily?.completed?.length || 0) > 0;
    if (existing) {
      setChallenges(existing.challenges);
      setChallengeSource(existing.source);
      if (existing.source === "ai" || progressAlreadyStarted) {
        setChallengeLoading(false);
        return () => { cancelled = true; };
      }
    } else {
      const fallback = buildFallbackChallenges(date, latestPlayer);
      setChallenges(fallback);
      setChallengeSource("local");
      saveDeck(date, "local", fallback);
    }

    if (isLoadingAuth) {
      setChallengeLoading(true);
      return () => { cancelled = true; };
    }
    if (!isAuthenticated || !user?.id) {
      setChallengeLoading(false);
      return () => { cancelled = true; };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    setChallengeLoading(true);
    const profilePlayer = playerRef.current;

    fetch("/api/daily-challenges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date,
        profile: {
          level: levelFromXp(profilePlayer.xp),
          streak: profilePlayer.streak,
          skills: deriveSkillScores(profilePlayer),
          blockBest: profilePlayer.stats.block.best,
          tileMax: profilePlayer.stats["2048"].maxTile,
          memoryBestMoves: profilePlayer.stats.memory.bestMoves,
          quizBest: profilePlayer.stats.quiz.best,
          focusBest: profilePlayer.stats.focus.best,
          speedBest: profilePlayer.stats.speed.best,
          speedBestMs: profilePlayer.stats.speed.bestMs,
          mathBest: profilePlayer.stats.math.best,
          wordBest: profilePlayer.stats.word.best,
          tilesBest: profilePlayer.stats.tiles.best,
        },
      }),
      signal: controller.signal,
      credentials: "include",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Daily AI unavailable");
        return res.json();
      })
      .then((data) => {
        const valid = validateChallenges(data?.challenges, date);
        const newest = playerRef.current;
        const started = newest.daily?.date === date && (newest.daily?.completed?.length || 0) > 0;
        if (!valid || cancelled || started) return;
        setChallenges(valid);
        setChallengeSource(data.source === "ai" ? "ai" : "local");
        saveDeck(date, data.source === "ai" ? "ai" : "local", valid);
      })
      .catch(() => { /* deterministic local workout is already usable */ })
      .finally(() => {
        clearTimeout(timer);
        if (!cancelled) setChallengeLoading(false);
      });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [date, isAuthenticated, isLoadingAuth, user?.id]);

  const recordGameResult = useCallback((game, data = {}) => {
    const lab = Boolean(data.lab);
    if (isAuthenticated && !lab) {
      fetch("/api/game-result", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ game, score: data.score || 0, maxTile: data.maxTile || 0, moves: data.moves || 0, won: Boolean(data.won) }),
      }).catch(() => {});
    }
    setPlayer((prev) => {
      let next = withActivity(withTodayDaily(prev, date), date);
      const current = next.stats?.[game] || { plays: 0 };
      const stat = lab ? { ...current } : { ...current, plays: (current.plays || 0) + 1 };
      const xp = Math.max(0, Number(data.xp ?? (data.won ? 90 : 40)) || 0);
      const lumens = data.won ? 8 : 3;
      const score = Math.max(0, Number(data.score || 0));

      if (!lab) {
        if (game !== "memory" && score) stat.best = Math.max(Number(stat.best || 0), score);
        if (game === "2048") stat.maxTile = Math.max(Number(stat.maxTile || 0), Number(data.maxTile || 0));
        if (game === "memory") stat.bestMoves = bestLower(stat.bestMoves, data.moves);
        if (["focus", "math", "word"].includes(game)) stat.accuracy = Math.max(Number(stat.accuracy || 0), Number(data.accuracy || 0));
        if (game === "speed") stat.bestMs = bestLower(stat.bestMs, data.bestMs);
        if (game === "tiles") stat.level = Math.max(Number(stat.level || 0), Number(data.level || 0));
      }

      next = {
        ...next,
        xp: next.xp + xp,
        lumens: next.lumens + lumens,
        totalGames: next.totalGames + (lab ? 0 : 1),
        wins: next.wins + (!lab && data.won ? 1 : 0),
        stats: { ...next.stats, [game]: stat },
      };
      if (lab && data.slug) next = recordLabPlay(next, data.slug, date);
      return lab ? next : unlockFor(next);
    });
  }, [date, isAuthenticated]);

  const completeChallenge = useCallback((game, result = {}) => {
    const challenge = challenges.find((item) => item.game === game);
    if (!challenge || !challengePassed(challenge, result)) return false;

    setPlayer((prev) => {
      let next = withTodayDaily(prev, date);
      if (next.daily.completed.includes(challenge.id)) return next;
      const completed = [...next.daily.completed, challenge.id];
      next = withActivity({
        ...next,
        xp: next.xp + challenge.rewardXp,
        lumens: next.lumens + challenge.rewardLumens,
        daily: { ...next.daily, date, completed },
      }, date);
      // Day-2 return hook: finishing the very first day's workout arms a
      // double-Lumens bonus on tomorrow's workout reward.
      if (completed.length >= 5) {
        const retention = next.retention || {};
        const activeDays = new Set(next.activeDates || []).size;
        if (activeDays <= 1 && !retention.day2BonusClaimed && !retention.day2BonusFor) {
          next = { ...next, retention: { ...retention, day2BonusFor: addDaysKey(date, 1) } };
        }
      }
      return unlockFor(next);
    });
    return true;
  }, [challenges, date]);

  const claimDaily = useCallback(() => {
    setPlayer((prev) => {
      const next = withTodayDaily(prev, date);
      if (next.daily.completed.length < 5 || next.daily.claimed) return next;
      const bonus = next.retention?.day2BonusFor === date;
      return unlockFor({
        ...next,
        xp: next.xp + 350,
        lumens: next.lumens + (bonus ? 300 : 150),
        daily: { ...next.daily, claimed: true },
        retention: bonus
          ? { ...next.retention, day2BonusFor: null, day2BonusClaimed: true }
          : next.retention,
      });
    });
  }, [date]);

  const buyStreakShield = useCallback(() => {
    setPlayer((prev) => {
      const ensured = { ...prev, retention: ensureShieldWeek(prev.retention, date) };
      const shields = Number(ensured.retention.shields || 0);
      if (shields >= MAX_STREAK_SHIELDS || Number(ensured.lumens || 0) < STREAK_SHIELD_COST) return prev;
      return {
        ...ensured,
        lumens: ensured.lumens - STREAK_SHIELD_COST,
        retention: { ...ensured.retention, shields: shields + 1 },
      };
    });
  }, [date]);

  const markReviewAsked = useCallback(() => {
    setPlayer((prev) => ({ ...prev, retention: { ...(prev.retention || {}), reviewLastAsked: date } }));
  }, [date]);

  const snoozeReview = useCallback(() => {
    setPlayer((prev) => ({
      ...prev,
      retention: {
        ...(prev.retention || {}),
        reviewLastAsked: date,
        reviewSnoozedUntil: addDaysKey(date, REVIEW_SNOOZE_DAYS),
      },
    }));
  }, [date]);

  const updateSettings = useCallback((patch = {}) => {
    setPlayer((prev) => ({ ...prev, settings: { ...(prev.settings || {}), ...patch } }));
  }, []);

  const buyPremium = useCallback(async () => {
    const result = await purchasePremium();
    if (result.entitled) {
      const state = await revalidatePremium();
      setPremiumState({ ...state, cachedEntitled: state.entitled });
    }
    return result;
  }, []);

  const restorePremiumAccess = useCallback(async () => {
    const result = await restorePremium();
    const state = await revalidatePremium();
    setPremiumState({ ...state, cachedEntitled: state.entitled });
    return result;
  }, []);

  const refreshPremium = useCallback(async () => {
    const state = await revalidatePremium();
    setPremiumState({ ...state, cachedEntitled: state.entitled });
    return state;
  }, []);

  const labAccess = useCallback((slug) => labAccessFor(player, slug, { entitled: premiumState.entitled, date }), [player, premiumState.entitled, date]);

  const value = useMemo(() => ({
    player,
    challenges,
    challengeSource,
    challengeLoading,
    cloudState,
    user,
    level: levelFromXp(player.xp),
    levelXp: xpIntoLevel(player.xp),
    skillScores: deriveSkillScores(player),
    achievements: ACHIEVEMENTS,
    shields: ensureShieldWeek(player.retention, date).shields,
    streakAtRiskNow: streakAtRisk(player, date),
    shieldUsedToday: player.retention?.shieldUsedDate === date,
    day2BonusActive: player.retention?.day2BonusFor === date,
    day2BonusArmed: Boolean(player.retention?.day2BonusFor) && String(player.retention.day2BonusFor) > date,
    reviewEligible: reviewEligibility(player, date).eligible,
    isPremium: premiumState.entitled,
    premiumStoreAvailable: premiumState.storeAvailable,
    premiumPrice: premiumState.price || PREMIUM_PRICE_FALLBACK,
    buyPremium,
    restorePremiumAccess,
    refreshPremium,
    labAccess,
    labPlayedToday: labStateFor(player, date).played,
    coachKind: effectiveCoachKind(player, premiumState.entitled),
    recordGameResult,
    completeChallenge,
    claimDaily,
    buyStreakShield,
    markReviewAsked,
    snoozeReview,
    updateSettings,
  }), [player, challenges, challengeSource, challengeLoading, cloudState, user, premiumState, buyPremium, restorePremiumAccess, refreshPremium, labAccess, recordGameResult, completeChallenge, claimDaily, buyStreakShield, markReviewAsked, snoozeReview, updateSettings, date]);

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const value = useContext(PlayerContext);
  if (!value) throw new Error("usePlayer must be used inside PlayerProvider");
  return value;
}
