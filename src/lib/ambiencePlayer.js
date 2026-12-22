import { ambienceOn, sceneById } from "./livingScenes.js";
import {
  AMBIENCE_CHOICE_CHANGE_EVENT,
  AMBIENCE_CHOICE_SCENE,
  getAmbienceChoice,
  natureSoundById,
} from "./natureSounds.js";

// Nature-sounds player. Plays a real field recording — either the
// one matched to the scene on screen, or the specific sound the
// player picked in Settings (a bird plays over any scene; see
// natureSounds.js). Provenance for every file is in CREDITS.md in
// public/sounds — nothing here is synthesized.
//
// Rules it lives by:
// - OFF unless the player turned "Nature sounds" on (lumina-ambience).
// - Never starts before a user gesture (mobile webviews block audio
//   before one anyway); every play() rejection is swallowed silently.
// - Crossfades when the scene or the picked sound changes, pauses
//   while the app is hidden, and stays completely independent of
//   the feedback-tone prefs.

const TARGET_VOLUME = 0.55;
const FADE_MS = 1600;
const FADE_TICK_MS = 50;
// Route changes unmount/remount the background for a few frames; a
// short grace period keeps the soundscape from stuttering between
// game screens.
const STOP_GRACE_MS = 450;

let entries = null; // [{ audio, key, timer }] — a two-deck pair
let activeIndex = 0;
let wantedSceneId = null;
let gestureSeen = false;
let stopTimer = null;
let listenersBound = false;

function makeEntry() {
  const audio = new Audio();
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0;
  return { audio, key: null, timer: null };
}

// What should be audible right now. A pinned sound wins over the
// scene and plays wherever a scene is active (game + Daily screens);
// "Match the scene" follows the living background as before.
function wantedTarget() {
  if (!wantedSceneId) return null;
  const choice = getAmbienceChoice();
  if (choice !== AMBIENCE_CHOICE_SCENE) {
    const sound = natureSoundById(choice);
    if (sound) return { key: `sound:${sound.id}`, url: sound.file };
  }
  const scene = sceneById(wantedSceneId);
  return { key: `scene:${scene.id}`, url: scene.sound };
}

function deck() {
  if (!entries) entries = [makeEntry(), makeEntry()];
  return entries;
}

function clearFade(entry) {
  if (entry.timer !== null) {
    window.clearInterval(entry.timer);
    entry.timer = null;
  }
}

function fadeTo(entry, target, done) {
  clearFade(entry);
  const steps = Math.max(1, Math.round(FADE_MS / FADE_TICK_MS));
  const delta = (target - entry.audio.volume) / steps;
  let count = 0;
  entry.timer = window.setInterval(() => {
    count += 1;
    const next = count >= steps ? target : Math.min(1, Math.max(0, entry.audio.volume + delta));
    try {
      entry.audio.volume = next;
    } catch {
      /* volume is a garnish, never a blocker */
    }
    if (count >= steps) {
      clearFade(entry);
      if (done) done();
    }
  }, FADE_TICK_MS);
}

function stopEntry(entry) {
  fadeTo(entry, 0, () => {
    try {
      entry.audio.pause();
    } catch {
      /* silent by design */
    }
    entry.key = null;
  });
}

function startEntry(entry, target) {
  clearFade(entry);
  if (entry.key !== target.key) {
    entry.key = target.key;
    try {
      entry.audio.src = target.url;
    } catch {
      /* silent by design */
    }
  }
  try {
    entry.audio.volume = 0;
    const played = entry.audio.play();
    if (played && typeof played.catch === "function") played.catch(() => {});
  } catch {
    /* autoplay policy — stay silent, the next gesture retries */
  }
  fadeTo(entry, TARGET_VOLUME);
}

function syncPlayback() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const [first, second] = deck();
  const active = [first, second][activeIndex];
  const idle = [first, second][1 - activeIndex];
  const target = ambienceOn() && !document.hidden ? wantedTarget() : null;

  if (!target) {
    if (active.key) stopEntry(active);
    if (idle.key) stopEntry(idle);
    return;
  }
  if (!gestureSeen) return; // first tap anywhere retries via unlock

  if (active.key === target.key) {
    if (active.audio.paused) startEntry(active, target);
    return;
  }
  if (idle.key === target.key && !idle.audio.paused) {
    if (active.key) stopEntry(active);
    activeIndex = 1 - activeIndex;
    fadeTo(idle, TARGET_VOLUME);
    return;
  }
  if (active.key) stopEntry(active);
  startEntry(idle, target);
  activeIndex = 1 - activeIndex;
}

function bindListeners() {
  if (listenersBound || typeof window === "undefined") return;
  listenersBound = true;
  const unlock = () => unlockAmbience();
  window.addEventListener("pointerdown", unlock, { capture: true });
  window.addEventListener("keydown", unlock, { capture: true });
  window.addEventListener(AMBIENCE_CHOICE_CHANGE_EVENT, () => syncPlayback());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (entries) entries.forEach((entry) => { if (entry.key) stopEntry(entry); });
    } else {
      syncPlayback();
    }
  });
}

// Called on the first user gesture anywhere, and directly by the
// Settings toggle (the toggle tap is itself the gesture).
export function unlockAmbience() {
  gestureSeen = true;
  bindListeners();
  syncPlayback();
}

// Called when the ambience preference flips in Settings.
export function refreshAmbience() {
  bindListeners();
  syncPlayback();
}

// Called by LivingBackground on mount, scene change, and unmount
// (null). Crossfades between scenes; a null only stops playback after
// a short grace period so route changes stay seamless.
export function setAmbienceScene(sceneId) {
  bindListeners();
  wantedSceneId = sceneId;
  if (stopTimer !== null) {
    window.clearTimeout(stopTimer);
    stopTimer = null;
  }
  if (!sceneId) {
    stopTimer = window.setTimeout(() => {
      stopTimer = null;
      if (!wantedSceneId) syncPlayback();
    }, STOP_GRACE_MS);
    return;
  }
  syncPlayback();
}
