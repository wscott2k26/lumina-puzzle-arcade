import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  ACHIEVEMENTS,
  buildFallbackChallenges,
  challengePassed,
  clearDeck,
  dayDiff,
  freshPlayer,
  levelFromXp,
  loadDeck,
  loadPlayer,
  loadPlayerOwner,
  mergePlayerProgress,
  saveDeck,
  savePlayer,
  savePlayerOwner,
  todayKey,
  validateChallenges,
  xpIntoLevel,
} from "@/lib/playerProgress";
import { useAuth } from "@/lib/AuthContext";

const PlayerContext = createContext(null);

function withTodayDaily(player, date) {
  if (player.daily?.date === date) return player;
  return { ...player, daily: { date, completed: [], claimed: false } };
}

function withActivity(player, date) {
  if (player.lastActiveDate === date) return player;
  const diff = dayDiff(player.lastActiveDate, date);
  const streak = diff === 1 ? Math.max(1, player.streak + 1) : 1;
  const activeDates = [...new Set([...(player.activeDates || []), date])].slice(-90);
  return { ...player, lastActiveDate: date, streak, activeDates };
}

function unlockFor(player) {
  const unlocked = new Set(player.unlocked || []);
  if (player.totalGames >= 1) unlocked.add("first-play");
  if (["block", "2048", "memory", "quiz"].every((g) => (player.stats?.[g]?.plays || 0) > 0)) unlocked.add("all-rounder");
  if (player.streak >= 3) unlocked.add("streak-3");
  if (player.streak >= 7) unlocked.add("streak-7");
  if ((player.daily?.completed || []).length >= 3) unlocked.add("daily-clean-sweep");
  if ((player.stats?.block?.best || 0) >= 1000) unlocked.add("block-1000");
  if ((player.stats?.["2048"]?.maxTile || 0) >= 512) unlocked.add("tile-512");
  if (player.stats?.memory?.bestMoves && player.stats.memory.bestMoves <= 14) unlocked.add("memory-14");
  if ((player.stats?.quiz?.best || 0) >= 700) unlocked.add("quiz-700");
  if (levelFromXp(player.xp) >= 5) unlocked.add("level-5");
  return { ...player, unlocked: [...unlocked] };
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

  useEffect(() => {
    playerRef.current = player;
    savePlayer(player);
  }, [player]);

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
    const progressAlreadyStarted = (latestPlayer.daily?.date === date) && (latestPlayer.daily?.completed?.length || 0) > 0;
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

    // Guest play never spends AI credits. Once auth resolves, signed-in players
    // get one server-generated deck for the day unless they already started.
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
          blockBest: profilePlayer.stats.block.best,
          tileMax: profilePlayer.stats["2048"].maxTile,
          memoryBestMoves: profilePlayer.stats.memory.bestMoves,
          quizBest: profilePlayer.stats.quiz.best,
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
      .catch(() => { /* deterministic local deck is already usable */ })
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
    if (isAuthenticated) fetch("/api/game-result", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ game, score: data.score || 0, maxTile: data.maxTile || 0, moves: data.moves || 0, won: Boolean(data.won) }) }).catch(() => {});
    setPlayer((prev) => {
      let next = withActivity(withTodayDaily(prev, date), date);
      const current = next.stats?.[game] || {};
      const stat = { ...current, plays: (current.plays || 0) + 1 };
      const xp = Math.max(0, Number(data.xp ?? (data.won ? 90 : 40)) || 0);
      const lumens = data.won ? 8 : 3;

      if (game === "block") stat.best = Math.max(stat.best || 0, Number(data.score || 0));
      if (game === "2048") {
        stat.best = Math.max(stat.best || 0, Number(data.score || 0));
        stat.maxTile = Math.max(stat.maxTile || 0, Number(data.maxTile || 0));
      }
      if (game === "memory") {
        const moves = Number(data.moves || 0);
        if (moves > 0) stat.bestMoves = stat.bestMoves ? Math.min(stat.bestMoves, moves) : moves;
      }
      if (game === "quiz") stat.best = Math.max(stat.best || 0, Number(data.score || 0));

      next = {
        ...next,
        xp: next.xp + xp,
        lumens: next.lumens + lumens,
        totalGames: next.totalGames + 1,
        wins: next.wins + (data.won ? 1 : 0),
        stats: { ...next.stats, [game]: stat },
      };
      return unlockFor(next);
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
      return unlockFor(next);
    });
    return true;
  }, [challenges, date]);

  const claimDaily = useCallback(() => {
    setPlayer((prev) => {
      const next = withTodayDaily(prev, date);
      if (next.daily.completed.length < 3 || next.daily.claimed) return next;
      return unlockFor({
        ...next,
        xp: next.xp + 250,
        lumens: next.lumens + 100,
        daily: { ...next.daily, claimed: true },
      });
    });
  }, [date]);

  const value = useMemo(() => ({
    player,
    challenges,
    challengeSource,
    challengeLoading,
    cloudState,
    user,
    level: levelFromXp(player.xp),
    levelXp: xpIntoLevel(player.xp),
    achievements: ACHIEVEMENTS,
    recordGameResult,
    completeChallenge,
    claimDaily,
  }), [player, challenges, challengeSource, challengeLoading, cloudState, user, recordGameResult, completeChallenge, claimDaily]);

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const value = useContext(PlayerContext);
  if (!value) throw new Error("usePlayer must be used inside PlayerProvider");
  return value;
}
