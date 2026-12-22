import { addDaysKey, dayDiff, mondayKey, todayKey } from "./playerProgress.js";
import { TROPHIES, evaluateTrophies, trophyContext } from "./trophies.js";

// ————————————————————————————————————————————————————————————————
// The Garden Room events (owner, Dec 22 2026): Royal Match density,
// Lumina honesty. Every object on the room's shelves is derived
// from REAL player state and every timer maps to a real boundary:
//
//   • Her Daily Gift — one chest per real day. Claiming grants
//     GIFT_REWARD into the player's actual XP/Lumens balances
//     (PlayerContext.claimDailyGift); the claimed state shows a
//     live countdown to the next real midnight.
//   • The Weekly Challenge — train on WEEKLY_GOAL different days
//     this week (Mon–Sun, from the player's real activeDates).
//     Progress ring + a countdown to the real week end; finishing
//     it pays WEEKLY_REWARD (PlayerContext.claimWeeklyReward).
//   • The Next Trophy tracker — the unearned trophy the player is
//     closest to, with its real progress ("22 of 30 days"),
//     computed from the same numbers the trophy predicates use.
// ————————————————————————————————————————————————————————————————

export const GIFT_REWARD = { xp: 40, lumens: 25 };
export const WEEKLY_GOAL = 5;
export const WEEKLY_REWARD = { xp: 150, lumens: 60 };

// --- Her Daily Gift ---------------------------------------------------

export function giftClaimedOn(player, dateKey) {
  return player?.retention?.giftClaimedDate === dateKey;
}

// Milliseconds from `now` until the next local midnight — the real
// boundary the claimed gift counts down to.
export function msUntilMidnight(now = new Date()) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, next.getTime() - now.getTime());
}

// --- The Weekly Challenge ----------------------------------------------

export function weekKeyFor(dateKey) {
  return mondayKey(dateKey);
}

