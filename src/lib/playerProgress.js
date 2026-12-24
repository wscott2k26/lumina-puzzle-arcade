import { pickCopy } from "./dailyCopy.js";
import { steerTarget } from "./adaptive.js";

export const STORAGE_KEY = "lumina-player-v3";
export const DECK_KEY = "lumina-daily-deck-v3";
export const PLAYER_OWNER_KEY = "lumina-player-owner-v1";

export const GAME_META = {
  block: { name: "Block Flow", path: "/block", skill: "Logic", icon: "blocks" },
  "2048": { name: "2048", path: "/2048", skill: "Logic", icon: "grid" },
  memory: { name: "Memory Match", path: "/memory", skill: "Memory", icon: "brain" },
  quiz: { name: "Quiz Planet", path: "/quiz", skill: "Knowledge", icon: "bulb" },
  focus: { name: "Color Focus", path: "/focus", skill: "Focus", icon: "target" },
  speed: { name: "Quick Tap", path: "/speed", skill: "Speed", icon: "zap" },
  math: { name: "Math Sprint", path: "/math", skill: "Math", icon: "calculator" },
  word: { name: "Word Spark", path: "/word", skill: "Words", icon: "letters" },
  tiles: { name: "Tile Calm", path: "/tiles", skill: "Memory", icon: "tiles" },
  eyes: { name: "Sharp Eyes", path: "/eyes", skill: "Observation", icon: "eye" },
};

export const TRAINING_GAME_KEYS = Object.keys(GAME_META);

export const SKILL_META = [
  { key: "memory", label: "Memory" },
  { key: "focus", label: "Focus" },
  { key: "speed", label: "Speed" },
  { key: "math", label: "Math" },
  { key: "logic", label: "Logic" },
  { key: "words", label: "Words" },
  { key: "observation", label: "Observation" },
];

export const ACHIEVEMENTS = [
  { id: "first-play", title: "First Light", desc: "Finish your first game", icon: "✨" },
  { id: "all-rounder", title: "Full Spectrum", desc: "Play six different Lumina games", icon: "🌈" },
  { id: "streak-3", title: "On a Roll", desc: "Build a 3-day activity streak", icon: "🔥" },
  { id: "streak-7", title: "Week of Light", desc: "Build a 7-day activity streak", icon: "🌟" },
  { id: "daily-clean-sweep", title: "Daily Sweep", desc: "Complete the full daily workout", icon: "🏆" },
  { id: "block-1000", title: "Line Architect", desc: "Score 1,000 in Block Flow", icon: "🧱" },
  { id: "tile-512", title: "Merge Master", desc: "Reach a 512 tile", icon: "🔶" },
  { id: "memory-14", title: "Photographic", desc: "Clear Memory Match in 14 moves or fewer", icon: "🧠" },
  { id: "focus-1000", title: "Locked In", desc: "Score 1,000 in Color Focus", icon: "🎯" },
  { id: "speed-550", title: "Quick Reflex", desc: "Average 550 ms or faster in Quick Tap", icon: "⚡" },
  { id: "level-5", title: "Radiant", desc: "Reach level 5", icon: "💫" },
];

const EMPTY_PLAYER = {
  xp: 0,
  lumens: 0,
  streak: 0,
  lastActiveDate: null,
  activeDates: [],
  totalGames: 0,
  wins: 0,
  unlocked: [],
  settings: {
    comfortMode: false,
    theme: "midnight",
    coach: null,
  },
  lab: { date: null, played: [] },
  stats: {
    block: { plays: 0, best: 0 },
    "2048": { plays: 0, best: 0, maxTile: 0 },
    memory: { plays: 0, bestMoves: null },
    quiz: { plays: 0, best: 0 },
    focus: { plays: 0, best: 0, accuracy: 0 },
    speed: { plays: 0, best: 0, bestMs: null },
    math: { plays: 0, best: 0, accuracy: 0 },
    word: { plays: 0, best: 0, accuracy: 0 },
    tiles: { plays: 0, best: 0, level: 0 },
    eyes: { plays: 0, best: 0, accuracy: 0 },
  },
  daily: { date: null, completed: [], claimed: false },
  // Fresh Forever ledger: which puzzle instances and bank items this
  // player has already been served, so nothing repeats until a bank
  // honestly cycles. seedKey is the player's half of the instance
  // seed (date + player + game) — generated once, synced with the
  // profile so a signed-in player's devices generate the same day.
  freshness: {
    seedKey: null,
    seen: {},
    bankSeen: {},
    bankCycle: {},
  },
  // Adaptive difficulty: per-skill Glicko-lite ratings (θ + RD),
  // the date each game last counted toward a rating (first attempt
  // of the day only — replays can't farm it), and Tile Calm's
  // now-two-way level step.
  adapt: {
    skills: {},
    ratedOn: {},
    tilesLevel: null,
    tilesMisses: 0,
  },
  retention: {
    shields: 1,
    shieldWeek: null,
    shieldUsedDate: null,
    day2BonusFor: null,
    day2BonusClaimed: false,
    reviewLastAsked: null,
    reviewSnoozedUntil: null,
    giftClaimedDate: null,
    weeklyClaimedWeek: null,
  },
};

