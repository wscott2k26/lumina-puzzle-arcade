import { ambienceOn, sceneById } from "./livingScenes.js";

// Nature-sounds player for the Living Backgrounds. Plays the real
// field recording matched to the scene on screen (see CREDITS.md in
// public/sounds for provenance — nothing here is synthesized).
//
// Rules it lives by:
// - OFF unless the player turned "Nature sounds" on (lumina-ambience).
// - Never starts before a user gesture (mobile webviews block audio
//   before one anyway); every play() rejection is swallowed silently.
// - Crossfades when the scene changes, pauses while the app is hidden,
//   and stays completely independent of the feedback-tone prefs.

const TARGET_VOLUME = 0.55;
const FADE_MS = 1600;
const FADE_TICK_MS = 50;
// Route changes unmount/remount the background for a few frames; a
// short grace period keeps the soundscape from stuttering between
// game screens.
const STOP_GRACE_MS = 450;

let entries = null; // [{ audio, sceneId, timer }] — a two-deck pair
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
  return { audio, sceneId: null, timer: null };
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
    entry.sceneId = null;
  });
}

function startEntry(entry, sceneId) {
  const scene = sceneById(sceneId);
  clearFade(entry);
  if (entry.sceneId !== sceneId) {
    entry.sceneId = sceneId;
    try {
      entry.audio.src = scene.sound;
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

  if (!ambienceOn() || !wantedSceneId || document.hidden) {
    if (active.sceneId) stopEntry(active);
    if (idle.sceneId) stopEntry(idle);
    return;
  }
  if (!gestureSeen) return; // first tap anywhere retries via unlock

  if (active.sceneId === wantedSceneId) {
    if (active.audio.paused) startEntry(active, wantedSceneId);
    return;
  }
  if (idle.sceneId === wantedSceneId && !idle.audio.paused) {
    if (active.sceneId) stopEntry(active);
    activeIndex = 1 - activeIndex;
    fadeTo(idle, TARGET_VOLUME);
    return;
  }
  if (active.sceneId) stopEntry(active);
  startEntry(idle, wantedSceneId);
  activeIndex = 1 - activeIndex;
}

function bindListeners() {
  if (listenersBound || typeof window === "undefined") return;
  listenersBound = true;
  const unlock = () => unlockAmbience();
  window.addEventListener("pointerdown", unlock, { capture: true });
  window.addEventListener("keydown", unlock, { capture: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (entries) entries.forEach((entry) => { if (entry.sceneId) stopEntry(entry); });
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
