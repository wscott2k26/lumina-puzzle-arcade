import {
  MUSIC_CHANGE_EVENT,
  MUSIC_MIX,
  getMusicTrackPreference,
  musicOn,
  musicTrackById,
  nextTrackId,
} from "./musicTracks.js";

// Relaxing-music player. Two decks, like the ambience player: the
// current piece crossfades into the next — in Gentle Mix mode that
// is the next track in the catalog; on a single picked track the
// piece crossfades back into itself, so the music never stops hard.
//
// Rules it lives by (mirroring ambiencePlayer):
// - OFF unless the player turned "Relaxing music" on (lumina-music).
// - Never starts before a user gesture; every play() rejection is
//   swallowed silently.
// - Pauses while the app is hidden, resumes when it returns.
// - Fully independent of Nature sounds — both may play together.

const TARGET_VOLUME = 0.65;
const FADE_MS = 2400;
const FADE_TICK_MS = 60;
const XFADE_SECONDS = 4; // start the next piece this early

let entries = null; // [{ audio, trackId, timer, advancing }] — two decks
let activeIndex = 0;
let gestureSeen = false;
let listenersBound = false;

function makeEntry() {
  const audio = new Audio();
  audio.preload = "auto";
  audio.volume = 0;
  return { audio, trackId: null, timer: null, advancing: false };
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
  entry.advancing = false;
  fadeTo(entry, 0, () => {
    try {
      entry.audio.pause();
    } catch {
      /* silent by design */
    }
    entry.trackId = null;
  });
}

function playEntry(entry, trackId) {
  clearFade(entry);
  entry.advancing = false;
  if (entry.trackId !== trackId) {
    entry.trackId = trackId;
    try {
      entry.audio.src = musicTrackById(trackId).file;
    } catch {
      /* silent by design */
    }
  }
  try {
    entry.audio.currentTime = 0;
  } catch {
    /* not seekable yet — it starts where it starts */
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

// Crossfade from the active deck into `trackId` on the idle deck.
function crossfadeTo(trackId) {
  const [first, second] = deck();
  const active = [first, second][activeIndex];
  const idle = [first, second][1 - activeIndex];
  if (active.trackId) stopEntry(active);
  playEntry(idle, trackId);
  activeIndex = 1 - activeIndex;
}

// The track that should be starting (or staying) right now.
function wantedTrackId(currentTrackId) {
  const preference = getMusicTrackPreference();
  if (preference !== MUSIC_MIX) return preference;
  return currentTrackId || musicTrackById(undefined).id;
}

function syncMusic() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const [first, second] = deck();
  const active = [first, second][activeIndex];

  if (!musicOn() || document.hidden) {
    [first, second].forEach((entry) => { if (entry.trackId) stopEntry(entry); });
    return;
  }
  if (!gestureSeen) return; // first tap anywhere retries via unlock

  const wanted = wantedTrackId(active.trackId);
  if (active.trackId === wanted) {
    if (active.audio.paused) playEntry(active, wanted);
    return;
  }
  crossfadeTo(wanted);
}

// The active piece is about to end: bring the next one in under it.
function onTimeUpdate(entry) {
  if (!musicOn() || document.hidden) return;
  const [first, second] = deck();
  if ([first, second][activeIndex] !== entry) return;
  if (entry.advancing || !entry.trackId) return;
  const { duration, currentTime } = entry.audio;
  if (!duration || !Number.isFinite(duration)) return;
  if (duration - currentTime > XFADE_SECONDS) return;
  entry.advancing = true;
  const preference = getMusicTrackPreference();
  const next = preference === MUSIC_MIX ? nextTrackId(entry.trackId) : entry.trackId;
  crossfadeTo(next);
}

function bindListeners() {
  if (listenersBound || typeof window === "undefined") return;
  listenersBound = true;
  const unlock = () => unlockMusic();
  window.addEventListener("pointerdown", unlock, { capture: true });
  window.addEventListener("keydown", unlock, { capture: true });
  window.addEventListener(MUSIC_CHANGE_EVENT, () => syncMusic());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (entries) entries.forEach((entry) => { if (entry.trackId) stopEntry(entry); });
    } else {
      syncMusic();
    }
  });
  deck().forEach((entry) => {
    entry.audio.addEventListener("timeupdate", () => onTimeUpdate(entry));
    entry.audio.addEventListener("ended", () => {
      // Fallback if the crossfade window was missed (e.g. the tab
      // was throttled): move on instead of sitting in silence.
      entry.advancing = false;
      entry.trackId = null;
      syncMusic();
    });
  });
}

// Called on the first user gesture anywhere, and directly by the
// Settings toggle (the toggle tap is itself the gesture).
export function unlockMusic() {
  gestureSeen = true;
  bindListeners();
  syncMusic();
}

// Called when a music preference flips in Settings.
export function refreshMusic() {
  bindListeners();
  syncMusic();
}