export const MAX_STREAK_SHIELDS = 3;
export const STREAK_SHIELD_COST = 150;

export function freshPlayer() {
  return JSON.parse(JSON.stringify(EMPTY_PLAYER));
}

function safeStorage() {
  try {
    if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  } catch { /* privacy mode / storage disabled */ }
  return null;
}

function clamp(value, min = 0, max = 100) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.min(max, Math.max(min, number));
}

function normalizedBest(value, ceiling) {
  return Math.round(clamp((Number(value || 0) / ceiling) * 100, 0, 100));
}

export function loadPlayerOwner() {
  const storage = safeStorage();
  if (!storage) return "guest";
  try { return storage.getItem(PLAYER_OWNER_KEY) || "guest"; } catch { return "guest"; }
}

export function savePlayerOwner(owner = "guest") {
  const storage = safeStorage();
  if (!storage) return;
  try { storage.setItem(PLAYER_OWNER_KEY, String(owner || "guest")); } catch { /* best effort */ }
}

export function clearLocalProgress({ clearDeck = true } = {}) {
  const storage = safeStorage();
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY);
    storage.removeItem(PLAYER_OWNER_KEY);
    if (clearDeck) storage.removeItem(DECK_KEY);
  } catch { /* best effort */ }
}

export function clearDeck() {
  const storage = safeStorage();
  if (!storage) return;
  try { storage.removeItem(DECK_KEY); } catch { /* best effort */ }
}

export function todayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function dayDiff(from, to) {
  if (!from || !to) return Infinity;
  const parse = (value) => {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d, 12).getTime();
  };
  return Math.round((parse(to) - parse(from)) / 86400000);
}

export function addDaysKey(dateKey, days = 1) {
  if (!dateKey) return null;
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12);
  date.setDate(date.getDate() + days);
  return todayKey(date);
}

// Monday (YYYY-MM-DD) of the week containing dateKey — the Streak Shield refill anchor.
export function mondayKey(dateKey) {
  if (!dateKey) return null;
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12);
  const dow = date.getDay(); // 0 = Sunday
  const back = dow === 0 ? 6 : dow - 1;
  date.setDate(date.getDate() - back);
  return todayKey(date);
}

function retentionOf(player) {
  return { ...EMPTY_PLAYER.retention, ...(player?.retention || {}) };
}

// Weekly shield refill: at the start of a new week (Monday), the player holds
// at least one Streak Shield. Shields are never taken away by the refill.
export function ensureShieldWeek(retention, date) {
  const current = { ...EMPTY_PLAYER.retention, ...(retention || {}) };
  const week = mondayKey(date);
  if (!week || current.shieldWeek === week) return current;
  return {
    ...current,
    shieldWeek: week,
    shields: Math.min(MAX_STREAK_SHIELDS, Math.max(1, Number(current.shields || 0))),
  };
}

// Streak outcome when the player is active on `date`.
// - Same day: unchanged. Yesterday: +1. One missed day: a Streak Shield is
//   auto-consumed (if held) and the streak survives; otherwise it resets.
// - Longer gaps always reset.
export function streakForActivity(player, date) {
  const streak = Math.max(0, Number(player?.streak || 0));
  if (!player?.lastActiveDate || player.lastActiveDate === date) {
    return { streak: Math.max(1, streak), shieldConsumed: false };
  }
  const diff = dayDiff(player.lastActiveDate, date);
  if (diff === 1) return { streak: Math.max(1, streak + 1), shieldConsumed: false };
  if (diff === 2 && Number(retentionOf(player).shields || 0) > 0) {
    return { streak: Math.max(1, streak + 1), shieldConsumed: true };
  }
  return { streak: 1, shieldConsumed: false };
}

