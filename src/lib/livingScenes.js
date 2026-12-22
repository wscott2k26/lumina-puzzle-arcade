import { storageGet, storageSet } from "./storage.js";

// Living Backgrounds — real places painted behind the puzzles (see
// components/lumina/LivingBackground.jsx), each matched with a real
// field-recording soundscape. The recordings are public-domain / CC
// field recordings, never synthesized — provenance for every file is
// in public/sounds/CREDITS.md.

export const SCENE_ROTATE = "rotate";
export const SCENE_STORAGE_KEY = "lumina-scene";
export const AMBIENCE_STORAGE_KEY = "lumina-ambience";
export const SCENE_CHANGE_EVENT = "lumina-scene-change";
export const AMBIENCE_CHANGE_EVENT = "lumina-ambience-change";

// Background style: the living scenes, or Lumina's classic abstract
// look (AmbientBackground / theme worlds). The player's choice —
// "our backgrounds or themes."
export const BG_STYLE_LIVING = "living";
export const BG_STYLE_CLASSIC = "classic";
export const BG_STYLE_STORAGE_KEY = "lumina-background-style";
export const BG_STYLE_CHANGE_EVENT = "lumina-background-style-change";

export function isBackgroundStyle(value) {
  return value === BG_STYLE_LIVING || value === BG_STYLE_CLASSIC;
}

export function getBackgroundStyle() {
  const stored = storageGet(BG_STYLE_STORAGE_KEY);
  return isBackgroundStyle(stored) ? stored : BG_STYLE_LIVING;
}

export function setBackgroundStyle(value) {
  const next = isBackgroundStyle(value) ? value : BG_STYLE_LIVING;
  storageSet(BG_STYLE_STORAGE_KEY, next);
  emit(BG_STYLE_CHANGE_EVENT);
  return next;
}

export const LIVING_SCENES = [
  {
    id: "garden",
    name: "Night Garden",
    tagline: "Fireflies drifting over a still garden at dusk",
    sound: "/sounds/ambience-garden.mp3",
    soundCredit: "Crickets in a night forest — Borgory (CC0)",
  },
  {
    id: "ocean",
    name: "Ocean Calm",
    tagline: "Slow waves breathing under the moon",
    sound: "/sounds/ambience-ocean.mp3",
    soundCredit: "Waves on a Danish fjord shore — Luftrum (CC BY)",
  },
  {
    id: "rain",
    name: "Rainy Window",
    tagline: "Soft rain sliding down the glass",
    sound: "/sounds/ambience-rain.mp3",
    soundCredit: "Heavy rain, San Francisco backyard — SpliceSound (CC0)",
  },
  {
    id: "aurora",
    name: "Aurora Dawn",
    tagline: "First light, aurora ribbons, distant birds",
    sound: "/sounds/ambience-dawn.mp3",
    soundCredit: "Dawn chorus at a Swiss forest edge — Martin Thurnherr (CC BY-SA)",
  },
];

export function isSceneId(value) {
  return LIVING_SCENES.some((scene) => scene.id === value);
}

export function sceneById(id) {
  return LIVING_SCENES.find((scene) => scene.id === id) || LIVING_SCENES[0];
}

export function getScenePreference() {
  const stored = storageGet(SCENE_STORAGE_KEY);
  return stored === SCENE_ROTATE || isSceneId(stored) ? stored : SCENE_ROTATE;
}

function emit(eventName) {
  if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") return;
  try {
    window.dispatchEvent(new window.CustomEvent(eventName));
  } catch {
    /* best effort — listeners re-read storage on mount anyway */
  }
}

export function setScenePreference(value) {
  const next = value === SCENE_ROTATE || isSceneId(value) ? value : SCENE_ROTATE;
  storageSet(SCENE_STORAGE_KEY, next);
  emit(SCENE_CHANGE_EVENT);
  return next;
}

// Nature sounds are OFF by default. Mobile webviews refuse audio before
// a user gesture anyway, and quiet is the respectful default.
export function ambienceOn() {
  return storageGet(AMBIENCE_STORAGE_KEY) === "on";
}

export function setAmbiencePreference(on) {
  storageSet(AMBIENCE_STORAGE_KEY, on ? "on" : "off");
  emit(AMBIENCE_CHANGE_EVENT);
  return Boolean(on);
}

// Deterministic slot for a seed string (a game kind like "focus", or
// "daily") so rotation is stable for a given game on a given day
// instead of flickering between screens.
export function sceneSlot(seed) {
  const text = String(seed || "");
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  return hash;
}

export function dayOfYear(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86400000);
}

// Rotate mode: the scene is picked by day + game seed, so each game
// gets its own place and the set cycles day by day. A pinned favorite
// always wins.
export function resolveSceneId(preference, seed, day = dayOfYear()) {
  if (isSceneId(preference)) return preference;
  const index = Math.abs(day + sceneSlot(seed)) % LIVING_SCENES.length;
  return LIVING_SCENES[index].id;
}
