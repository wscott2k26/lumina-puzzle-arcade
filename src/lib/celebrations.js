import { storageGet, storageSet } from "./storage.js";
import { todayKey } from "./playerProgress.js";
import { soundOn } from "./feedbackPrefs.js";
import {
  playBell,
  playCheer,
  playChimeChord,
  playChimeFigure,
  playChimeStep,
  playClearStack,
  playPraiseShout,
} from "./celebrationAudio.js";
import { CELEBRATION_EVENT, emitCelebration, emitTouch } from "./celebrationEvents.js";

export { CELEBRATION_EVENT };

// Lumina's tiered celebration engine — built from the Dec 2026
// celebration research (~/workspace/lumina-celebration-research):
//
//   Tier 0 Touch     every correct move — pop + tap-point puff
//   Tier 1 Spark     streaks & sub-goals — mascot peek, chime climbs
//   Tier 2 Clear     board/lesson cleared — confetti + cheer + praise
//   Tier 3 Triumph   daily workout done / personal record — the
//                    mascot comes out and DANCES, then goes away
//   Tier 4 Milestone streaks 7/30/100, level-ups — the rare big one;
//                    each milestone permanently UNLOCKS new confetti
//                    styles, mascot moves and praise lines, so the
//                    celebrations literally grow as the player grows
//
// Variety law (the anti-redundancy engine): within every pool, the
// last-used element is excluded from the next draw — no confetti
// style, praise line, cheer variant or dance ever repeats back-to-
// back. All sounds are real recordings (celebrationAudio); the
// oscillator beeps this system replaced are gone for good.

export const CONFETTI_BASE = ["classic", "golden", "petal", "sparkle"];
export const CONFETTI_UNLOCKABLE = ["star-shower", "aurora"];
export const DANCE_BASE = ["spin", "hop", "bow"];
export const DANCE_UNLOCKABLE = ["wiggle", "victory"];
export const PRAISE_BASE = [
  "Well done!",
  "Beautifully done!",
  "Sharp thinking!",
  "You lit it up!",
  "Brilliant!",
  "Smooth and smart!",
];
export const PRAISE_EXTRA = ["Unstoppable!", "Pure radiance!"];
export const PRAISE_MILESTONE = [
  "A milestone moment!",
  "Look how far you've come!",
  "This one's for the books!",
];
export const CHEER_VARIANTS = ["clear-a", "clear-b"];

// Which celebration elements each milestone permanently unlocks.
export const MILESTONE_GRANTS = {
  "streak-7": ["confetti:star-shower"],
  "streak-30": ["confetti:aurora", "praise:extra"],
  "streak-100": ["dance:victory", "praise:extra"],
  "level-up": ["dance:wiggle"],
  achievement: [],
};

const UNLOCKS_KEY = "lumina-celebration-unlocks-v1";
const STATE_KEY = "lumina-celebration-state-v1";

let unlockCache = null;
let stateCache = null;

