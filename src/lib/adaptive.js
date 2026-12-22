// adaptive.js — Fresh Forever + Adaptive Difficulty core.
//
// Pure functions only (no storage, no React), so every behavior here is
// unit-testable and reproducible: same inputs → same outputs, always.
//
// Design (from ~/workspace/lumina-algorithm-research/RESEARCH.md §4):
// - Two-layer seeds: a shared daySeed gives the day its identity; a
//   per-player instanceSeed (player key + date + game) makes the day's
//   puzzles deterministic within the day and different across days.
// - Every generator is a pure function of (instanceSeed, ledger state):
//   it draws from the seeded stream, skipping anything whose fingerprint
//   is already in the player's no-repeat ledger. Reopening mid-run
//   reproduces the same puzzles; finishing a run advances the ledger,
//   so the next run draws fresh ones.
// - Difficulty: per-skill Glicko-lite rating (θ + RD) updated from
//   FIRST-ATTEMPT session outcomes only, steering targets toward an
//   expected success of ≈ 0.80, plus a within-session block staircase.

// ---------------------------------------------------------------- seeds

// FNV-1a 32-bit — same family the deck builder already uses.
export function hashSeed(value) {
  const text = String(value ?? "");
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// mulberry32 — small, fast, deterministic PRNG (not cryptographic; it
// doesn't need to be — it shuffles puzzles, not secrets).
export function mulberry32(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngFromString(value) {
  return mulberry32(hashSeed(value));
}

// Shared layer: identical for every player on a given local date.
export function daySeed(dateKey) {
  return hashSeed(`lumina|${dateKey}`);
}

// Instance layer: this player's puzzles for this game on this date.
export function instanceSeed(playerKey, dateKey, gameId) {
  return hashSeed(`${playerKey || "guest"}|${dateKey}|${gameId}`);
}

export function rngFor(playerKey, dateKey, gameId) {
  return mulberry32(instanceSeed(playerKey, dateKey, gameId));
}

export function shuffleSeeded(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function pickSeeded(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function intSeeded(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

// ---------------------------------------------------------- fingerprints

// A served puzzle instance is identified by the hash of its defining
// content (operands, sequence, stimulus list, bank id…) — not by its
// seed — so two seeds producing the identical puzzle still dedupe.
export function fingerprint(gameId, encoding) {
  const h1 = hashSeed(`${gameId}|${encoding}`);
  const h2 = hashSeed(`${encoding}|${gameId}|fp`);
  return `${h1.toString(16).padStart(8, "0")}${h2.toString(16).padStart(8, "0")}`;
}

// --------------------------------------------------------- bank selection

// Pick `count` items from a finite bank, excluding everything in
// seenIds until the bank cycles. When the unseen remainder is too
// small, the oldest-served items fill the gap (a new cycle begins) —
// repeats are impossible before that honest exhaustion point.
// Pure: returns the picks and the ids served, in serve order.
export function selectFromBank({ items, idOf, seenIds = [], count, rng }) {
  const seen = new Set(seenIds);
  const unseen = items.filter((item) => !seen.has(idOf(item)));
  let picked;
  let cycled = false;
  if (unseen.length >= count) {
    picked = shuffleSeeded(rng, unseen).slice(0, count);
  } else {
    cycled = unseen.length < items.length;
    const oldestFirst = [...seenIds]
      .map((id) => items.find((item) => idOf(item) === id))
      .filter(Boolean);
    picked = [...shuffleSeeded(rng, unseen), ...oldestFirst].slice(0, count);
  }
  return { picked, servedIds: picked.map(idOf), cycled };
}

// The seen-list a bank should carry after a serve: normally the union
// (oldest first); when the union covers the whole bank, a fresh cycle
// starts from just the latest batch.
export function nextBankSeen({ seenIds = [], servedIds = [], bankSize = 0 }) {
  const union = [...seenIds];
  for (const id of servedIds) if (!union.includes(id)) union.push(id);
  if (bankSize > 0 && union.length >= bankSize) {
    return { seen: [...servedIds], cycled: true };
  }
  return { seen: union, cycled: false };
}

// ------------------------------------------------------------- ratings

export const RATING_INIT = { theta: 1200, rd: 350 };
export const TARGET_SUCCESS = 0.80;

export const SKILL_OF_GAME = {
  block: "logic",
  "2048": "logic",
  memory: "memory",
  tiles: "memory",
  quiz: "words",
  word: "words",
  focus: "focus",
  speed: "speed",
  math: "math",
  eyes: "observation",
};

// Nominal difficulty bands, mirroring the deck validator's legal
// target ranges (playerProgress TARGET_RULES). A target's position in
// its band maps to a difficulty rating d ∈ [800, 2000]; for memory the
// band is inverted (fewer allowed moves = harder).
export const GAME_BANDS = {
  block: { min: 250, max: 1600 },
  quiz: { min: 350, max: 850 },
  focus: { min: 300, max: 1600 },
  speed: { min: 300, max: 1300 },
  math: { min: 300, max: 1800 },
  word: { min: 300, max: 1500 },
  tiles: { min: 300, max: 2000 },
  eyes: { min: 300, max: 2000 },
  memory: { min: 12, max: 24, invert: true },
};

export function expectedScore(theta, difficulty) {
  return 1 / (1 + Math.pow(10, (difficulty - theta) / 400));
}

export function bandDifficulty(game, target) {
  const band = GAME_BANDS[game];
  if (!band || !Number.isFinite(Number(target))) return null;
  const pos = Math.min(1, Math.max(0, (Number(target) - band.min) / (band.max - band.min)));
  const difficultyPos = band.invert ? 1 - pos : pos;
  return 800 + 1200 * difficultyPos;
}

// Steer a deck target toward the difficulty at which this player's
// expected success is ≈ TARGET_SUCCESS, moving halfway from the
// target's current nominal difficulty (tiers/levels still set the
// base; the rating fine-tunes inside the same legal band). Players
// with no rating for the skill keep the unsteered target.
export function steerTarget(game, target, player) {
  const band = GAME_BANDS[game];
  if (!band) return target;
  const skill = SKILL_OF_GAME[game];
  const rating = player?.adapt?.skills?.[skill];
  if (!rating || !Number.isFinite(Number(rating.theta))) return target;
  const current = bandDifficulty(game, target);
  if (current === null) return target;
  // Difficulty at which E = TARGET_SUCCESS: d* = θ − 400·log10((1−E*)/E*)
  const desired = Number(rating.theta) - 400 * Math.log10((1 - TARGET_SUCCESS) / TARGET_SUCCESS);
  const blended = current + 0.5 * (desired - current);
  const clampedD = Math.min(2000, Math.max(800, blended));
  let pos = (clampedD - 800) / 1200;
  if (band.invert) pos = 1 - pos;
  const raw = band.min + pos * (band.max - band.min);
  const rounded = game === "memory" ? Math.round(raw) : Math.round(raw / 50) * 50;
  return Math.min(band.max, Math.max(band.min, rounded));
}

// One Elo-style update from a finished session, Glicko-lite flavor:
// K scales with RD (uncertain ratings move fast, settled ones slow),
// RD shrinks with play and regrows with inactivity.
export function updateRating(rating, { success, difficulty, date, lastDate }) {
  const prev = rating && Number.isFinite(Number(rating.theta))
    ? { theta: Number(rating.theta), rd: Number(rating.rd ?? RATING_INIT.rd) }
    : { ...RATING_INIT };
  let rd = Math.min(350, Math.max(50, prev.rd));
  if (lastDate && date && lastDate < date) {
    const gap = Math.round((Date.parse(`${date}T12:00:00`) - Date.parse(`${lastDate}T12:00:00`)) / 86400000);
    if (gap > 0) rd = Math.min(350, rd + 12 * gap);
  }
  const d = Number.isFinite(Number(difficulty)) ? Number(difficulty) : prev.theta;
  const expected = expectedScore(prev.theta, d);
  const score = success >= TARGET_SUCCESS + 0.05 ? 1 : success <= TARGET_SUCCESS - 0.15 ? 0 : 0.5;
  const k = Math.min(40, Math.max(12, 64 * (rd / 350)));
  return {
    theta: Math.round(prev.theta + k * (score - expected)),
    rd: Math.max(50, Math.round(rd * 0.92)),
  };
}

// Observed session success (0..1) from whatever a game reports. The
// rating only ever consumes this — never raw score alone.
export function successFraction(game, data = {}) {
  const clamp01 = (v) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));
  if (["focus", "math", "word", "quiz", "eyes"].includes(game) && data.accuracy !== undefined && data.accuracy !== null) {
    return clamp01(Number(data.accuracy) / 100);
  }
  switch (game) {
    case "memory": {
      if (!data.won) return 0.2;
      // 8 pairs: 12 moves is a near-perfect clear, 28 is a slog.
      return clamp01((28 - Number(data.moves || 28)) / 16);
    }
    case "speed": {
      const ms = Number(data.bestMs || 0);
      if (ms > 0) return clamp01((1000 - ms) / 700);
      return clamp01(Number(data.score || 0) / 1300);
    }
    case "block":
      return clamp01(Number(data.score || 0) / 1600);
    case "2048": {
      const tile = Number(data.maxTile || 0);
      return tile > 0 ? clamp01(Math.log2(tile) / 11) : 0.2;
    }
    case "tiles":
      return data.won ? 0.8 : 0.3;
    default:
      return data.won ? 0.75 : 0.35;
  }
}

// ------------------------------------------------------------ staircase

// Within-session block controller (the Jaeggi 3-band shape): a strong
// block steps difficulty up, a weak block steps it down, the middle
// holds. Returns +1 / 0 / −1.
// True once the adaptive layer has any real signal for this player:
// a rated skill (first-attempt history) or a settled RD. Drives the
// honest "Tuned to you" indicator on the Daily page.
export function isTunedToPlayer(player) {
  const adapt = player?.adapt;
  if (!adapt) return false;
  if (adapt.ratedOn && Object.keys(adapt.ratedOn).length > 0) return true;
  return Object.values(adapt.skills || {}).some((s) => s && s.rd < RATING_INIT.rd);
}

export function staircaseStep(blockCorrect, blockSize) {
  if (!blockSize) return 0;
  const frac = blockCorrect / blockSize;
  if (frac >= 0.9) return 1;
  if (frac <= 0.5) return -1;
  return 0;
}