// Evening nudge state: played yesterday, not yet today, streak worth saving.
export function streakAtRisk(player, date, hour = new Date().getHours()) {
  if (!player?.lastActiveDate || player.lastActiveDate === date) return false;
  if (Number(player.streak || 0) < 2) return false;
  if (dayDiff(player.lastActiveDate, date) !== 1) return false;
  return hour >= 17;
}

export function isFirstSessionPlayer(player) {
  if (!player || Number(player.totalGames || 0) > 0) return false;
  return Object.values(player.stats || {}).every((stat) => Number(stat?.plays || 0) === 0);
}

const LEVEL_CEILINGS = { block: 1400, quiz: 850, focus: 1500, speed: 1200, math: 1600, word: 1400, tiles: 1800, eyes: 2000 };

// Visible per-game level: grows with plays and proven bests.
// Deterministic and derived — no extra stored state to drift out of sync.
export function gameLevelFor(player, game) {
  const stat = player?.stats?.[game] || {};
  const plays = Number(stat.plays || 0);
  let level = 1 + Math.floor(plays / 4);
  if (game === "memory") {
    if (stat.bestMoves) level += stat.bestMoves <= 16 ? 2 : 1;
  } else if (game === "2048") {
    const max = Number(stat.maxTile || 0);
    level += max >= 512 ? 3 : max >= 256 ? 2 : max >= 128 ? 1 : 0;
  } else if (game === "tiles") {
    level = Math.max(level, Number(stat.level || 0));
  } else {
    const ceiling = LEVEL_CEILINGS[game] || 1400;
    const ratio = Number(stat.best || 0) / ceiling;
    level += ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : ratio >= 0.35 ? 1 : 0;
  }
  return Math.max(1, Math.min(50, level));
}

// One themed day per week gives the streak a weekly rhythm.
// Sunday is Memory Day: the deck is weighted to the two memory games.
export function dailyTheme(date) {
  if (!date) return null;
  const [y, m, d] = date.split("-").map(Number);
  const dow = new Date(y, m - 1, d, 12).getDay();
  if (dow === 0) return { id: "memory-day", name: "Memory Day", skill: "Memory", games: ["memory", "tiles"] };
  return null;
}

export function levelFromXp(xp = 0) {
  const value = Math.max(0, Number(xp) || 0);
  let level = 1;
  let remaining = value;
  while (remaining >= level * 500) {
    remaining -= level * 500;
    level += 1;
  }
  return level;
}

// Workout difficulty tier — deterministic, derived from the player's
// overall level, and VISIBLE to the player ("Day 12 · Tier 3 challenges").
// Tier 1 is the gentle on-ramp; each tier raises daily-workout targets a
// step inside the same legal bands the deck validator enforces, so the
// workout honestly gets harder as the player grows. Per-game levels and
// personal bests already scale individual targets (see fallbackFor);
// the tier is the workout-wide progression layered on top.
export function workoutTierFor(player) {
  const level = levelFromXp(player?.xp || 0);
  if (level >= 12) return 5;
  if (level >= 8) return 4;
  if (level >= 5) return 3;
  if (level >= 3) return 2;
  return 1;
}

export function workoutTierFactor(player) {
  return 1 + (workoutTierFor(player) - 1) * 0.07;
}

// Distinct days the player has actually trained — the "Day N" in the
// tier label. Derived from the recorded activity dates, never invented.
export function workoutDayCount(player) {
  return new Set((player?.activeDates || []).filter(Boolean)).size;
}

export function xpIntoLevel(xp = 0) {
  const value = Math.max(0, Number(xp) || 0);
  let level = 1;
  let remaining = value;
  while (remaining >= level * 500) {
    remaining -= level * 500;
    level += 1;
  }
  const needed = level * 500;
  return { current: remaining, needed, percent: Math.min(100, Math.round((remaining / needed) * 100)) };
}

function laterDate(a, b) {
  const values = [a, b].filter(Boolean).sort();
  return values.length ? values[values.length - 1] : null;
}

