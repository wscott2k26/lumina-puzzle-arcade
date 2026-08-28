export const STORAGE_KEY = "lumina-player-v3";
export const DECK_KEY = "lumina-daily-deck-v2";
export const PLAYER_OWNER_KEY = "lumina-player-owner-v1";

export const GAME_META = {
  block: { name: "Block Flow", path: "/block", skill: "Strategy", icon: "blocks" },
  "2048": { name: "2048", path: "/2048", skill: "Planning", icon: "grid" },
  memory: { name: "Memory Match", path: "/memory", skill: "Memory", icon: "brain" },
  quiz: { name: "Quiz Planet", path: "/quiz", skill: "Knowledge", icon: "bulb" },
};

export const ACHIEVEMENTS = [
  { id: "first-play", title: "First Spark", desc: "Finish your first game", icon: "✨" },
  { id: "all-rounder", title: "Full Spectrum", desc: "Play every Lumina game", icon: "🌈" },
  { id: "streak-3", title: "On a Roll", desc: "Build a 3-day activity streak", icon: "🔥" },
  { id: "streak-7", title: "Week of Light", desc: "Build a 7-day activity streak", icon: "🌟" },
  { id: "daily-clean-sweep", title: "Daily Sweep", desc: "Complete all 3 daily challenges", icon: "🏆" },
  { id: "block-1000", title: "Line Architect", desc: "Score 1,000 in Block Flow", icon: "🧱" },
  { id: "tile-512", title: "Merge Master", desc: "Reach a 512 tile", icon: "🔶" },
  { id: "memory-14", title: "Photographic", desc: "Clear Memory Match in 14 moves or fewer", icon: "🧠" },
  { id: "quiz-700", title: "Bright Mind", desc: "Score 700 in Quiz Planet", icon: "💡" },
  { id: "level-5", title: "Radiant", desc: "Reach level 5", icon: "⚡" },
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
  stats: {
    block: { plays: 0, best: 0 },
    "2048": { plays: 0, best: 0, maxTile: 0 },
    memory: { plays: 0, bestMoves: null },
    quiz: { plays: 0, best: 0 },
  },
  daily: { date: null, completed: [], claimed: false },
};

export function freshPlayer() {
  return JSON.parse(JSON.stringify(EMPTY_PLAYER));
}

function safeStorage() {
  try {
    if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  } catch { /* privacy mode / storage disabled */ }
  return null;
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

export function loadPlayer() {
  const storage = safeStorage();
  if (!storage) return freshPlayer();
  try {
    const raw = JSON.parse(storage.getItem(STORAGE_KEY) || "null");
    if (!raw || typeof raw !== "object") return freshPlayer();
    return {
      ...freshPlayer(),
      ...raw,
      unlocked: Array.isArray(raw.unlocked) ? raw.unlocked : [],
      activeDates: Array.isArray(raw.activeDates) ? raw.activeDates : [],
      stats: {
        block: { ...EMPTY_PLAYER.stats.block, ...(raw.stats?.block || {}) },
        "2048": { ...EMPTY_PLAYER.stats["2048"], ...(raw.stats?.["2048"] || {}) },
        memory: { ...EMPTY_PLAYER.stats.memory, ...(raw.stats?.memory || {}) },
        quiz: { ...EMPTY_PLAYER.stats.quiz, ...(raw.stats?.quiz || {}) },
      },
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

export function mergePlayerProgress(local, cloud) {
  const a = local && typeof local === "object" ? local : freshPlayer();
  const b = cloud && typeof cloud === "object" ? cloud : freshPlayer();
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
  const moves = [a.stats?.memory?.bestMoves, b.stats?.memory?.bestMoves].filter((v) => Number.isFinite(Number(v)) && Number(v) > 0).map(Number);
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
    stats: {
      block: { plays: Math.max(Number(a.stats?.block?.plays || 0), Number(b.stats?.block?.plays || 0)), best: Math.max(Number(a.stats?.block?.best || 0), Number(b.stats?.block?.best || 0)) },
      "2048": { plays: Math.max(Number(a.stats?.["2048"]?.plays || 0), Number(b.stats?.["2048"]?.plays || 0)), best: Math.max(Number(a.stats?.["2048"]?.best || 0), Number(b.stats?.["2048"]?.best || 0)), maxTile: Math.max(Number(a.stats?.["2048"]?.maxTile || 0), Number(b.stats?.["2048"]?.maxTile || 0)) },
      memory: { plays: Math.max(Number(a.stats?.memory?.plays || 0), Number(b.stats?.memory?.plays || 0)), bestMoves: moves.length ? Math.min(...moves) : null },
      quiz: { plays: Math.max(Number(a.stats?.quiz?.plays || 0), Number(b.stats?.quiz?.plays || 0)), best: Math.max(Number(a.stats?.quiz?.best || 0), Number(b.stats?.quiz?.best || 0)) },
    },
    daily: { ...EMPTY_PLAYER.daily, ...(daily || {}) },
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

function rotateGames(date) {
  const games = ["block", "2048", "memory", "quiz"];
  const start = hashString(date) % games.length;
  return [games[start], games[(start + 1) % 4], games[(start + 2) % 4]];
}

function fallbackFor(game, player) {
  if (game === "block") {
    const best = Number(player.stats?.block?.best || 0);
    const target = Math.max(300, Math.min(1200, Math.round((best ? best * 0.72 : 450) / 50) * 50));
    return { game, title: "Build the Glow", subtitle: "Clear clean lines and keep the board breathing.", metric: "score", target };
  }
  if (game === "2048") {
    const max = Number(player.stats?.["2048"]?.maxTile || 0);
    const target = max >= 512 ? 1024 : max >= 256 ? 512 : max >= 128 ? 256 : 128;
    return { game, title: "Merge Momentum", subtitle: "Think two moves ahead and grow one luminous tile.", metric: "maxTile", target };
  }
  if (game === "memory") {
    const best = Number(player.stats?.memory?.bestMoves || 0);
    const target = best ? Math.max(12, Math.min(22, best + 2)) : 20;
    return { game, title: "Perfect Recall", subtitle: "Find every pair with a calm, efficient run.", metric: "maxMoves", target };
  }
  const best = Number(player.stats?.quiz?.best || 0);
  const target = Math.max(400, Math.min(800, Math.round((best ? best * 0.75 : 500) / 50) * 50));
  return { game: "quiz", title: "Knowledge Spark", subtitle: "Stack correct answers and finish with a strong score.", metric: "score", target };
}

function rewardFor(game) {
  return game === "memory" ? { rewardXp: 180, rewardLumens: 18 } : { rewardXp: 160, rewardLumens: 16 };
}

export function buildFallbackChallenges(date, player = EMPTY_PLAYER) {
  return rotateGames(date).map((game, index) => ({
    ...fallbackFor(game, player),
    ...rewardFor(game),
    id: `${date}-${game}-${index + 1}`,
  }));
}

const TARGET_RULES = {
  block: { metric: "score", min: 250, max: 1600 },
  "2048": { metric: "maxTile", values: [128, 256, 512, 1024] },
  memory: { metric: "maxMoves", min: 12, max: 24 },
  quiz: { metric: "score", min: 350, max: 850 },
};

export function validateChallenges(items, date) {
  if (!Array.isArray(items) || items.length !== 3) return null;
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