// The real end of the week: next Monday at 00:00 local.
export function weekEndDate(dateKey) {
  const monday = mondayKey(dateKey);
  if (!monday) return null;
  const nextMonday = addDaysKey(monday, 7);
  const [y, m, d] = nextMonday.split("-").map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function msUntilWeekEnd(dateKey, now = new Date()) {
  const end = weekEndDate(dateKey);
  if (!end) return 0;
  return Math.max(0, end.getTime() - now.getTime());
}

// Distinct days trained inside the current Mon–Sun week, counted
// from the player's real activity history — nothing else.
export function weeklyProgress(player, dateKey = todayKey()) {
  const monday = mondayKey(dateKey);
  const trained = new Set(
    (player?.activeDates || []).filter(
      (day) => day && monday && day >= monday && dayDiff(day, dateKey) >= 0,
    ),
  );
  const done = Math.min(WEEKLY_GOAL, trained.size);
  const weekKey = monday;
  return {
    weekKey,
    done,
    goal: WEEKLY_GOAL,
    fraction: WEEKLY_GOAL ? done / WEEKLY_GOAL : 0,
    complete: done >= WEEKLY_GOAL,
    claimed: Boolean(weekKey) && player?.retention?.weeklyClaimedWeek === weekKey,
  };
}

// --- The Next Trophy tracker --------------------------------------------
// Progress toward each unearned trophy, from the same real numbers
// its `earned` predicate reads. Returns null when every trophy is
// earned (the case is full — the tracker bows out).

function clamp01(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.min(1, Math.max(0, n));
}

function trophyProgress(trophy, player, ctx) {
  const stats = player?.stats || {};
  const games = Number(player?.totalGames || 0);
  const wins = Number(player?.wins || 0);
  const streak = Number(player?.streak || 0);
  const days = new Set((player?.activeDates || []).filter(Boolean)).size;
  const playedTypes = Object.values(stats).filter((s) => Number(s?.plays || 0) > 0).length;
  const ratio = (current, target, label) => ({
    current, target, fraction: clamp01(target ? current / target : 0), label,
  });
  switch (trophy.id) {
    case "first-steps": return ratio(Math.min(games, 1), 1, `${Math.min(games, 1)} of 1 games`);
    case "first-workout": {
      const done = (player?.unlocked || []).includes("daily-clean-sweep") ? 1 : 0;
      return ratio(done, 1, done ? "Workout complete" : "Finish one full daily workout");
    }
    case "games-25": return ratio(games, 25, `${games} of 25 games`);
    case "games-100": return ratio(games, 100, `${games} of 100 games`);
    case "wins-25": return ratio(wins, 25, `${wins} of 25 wins`);
    case "streak-3": return ratio(streak, 3, `${streak} of 3 days`);
    case "streak-7": return ratio(streak, 7, `${streak} of 7 days`);
    case "streak-30": return ratio(streak, 30, `${streak} of 30 days`);
    case "streak-100": return ratio(streak, 100, `${streak} of 100 days`);
    case "level-5":
    case "level-10": {
      // Everyone starts at level 1 for free — progress measures the
      // climb beyond the starting line, not the starting line itself.
      const target = trophy.id === "level-5" ? 5 : 10;
      return {
        current: ctx.level, target,
        fraction: clamp01((ctx.level - 1) / (target - 1)),
        label: `Level ${ctx.level} of ${target}`,
      };
    }
    case "all-rounder": return ratio(playedTypes, 6, `${playedTypes} of 6 games played`);
    case "block-1000": {
      const best = Number(stats.block?.best || 0);
      return ratio(best, 1000, `${best.toLocaleString()} of 1,000 points`);
    }
    case "tile-512": {
      const tile = Number(stats["2048"]?.maxTile || 0);
      return ratio(tile, 512, `Best tile ${tile || "—"} of 512`);
    }
    case "tile-1024": {
      const tile = Number(stats["2048"]?.maxTile || 0);
      return ratio(tile, 1024, `Best tile ${tile || "—"} of 1,024`);
    }
    case "memory-14": {
      const best = stats.memory?.bestMoves;
      if (!best) return { current: 0, target: 14, fraction: 0, label: "No clear yet — goal is 14 moves or fewer" };
      return { current: best, target: 14, fraction: clamp01(14 / best), label: `Best clear ${best} moves — goal 14 or fewer` };
    }
    case "focus-1000": {
      const best = Number(stats.focus?.best || 0);
      return ratio(best, 1000, `${best.toLocaleString()} of 1,000 points`);
    }
    case "speed-550": {
      const best = stats.speed?.bestMs;
      if (!best) return { current: 0, target: 550, fraction: 0, label: "No time yet — goal is 550 ms or faster" };
      return { current: best, target: 550, fraction: clamp01(550 / best), label: `Best ${best} ms — goal 550 or faster` };
    }
    case "days-30": return ratio(days, 30, `${days} of 30 days trained`);
    case "balance-50": {
      const lowest = Math.min(...Object.values(ctx.skills || {}).map((s) => Number(s || 0)));
      return ratio(lowest, 50, `Lowest skill ${lowest} of 50`);
    }
    default: return { current: 0, target: 1, fraction: 0, label: trophy.goal };
  }
}

// The unearned trophy with the most real progress behind it —
// ties resolve to the earliest trophy in the case's own order.
export function nextTrophy(player) {
  const ctx = trophyContext(player || {});
  const evaluated = evaluateTrophies(player || {});
  let best = null;
  for (const trophy of evaluated) {
    if (trophy.earned) continue;
    const progress = trophyProgress(trophy, player || {}, ctx);
    if (!best || progress.fraction > best.fraction) {
      best = { ...trophy, ...progress };
    }
  }
  return best;
}

// Royal Match timers read "19:03:01" — hours:minutes:seconds,
// with a day count folded in when the boundary is days away.
export function formatCountdown(ms) {
  const total = Math.max(0, Math.floor(Number(ms || 0) / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (n) => String(n).padStart(2, "0");
  const hms = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return days > 0 ? `${days}d ${hms}` : hms;
}

export { TROPHIES };