export function mergeRetention(a = {}, b = {}) {
  const left = { ...EMPTY_PLAYER.retention, ...(a || {}) };
  const right = { ...EMPTY_PLAYER.retention, ...(b || {}) };
  return {
    shields: Math.max(Number(left.shields || 0), Number(right.shields || 0)),
    shieldWeek: laterDate(left.shieldWeek, right.shieldWeek),
    shieldUsedDate: laterDate(left.shieldUsedDate, right.shieldUsedDate),
    day2BonusFor: laterDate(left.day2BonusFor, right.day2BonusFor),
    day2BonusClaimed: Boolean(left.day2BonusClaimed || right.day2BonusClaimed),
    reviewLastAsked: laterDate(left.reviewLastAsked, right.reviewLastAsked),
    reviewSnoozedUntil: laterDate(left.reviewSnoozedUntil, right.reviewSnoozedUntil),
    giftClaimedDate: laterDate(left.giftClaimedDate, right.giftClaimedDate),
    weeklyClaimedWeek: laterDate(left.weeklyClaimedWeek, right.weeklyClaimedWeek),
  };
}

const SEEN_CAP = 1500;

function mergeSeenMap(a = {}, b = {}) {
  const out = {};
  const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
  for (const key of keys) {
    const union = [...new Set([...(a?.[key] || []), ...(b?.[key] || [])])];
    out[key] = union.slice(-SEEN_CAP);
  }
  return out;
}

// Freshness merge: served-history is a union (a puzzle seen on either
// device counts as seen), bank cycles take the max, and the seed key
// survives from whichever side has one (local wins ties so the
// device in hand keeps generating its established stream).
export function mergeFreshness(a = {}, b = {}) {
  const left = { ...EMPTY_PLAYER.freshness, ...(a || {}) };
  const right = { ...EMPTY_PLAYER.freshness, ...(b || {}) };
  const bankCycle = {};
  for (const key of new Set([...Object.keys(left.bankCycle || {}), ...Object.keys(right.bankCycle || {})])) {
    bankCycle[key] = Math.max(Number(left.bankCycle?.[key] || 0), Number(right.bankCycle?.[key] || 0));
  }
  return {
    seedKey: left.seedKey || right.seedKey || null,
    seen: mergeSeenMap(left.seen, right.seen),
    bankSeen: mergeSeenMap(left.bankSeen, right.bankSeen),
    bankCycle,
  };
}

// Adapt merge: per skill keep the more certain rating (lower RD —
// it carries more played evidence); per game keep the later
// first-attempt date; Tile Calm follows the side that rated tiles
// most recently, falling back to the higher step.
export function mergeAdapt(a = {}, b = {}) {
  const left = { ...EMPTY_PLAYER.adapt, ...(a || {}) };
  const right = { ...EMPTY_PLAYER.adapt, ...(b || {}) };
  const skills = {};
  for (const key of new Set([...Object.keys(left.skills || {}), ...Object.keys(right.skills || {})])) {
    const l = left.skills?.[key];
    const r = right.skills?.[key];
    if (l && r) skills[key] = Number(r.rd ?? 350) < Number(l.rd ?? 350) ? r : l;
    else skills[key] = l || r;
  }
  const ratedOn = {};
  for (const key of new Set([...Object.keys(left.ratedOn || {}), ...Object.keys(right.ratedOn || {})])) {
    ratedOn[key] = laterDate(left.ratedOn?.[key], right.ratedOn?.[key]);
  }
  const tilesSide = String(ratedOn.tiles || "") > String(left.ratedOn?.tiles || "") ? right : left;
  return {
    skills,
    ratedOn,
    tilesLevel: tilesSide.tilesLevel ?? left.tilesLevel ?? right.tilesLevel ?? null,
    tilesMisses: Math.max(Number(left.tilesMisses || 0), Number(right.tilesMisses || 0)),
  };
}

// Skill Lab daily state: keep whichever side has the later date; union the
// played-drill lists when both sides are from the same day.
function mergeLab(a, b) {
  const left = { date: a?.date || null, played: Array.isArray(a?.played) ? a.played : [] };
  const right = { date: b?.date || null, played: Array.isArray(b?.played) ? b.played : [] };
  if (left.date && left.date === right.date) {
    return { date: left.date, played: [...new Set([...left.played, ...right.played])] };
  }
  return String(left.date || "") >= String(right.date || "") ? left : right;
}