function readJson(key, fallback) {
  try {
    const raw = storageGet(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function getUnlockedIds() {
  if (!unlockCache) {
    const stored = readJson(UNLOCKS_KEY, []);
    unlockCache = Array.isArray(stored) ? [...stored] : [];
  }
  return [...unlockCache];
}

function saveUnlocks() {
  storageSet(UNLOCKS_KEY, JSON.stringify(unlockCache || []));
}

// Grant the elements a milestone kind unlocks. Returns only the ids
// that were NOT already unlocked (so the overlay can announce news).
export function grantUnlocksFor(kind) {
  const grants = MILESTONE_GRANTS[kind] || [];
  const owned = new Set(getUnlockedIds());
  const fresh = grants.filter((id) => !owned.has(id));
  if (fresh.length) {
    unlockCache = [...owned, ...fresh];
    saveUnlocks();
  }
  return fresh;
}

function getState() {
  if (!stateCache) stateCache = readJson(STATE_KEY, {});
  return stateCache;
}

function saveState(patch) {
  stateCache = { ...getState(), ...patch };
  storageSet(STATE_KEY, JSON.stringify(stateCache));
}

// The heart of the variety engine: draw from a pool with the
// last-used element excluded. Pure and rng-injectable for tests.
export function pickNoRepeat(pool, lastId, rng = Math.random) {
  if (!pool.length) return null;
  if (pool.length === 1) return pool[0];
  const candidates = pool.filter((id) => id !== lastId);
  const index = Math.min(candidates.length - 1, Math.floor(rng() * candidates.length));
  return candidates[index];
}

export function availableConfetti(unlocked = getUnlockedIds()) {
  return [...CONFETTI_BASE, ...CONFETTI_UNLOCKABLE.filter((id) => unlocked.includes(`confetti:${id}`))];
}

export function availableDances(unlocked = getUnlockedIds()) {
  return [...DANCE_BASE, ...DANCE_UNLOCKABLE.filter((id) => unlocked.includes(`dance:${id}`))];
}

export function availablePraise(unlocked = getUnlockedIds()) {
  return unlocked.includes("praise:extra") ? [...PRAISE_BASE, ...PRAISE_EXTRA] : [...PRAISE_BASE];
}

function pick(kind, pool) {
  const state = getState();
  const key = `last-${kind}`;
  const value = pickNoRepeat(pool, state[key]);
  saveState({ [key]: value });
  return value;
}

// --- Tier triggers ---------------------------------------------------

// Tier 0 — Touch. The pop sound itself is played by gameFeedback on
// every correct move; this fires the visual puff at the tap point.
export function celebrateTouch(point) {
  emitTouch(point);
}

// Tier 1 — Spark. A streak or sub-goal: the sprout peeks in, bounces
// and leaves, and the glockenspiel ladder climbs with the streak.
export function celebrateSpark(level = 1) {
  const rung = Math.min(4, Math.max(1, level));
  if (soundOn()) playChimeStep(rung);
  emitCelebration({ tier: 1, level: rung, durationMs: 1100 });
}

// Tier 2 — Clear. THE moment the owner asked for: a board or lesson
// cleared gets confetti, a real crowd cheer, a rising chime and a
// rotating praise line — a different combination every time, and a
// dance cameo when the clear was the best possible (intensity 3).
export function celebrateClear({ intensity = 2 } = {}) {
  const level = Math.min(3, Math.max(1, intensity));
  const confetti = pick("confetti", availableConfetti());
  const praise = pick("praise", availablePraise());
  const cheer = pick("cheer", CHEER_VARIANTS);
  const dance = level >= 3 ? pick("dance", availableDances()) : "bounce";
  if (soundOn()) playClearStack(cheer, { praise: level >= 3 });
  emitCelebration({ tier: 2, intensity: level, confetti, praise, dance, durationMs: 2500 });
}

// Tier 3 — Triumph. Daily workout complete or a personal record: the
// mascot comes out and dances, then goes back away. At most once per
// day at full size — a second triumph the same day lands as a big
// Tier 2 instead, so the dance never becomes wallpaper.
export function celebrateTriumph({ reason = "workout" } = {}) {
  const today = todayKey();
  if (getState().triumphDate === today) {
    celebrateClear({ intensity: 3 });
    return;
  }
  saveState({ triumphDate: today });
  const confetti = pick("confetti", availableConfetti());
  const praise = pick("praise", availablePraise());
  const dance = pick("dance", availableDances());
  if (soundOn()) {
    playCheer("triumph");
    playChimeFigure();
    playChimeChord();
    if (typeof window !== "undefined") window.setTimeout(() => { if (soundOn()) playPraiseShout(); }, 260);
  }
  emitCelebration({ tier: 3, intensity: 3, confetti, praise, dance, reason, durationMs: 3300 });
}

// Tier 4 — Milestone. The phoenix slot: rare by design. A bespoke
// bloom moment, the fullest sound stack, a milestone-only praise
// line — and new celebration elements unlock permanently, announced
// on the moment itself.
export function celebrateMilestone({ kind = "achievement", label = "" } = {}) {
  const fresh = grantUnlocksFor(kind);
  const confetti = pick("confetti", availableConfetti());
  const dance = pick("dance", availableDances());
  const praise = pick("milestone-praise", PRAISE_MILESTONE);
  if (soundOn()) {
    playCheer("triumph");
    playBell();
    playChimeChord();
  }
  emitCelebration({
    tier: 4,
    intensity: 4,
    confetti,
    praise,
    dance,
    label,
    unlocks: fresh,
    durationMs: 3900,
  });
}
