import { deriveSkillScores, levelFromXp } from "./playerProgress.js";

// The Trophy Case — every trophy is defined against REAL player state
// (the same numbers PlayerContext already tracks), so a returning
// player finds the case already filled from their history, and nothing
// in the case can be earned by anything but actually playing.
// Metals grade the ambition: bronze → silver → gold → platinum.
// Every trophy is a distinct RENDERED asset (public/trophies/<id>.webp,
// produced by scripts/render-trophies.py) — no two trophies share a
// silhouette, a shape, or a material story.

export const TROPHY_CASE_KEY = "lumina-trophy-case-v1";

export const TROPHIES = [
  { id: "first-steps", name: "First Steps", goal: "Play your first game", metal: "bronze", art: "sprout",
    earned: (p) => Number(p.totalGames || 0) >= 1 },
  { id: "first-workout", name: "Workout One", goal: "Complete a full daily workout", metal: "bronze", art: "sunrise",
    earned: (p) => (p.unlocked || []).includes("daily-clean-sweep") },
  { id: "games-25", name: "Getting Warm", goal: "Play 25 games", metal: "silver", art: "orbs",
    earned: (p) => Number(p.totalGames || 0) >= 25 },
  { id: "games-100", name: "Century Club", goal: "Play 100 games", metal: "gold", art: "grand-cup",
    earned: (p) => Number(p.totalGames || 0) >= 100 },
  { id: "wins-25", name: "Winner's Circle", goal: "Win 25 games", metal: "silver", art: "laurel",
    earned: (p) => Number(p.wins || 0) >= 25 },
  { id: "streak-3", name: "On a Roll", goal: "Reach a 3-day streak", metal: "bronze", art: "flame-badge",
    earned: (p) => Number(p.streak || 0) >= 3 },
  { id: "streak-7", name: "Week of Light", goal: "Reach a 7-day streak", metal: "silver", art: "flame-cup",
    earned: (p) => Number(p.streak || 0) >= 7 },
  { id: "streak-30", name: "Monthly Flame", goal: "Reach a 30-day streak", metal: "gold", art: "flame-crown",
    earned: (p) => Number(p.streak || 0) >= 30 },
  { id: "streak-100", name: "Hundred-Day Sun", goal: "Reach a 100-day streak", metal: "platinum", art: "sun",
    earned: (p) => Number(p.streak || 0) >= 100 },
  { id: "level-5", name: "Radiant", goal: "Reach level 5", metal: "silver", art: "star-chalice",
    earned: (p, ctx) => ctx.level >= 5 },
  { id: "level-10", name: "Luminary", goal: "Reach level 10", metal: "gold", art: "star-crown",
    earned: (p, ctx) => ctx.level >= 10 },
  { id: "all-rounder", name: "Full Spectrum", goal: "Play six different games", metal: "silver", art: "prism",
    earned: (p) => (p.unlocked || []).includes("all-rounder") },
  { id: "block-1000", name: "Line Architect", goal: "Score 1,000 in Block Flow", metal: "gold", art: "tower",
    earned: (p) => Number(p.stats?.block?.best || 0) >= 1000 },
  { id: "tile-512", name: "Merge Master", goal: "Reach a 512 tile in 2048", metal: "silver", art: "tiles-gem",
    earned: (p) => Number(p.stats?.["2048"]?.maxTile || 0) >= 512 },
  { id: "tile-1024", name: "Grand Merger", goal: "Reach a 1,024 tile in 2048", metal: "gold", art: "tiles-diamond",
    earned: (p) => Number(p.stats?.["2048"]?.maxTile || 0) >= 1024 },
  { id: "memory-14", name: "Photographic", goal: "Clear Memory Match in 14 moves or fewer", metal: "gold", art: "eye",
    earned: (p) => Boolean(p.stats?.memory?.bestMoves) && Number(p.stats.memory.bestMoves) <= 14 },
  { id: "focus-1000", name: "Locked In", goal: "Score 1,000 in Color Focus", metal: "gold", art: "target",
    earned: (p) => Number(p.stats?.focus?.best || 0) >= 1000 },
  { id: "speed-550", name: "Quick Reflex", goal: "Average 550 ms or faster in Quick Tap", metal: "gold", art: "bolt",
    earned: (p) => Boolean(p.stats?.speed?.bestMs) && Number(p.stats.speed.bestMs) <= 550 },
  { id: "days-30", name: "Month of Mornings", goal: "Train on 30 different days", metal: "silver", art: "moon-calendar",
    earned: (p) => new Set((p.activeDates || []).filter(Boolean)).size >= 30 },
  { id: "balance-50", name: "Balanced Mind", goal: "Raise every skill score to 50 or more", metal: "platinum", art: "orbit",
    earned: (p, ctx) => Object.values(ctx.skills).every((score) => Number(score || 0) >= 50) },
];

export function trophyContext(player) {
  return {
    level: levelFromXp(player?.xp || 0),
    skills: deriveSkillScores(player || {}),
  };
}

// Pure evaluation: returns every trophy with its earned flag resolved
// against the player's real state. Used by the case UI, the Profile
// hub, the celebration watcher, and the tests.
export function evaluateTrophies(player) {
  const ctx = trophyContext(player || {});
  return TROPHIES.map((trophy) => ({ ...trophy, earned: Boolean(trophy.earned(player || {}, ctx)) }));
}

export function earnedTrophyIds(player) {
  return evaluateTrophies(player).filter((trophy) => trophy.earned).map((trophy) => trophy.id);
}

// --- Award records ---------------------------------------------------
// The case remembers WHEN each trophy landed (and whether the player
// has seen it in the case yet) in device-local storage, mirroring the
// celebration unlocks pattern. Records are bookkeeping only — whether
// a trophy is earned always comes from evaluateTrophies on real state.

function safeStorage() {
  try {
    if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  } catch { /* privacy mode / storage disabled */ }
  return null;
}

export function loadTrophyCase() {
  const storage = safeStorage();
  if (!storage) return {};
  try {
    const raw = JSON.parse(storage.getItem(TROPHY_CASE_KEY) || "null");
    return raw && typeof raw === "object" ? raw : {};
  } catch { return {}; }
}

function saveTrophyCase(records) {
  const storage = safeStorage();
  if (!storage) return;
  try { storage.setItem(TROPHY_CASE_KEY, JSON.stringify(records)); } catch { /* best effort */ }
}

// Pure diff — the heart of the award watcher and its tests.
export function diffNewTrophies(earnedIds, records = {}) {
  return (earnedIds || []).filter((id) => !records[id]);
}

export function recordTrophyAwards(ids, date, { seen = false } = {}) {
  if (!ids?.length) return loadTrophyCase();
  const records = loadTrophyCase();
  for (const id of ids) {
    if (!records[id]) records[id] = { date: date || null, seen: Boolean(seen) };
  }
  saveTrophyCase(records);
  return records;
}

export function markTrophyCaseSeen() {
  const records = loadTrophyCase();
  let changed = false;
  for (const id of Object.keys(records)) {
    if (!records[id].seen) { records[id] = { ...records[id], seen: true }; changed = true; }
  }
  if (changed) saveTrophyCase(records);
  return records;
}