function mergeStats(raw = {}) {
  return {
    block: { ...EMPTY_PLAYER.stats.block, ...(raw.block || {}) },
    "2048": { ...EMPTY_PLAYER.stats["2048"], ...(raw["2048"] || {}) },
    memory: { ...EMPTY_PLAYER.stats.memory, ...(raw.memory || {}) },
    quiz: { ...EMPTY_PLAYER.stats.quiz, ...(raw.quiz || {}) },
    focus: { ...EMPTY_PLAYER.stats.focus, ...(raw.focus || {}) },
    speed: { ...EMPTY_PLAYER.stats.speed, ...(raw.speed || {}) },
    math: { ...EMPTY_PLAYER.stats.math, ...(raw.math || {}) },
    word: { ...EMPTY_PLAYER.stats.word, ...(raw.word || {}) },
    tiles: { ...EMPTY_PLAYER.stats.tiles, ...(raw.tiles || {}) },
    eyes: { ...EMPTY_PLAYER.stats.eyes, ...(raw.eyes || {}) },
  };
}

export function loadPlayer() {
  const storage = safeStorage();
  if (!storage) return freshPlayer();
  try {
    const raw = JSON.parse(storage.getItem(STORAGE_KEY) || "null");
    if (!raw || typeof raw !== "object") return freshPlayer();
    return {
      ...freshPlayer(),
      ...raw,
      settings: { ...EMPTY_PLAYER.settings, ...(raw.settings || {}) },
      retention: { ...EMPTY_PLAYER.retention, ...(raw.retention || {}) },
      freshness: mergeFreshness(raw.freshness, {}),
      adapt: mergeAdapt(raw.adapt, {}),
      unlocked: Array.isArray(raw.unlocked) ? raw.unlocked : [],
      activeDates: Array.isArray(raw.activeDates) ? raw.activeDates : [],
      lab: {
        date: typeof raw.lab?.date === "string" ? raw.lab.date : null,
        played: Array.isArray(raw.lab?.played) ? [...new Set(raw.lab.played.filter((slug) => typeof slug === "string"))] : [],
      },
      stats: mergeStats(raw.stats),
      daily: { ...EMPTY_PLAYER.daily, ...(raw.daily || {}), completed: Array.isArray(raw.daily?.completed) ? raw.daily.completed : [] },
    };
  } catch {
    return freshPlayer();
  }
}

export function savePlayer(player) {
  const storage = safeStorage();
  if (!storage) return;
  try { storage.setItem(STORAGE_KEY, JSON.stringify(player)); } catch { /* best-effort local progress */ }
}

function bestLow(a, b) {
  const values = [a, b].filter((value) => Number.isFinite(Number(value)) && Number(value) > 0).map(Number);
  return values.length ? Math.min(...values) : null;
}

function statHigh(a, b, key) {
  return Math.max(Number(a?.[key] || 0), Number(b?.[key] || 0));
}

