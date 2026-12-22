import { pickNoRepeat } from "./celebrations.js";
import { soundOn } from "./feedbackPrefs.js";
import { ambienceOn } from "./livingScenes.js";
import { musicOn } from "./musicTracks.js";
import { storageGet, storageSet } from "./storage.js";

// ————————————————————————————————————————————————————————————————
// Her voice (owner, Dec 22 2026): the sprout SPEAKS — one warm,
// adult female voice (ElevenLabs "Sarah", generated once on the
// owner's account and bundled as files in public/voice/; the app
// makes NO runtime API calls). See public/sounds/CREDITS.md.
//
// Playback manners, per the standing audio law:
//   • Only when game sound is on.
//   • Gesture-gated: nothing speaks until the player's first tap
//     of the session (browser autoplay rules + basic politeness).
//   • She never talks over the garden: if relaxing music or a
//     nature soundscape is playing, the line is skipped.
//   • Her greeting is spoken at most once per session; start and
//     finish lines belong to those moments alone.
//   • Clip choice per daypart follows the no-repeat rule.
// ————————————————————————————————————————————————————————————————

export const VOICE_CLIPS = {
  welcome: ["/voice/welcome.mp3"],
  morning: ["/voice/morning-1.mp3", "/voice/morning-2.mp3", "/voice/morning-3.mp3"],
  afternoon: ["/voice/afternoon-1.mp3", "/voice/afternoon-2.mp3", "/voice/afternoon-3.mp3"],
  evening: ["/voice/evening-1.mp3", "/voice/evening-2.mp3"],
  night: ["/voice/night-1.mp3", "/voice/night-2.mp3"],
  start: ["/voice/start-1.mp3"],
  finish: ["/voice/finish-1.mp3", "/voice/finish-2.mp3"],
};

const GREETED_KEY = "lumina-voice-greeted-v1";
const LAST_CLIP_KEY = "lumina-voice-last-clip-v1";

let audio = null;
let gestureSeen = false;
let gestureArmed = false;

function armGestureGate() {
  if (gestureArmed || typeof window === "undefined") return;
  gestureArmed = true;
  const mark = () => { gestureSeen = true; };
  window.addEventListener("pointerdown", mark, { once: true, passive: true });
  window.addEventListener("keydown", mark, { once: true });
}

function gardenIsPlaying() {
  try {
    return musicOn() || ambienceOn();
  } catch {
    return false;
  }
}

function pickClip(poolKey) {
  const pool = VOICE_CLIPS[poolKey] || [];
  if (!pool.length) return null;
  let last = null;
  try {
    last = JSON.parse(storageGet(LAST_CLIP_KEY) || "{}")?.[poolKey] || null;
  } catch { last = null; }
  const clip = pickNoRepeat(pool, last);
  try {
    const memory = JSON.parse(storageGet(LAST_CLIP_KEY) || "{}") || {};
    memory[poolKey] = clip;
    storageSet(LAST_CLIP_KEY, JSON.stringify(memory));
  } catch { /* non-fatal */ }
  return clip;
}

function play(clip) {
  if (!clip || typeof window === "undefined") return false;
  try {
    if (!audio) audio = new Audio();
    audio.pause();
    audio.src = clip;
    audio.volume = 0.92;
    const attempt = audio.play();
    if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
    return true;
  } catch {
    return false;
  }
}

function canSpeak() {
  armGestureGate();
  return gestureSeen && soundOn() && !gardenIsPlaying();
}

// Her greeting, spoken when she appears (Home/Daily host mount).
// The very first session ever gets the welcome line; later
// sessions get the daypart's greeting. Once per session, always.
export function speakGreeting(daypart) {
  if (!canSpeak()) return false;
  let greeted = null;
  try {
    greeted = sessionStorage.getItem(GREETED_KEY);
  } catch { greeted = null; }
  if (greeted) return false;
  const firstEver = !storageGet("lumina-voice-welcomed-v1");
  const clip = pickClip(firstEver ? "welcome" : daypart);
  if (!play(clip)) return false;
  try {
    sessionStorage.setItem(GREETED_KEY, "1");
    if (firstEver) storageSet("lumina-voice-welcomed-v1", "1");
  } catch { /* non-fatal */ }
  return true;
}

// The START moment — called from the Start slab press (a gesture
// by definition, so the gate is already satisfied).
export function speakStart() {
  if (!soundOn() || gardenIsPlaying()) return false;
  return play(pickClip("start"));
}

// The finish moment — called when the workout reward is claimed.
export function speakFinish() {
  if (!canSpeak()) return false;
  return play(pickClip("finish"));
}