export function mergePlayerProgress(local, cloud) {
  const a = { ...freshPlayer(), ...(local || {}), stats: mergeStats(local?.stats), settings: { ...EMPTY_PLAYER.settings, ...(local?.settings || {}) } };
  const b = { ...freshPlayer(), ...(cloud || {}), stats: mergeStats(cloud?.stats), settings: { ...EMPTY_PLAYER.settings, ...(cloud?.settings || {}) } };
  const dates = [...new Set([...(a.activeDates || []), ...(b.activeDates || [])])].filter(Boolean).sort().slice(-120);
  const aDaily = a.daily || EMPTY_PLAYER.daily;
  const bDaily = b.daily || EMPTY_PLAYER.daily;
  let daily;
  if (aDaily.date && aDaily.date === bDaily.date) {
    daily = {
      date: aDaily.date,
      completed: [...new Set([...(aDaily.completed || []), ...(bDaily.completed || [])])],
      claimed: Boolean(aDaily.claimed || bDaily.claimed),
    };
  } else {
    daily = String(aDaily.date || "") >= String(bDaily.date || "") ? aDaily : bDaily;
  }
  return {
    ...freshPlayer(),
    xp: Math.max(Number(a.xp || 0), Number(b.xp || 0)),
    lumens: Math.max(Number(a.lumens || 0), Number(b.lumens || 0)),
    streak: Math.max(Number(a.streak || 0), Number(b.streak || 0)),
    lastActiveDate: [a.lastActiveDate, b.lastActiveDate].filter(Boolean).sort().at(-1) || null,
    activeDates: dates,
    totalGames: Math.max(Number(a.totalGames || 0), Number(b.totalGames || 0)),
    wins: Math.max(Number(a.wins || 0), Number(b.wins || 0)),
    unlocked: [...new Set([...(a.unlocked || []), ...(b.unlocked || [])])],
    settings: {
      comfortMode: Boolean(a.settings?.comfortMode || b.settings?.comfortMode),
      theme: a.settings?.theme || b.settings?.theme || "midnight",
      coach: a.settings?.coach || b.settings?.coach || null,
    },
    lab: mergeLab(a.lab, b.lab),
    retention: mergeRetention(a.retention, b.retention),
    freshness: mergeFreshness(a.freshness, b.freshness),
    adapt: mergeAdapt(a.adapt, b.adapt),
    stats: {
      block: { plays: statHigh(a.stats.block, b.stats.block, "plays"), best: statHigh(a.stats.block, b.stats.block, "best") },
      "2048": { plays: statHigh(a.stats["2048"], b.stats["2048"], "plays"), best: statHigh(a.stats["2048"], b.stats["2048"], "best"), maxTile: statHigh(a.stats["2048"], b.stats["2048"], "maxTile") },
      memory: { plays: statHigh(a.stats.memory, b.stats.memory, "plays"), bestMoves: bestLow(a.stats.memory.bestMoves, b.stats.memory.bestMoves) },
      quiz: { plays: statHigh(a.stats.quiz, b.stats.quiz, "plays"), best: statHigh(a.stats.quiz, b.stats.quiz, "best") },
      focus: { plays: statHigh(a.stats.focus, b.stats.focus, "plays"), best: statHigh(a.stats.focus, b.stats.focus, "best"), accuracy: statHigh(a.stats.focus, b.stats.focus, "accuracy") },
      speed: { plays: statHigh(a.stats.speed, b.stats.speed, "plays"), best: statHigh(a.stats.speed, b.stats.speed, "best"), bestMs: bestLow(a.stats.speed.bestMs, b.stats.speed.bestMs) },
      math: { plays: statHigh(a.stats.math, b.stats.math, "plays"), best: statHigh(a.stats.math, b.stats.math, "best"), accuracy: statHigh(a.stats.math, b.stats.math, "accuracy") },
      word: { plays: statHigh(a.stats.word, b.stats.word, "plays"), best: statHigh(a.stats.word, b.stats.word, "best"), accuracy: statHigh(a.stats.word, b.stats.word, "accuracy") },
      tiles: { plays: statHigh(a.stats.tiles, b.stats.tiles, "plays"), best: statHigh(a.stats.tiles, b.stats.tiles, "best"), level: statHigh(a.stats.tiles, b.stats.tiles, "level") },
      eyes: { plays: statHigh(a.stats.eyes, b.stats.eyes, "plays"), best: statHigh(a.stats.eyes, b.stats.eyes, "best"), accuracy: statHigh(a.stats.eyes, b.stats.eyes, "accuracy") },
    },
    daily: { ...EMPTY_PLAYER.daily, ...(daily || {}) },
  };
}

export function deriveSkillScores(player = EMPTY_PLAYER) {
  const s = mergeStats(player.stats);
  const memoryMoves = Number(s.memory.bestMoves || 0);
  const memoryFromMatch = memoryMoves ? Math.round(clamp((28 - memoryMoves) * 6.25, 10, 100)) : 0;
  const memoryFromTiles = normalizedBest(s.tiles.best, 1400);
  const focusScore = Math.round(clamp((normalizedBest(s.focus.best, 1400) * .7) + (clamp(s.focus.accuracy, 0, 100) * .3)));
  const speedMs = Number(s.speed.bestMs || 0);
  const speedFromMs = speedMs ? Math.round(clamp((1200 - speedMs) / 9, 5, 100)) : 0;
  const speedScore = Math.max(speedFromMs, normalizedBest(s.speed.best, 1200));
  const mathScore = Math.round(clamp((normalizedBest(s.math.best, 1400) * .75) + (clamp(s.math.accuracy, 0, 100) * .25)));
  const logicFromBlocks = normalizedBest(s.block.best, 1400);
  const logicFrom2048 = Math.round(clamp(Math.log2(Number(s?.["2048"]?.maxTile || 1)) * 9, 0, 100));
  const logicScore = Math.max(logicFromBlocks, logicFrom2048);
  const wordScore = Math.round(clamp((normalizedBest(s.word.best, 1200) * .75) + (clamp(s.word.accuracy, 0, 100) * .25)));
  const observationScore = Math.round(clamp((normalizedBest(s.eyes.best, 2000) * .7) + (clamp(s.eyes.accuracy, 0, 100) * .3)));
  return {
    memory: Math.max(memoryFromMatch, memoryFromTiles),
    focus: focusScore,
    speed: speedScore,
    math: mathScore,
    logic: logicScore,
    words: wordScore,
    observation: observationScore,
  };
}

export function weakestSkills(player) {
  const scores = deriveSkillScores(player);
  return SKILL_META.map((skill) => ({ ...skill, score: scores[skill.key] || 0 })).sort((a, b) => a.score - b.score);
}

export function buildLocalInsights(player = EMPTY_PLAYER) {
  const ordered = weakestSkills(player);
  const strongest = [...ordered].sort((a, b) => b.score - a.score)[0];
  const focus = ordered[0];
  const played = Number(player.totalGames || 0);
  if (!played) {
    return {
      headline: "Build your baseline",
      summary: "Play a few short sessions so Lumina can shape tomorrow’s workout around your actual game performance.",
      focusSkill: focus.label,
      notes: ["Start with Memory, Focus, and Speed", "Short consistent sessions beat marathon sessions", "Comfort Mode can make every game larger and calmer"],
    };
  }
  return {
    headline: `${strongest.label} is leading your board`,
    summary: `Your current game results are strongest in ${strongest.label.toLowerCase()}. Lumina will lean a little more into ${focus.label.toLowerCase()} while keeping the mix balanced.`,
    focusSkill: focus.label,
    notes: [
      `${focus.label} is your best next training target`,
      `${strongest.label} is currently your strongest measured game area`,
      `${Number(player.streak || 0)} day streak · ${played} total games logged`,
    ],
  };
}

function hashString(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const SKILL_GAMES = {
  memory: ["memory", "tiles"],
  focus: ["focus"],
  speed: ["speed"],
  math: ["math"],
  logic: ["block", "2048"],
  words: ["word", "quiz"],
  observation: ["eyes"],
};

function pickWorkoutGames(date, player) {
  const seed = hashString(date);
  const selected = [];
  const theme = dailyTheme(date);
  if (theme) {
    for (const game of theme.games) {
      if (!selected.includes(game) && selected.length < 5) selected.push(game);
    }
  }
  const skills = weakestSkills(player);
  for (let i = 0; i < skills.length && selected.length < 5; i += 1) {
    const pool = SKILL_GAMES[skills[i].key] || [];
    const game = pool[(seed + i) % pool.length];
    if (game && !selected.includes(game)) selected.push(game);
  }
  const rotation = TRAINING_GAME_KEYS.slice().sort((a, b) => hashString(`${date}-${a}`) - hashString(`${date}-${b}`));
  for (const game of rotation) {
    if (selected.length >= 5) break;
    if (!selected.includes(game)) selected.push(game);
  }
  return selected;
}

function fallbackFor(game, player, date) {
  const copy = pickCopy(game, date);
  const gentle = isFirstSessionPlayer(player);
  const level = gameLevelFor(player, game);
  // Per-game level visibly raises the bar: up to +45% on score targets.
  const levelFactor = 1 + Math.min(0.45, Math.max(0, level - 1) * 0.06);
  // Workout tier raises the whole deck a step at a time (up to +28%),
  // still clamped inside each game's legal band below.
  const tier = workoutTierFor(player);
  const tierFactor = workoutTierFactor(player);
  const band = (raw, min, max) => {
    const scaled = raw * levelFactor * tierFactor * (gentle ? 0.6 : 1);
    return Math.max(min, Math.min(max, Math.round(scaled / 50) * 50));
  };
  if (game === "block") {
    const best = Number(player.stats?.block?.best || 0);
    const target = steerTarget(game, band(best ? best * 0.72 : 450, 250, 1600), player);
    return { game, title: copy.title, subtitle: copy.subtitle, metric: "score", target };
  }
  if (game === "2048") {
    const max = Number(player.stats?.["2048"]?.maxTile || 0);
    let target = max >= 512 ? 1024 : max >= 256 ? 512 : max >= 128 ? 256 : 128;
    if (!gentle && (level >= 6 || tier >= 4) && target < 512) target = 512;
    return { game, title: copy.title, subtitle: copy.subtitle, metric: "maxTile", target };
  }
  if (game === "memory") {
    const best = Number(player.stats?.memory?.bestMoves || 0);
    let target = best ? Math.max(12, Math.min(24, best + 2)) : 20;
    // Higher level = fewer allowed moves; first session gets the friendliest cap.
    // Higher workout tiers shave one more move per tier past the first.
    target = gentle ? 24 : Math.max(12, target - Math.floor(Math.max(0, level - 1) / 3) - (tier - 1));
    target = steerTarget(game, target, player);
    return { game, title: copy.title, subtitle: copy.subtitle, metric: "maxMoves", target };
  }
  if (game === "quiz") {
    const best = Number(player.stats?.quiz?.best || 0);
    const target = steerTarget(game, band(best ? best * 0.72 : 500, 350, 850), player);
    return { game, title: copy.title, subtitle: copy.subtitle, metric: "score", target };
  }
  const config = {
    focus: { base: 650, max: 1500 },
    speed: { base: 650, max: 1200 },
    math: { base: 700, max: 1600 },
    word: { base: 600, max: 1400 },
    tiles: { base: 600, max: 1800 },
    eyes: { base: 800, max: 2000 },
  }[game];
  const best = Number(player.stats?.[game]?.best || 0);
  const target = steerTarget(game, band(best ? best * 0.75 : config.base, 300, config.max), player);
  return { game, title: copy.title, subtitle: copy.subtitle, metric: "score", target };
}

function rewardFor(game) {
  if (game === "memory" || game === "tiles") return { rewardXp: 180, rewardLumens: 18 };
  return { rewardXp: 160, rewardLumens: 16 };
}

export function buildFallbackChallenges(date, player = EMPTY_PLAYER) {
  return pickWorkoutGames(date, player).map((game, index) => ({
    ...fallbackFor(game, player, date),
    ...rewardFor(game),
    id: `${date}-${game}-${index + 1}`,
  }));
}

const TARGET_RULES = {
  block: { metric: "score", min: 250, max: 1600 },
  "2048": { metric: "maxTile", values: [128, 256, 512, 1024] },
  memory: { metric: "maxMoves", min: 12, max: 24 },
  quiz: { metric: "score", min: 350, max: 850 },
  focus: { metric: "score", min: 300, max: 1600 },
  speed: { metric: "score", min: 300, max: 1300 },
  math: { metric: "score", min: 300, max: 1800 },
  word: { metric: "score", min: 300, max: 1500 },
  tiles: { metric: "score", min: 300, max: 2000 },
  eyes: { metric: "score", min: 300, max: 2000 },
};

export function validateChallenges(items, date) {
  if (!Array.isArray(items) || items.length !== 5) return null;
  const seen = new Set();
  const cleaned = [];
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i] || {};
    const rule = TARGET_RULES[item.game];
    if (!rule || seen.has(item.game) || item.metric !== rule.metric) return null;
    const target = Number(item.target);
    if (!Number.isFinite(target)) return null;
    if (rule.values && !rule.values.includes(target)) return null;
    if (!rule.values && (target < rule.min || target > rule.max)) return null;
    seen.add(item.game);
    cleaned.push({
      id: `${date}-${item.game}-${i + 1}`,
      game: item.game,
      title: String(item.title || GAME_META[item.game].name).slice(0, 48),
      subtitle: String(item.subtitle || "A fresh daily challenge is ready.").slice(0, 110),
      metric: item.metric,
      target,
      ...rewardFor(item.game),
    });
  }
  return cleaned;
}

export function loadDeck(date) {
  const storage = safeStorage();
  if (!storage) return null;
  try {
    const raw = JSON.parse(storage.getItem(DECK_KEY) || "null");
    if (!raw || raw.date !== date) return null;
    const challenges = validateChallenges(raw.challenges, date);
    return challenges ? { source: raw.source === "ai" ? "ai" : "local", challenges } : null;
  } catch { return null; }
}

export function saveDeck(date, source, challenges) {
  const storage = safeStorage();
  if (!storage) return;
  try { storage.setItem(DECK_KEY, JSON.stringify({ date, source, challenges })); } catch { /* best effort */ }
}

export function formatGoal(challenge) {
  if (!challenge) return "";
  if (challenge.metric === "maxMoves") return `Finish in ${challenge.target} moves or fewer`;
  if (challenge.metric === "maxTile") return `Reach the ${challenge.target} tile`;
  return `Score ${Number(challenge.target).toLocaleString()}+`;
}

export function challengePassed(challenge, result = {}) {
  if (!challenge) return false;
  if (challenge.metric === "maxMoves") return Number(result.moves) > 0 && Number(result.moves) <= challenge.target;
  if (challenge.metric === "maxTile") return Number(result.maxTile) >= challenge.target;
  return Number(result.score) >= challenge.target;
}
