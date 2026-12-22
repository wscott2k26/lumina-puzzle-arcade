// Celebration sound player — REAL recordings only.
//
// Every file here is a verified license-clean field/instrument
// recording (see public/sounds/CREDITS.md for recordist + license per
// file). The owner's law bans synthesized audio, and the research
// brief is blunt about why: one identical synthesized beep, repeated,
// is the #1 documented reason players mute a game. So this module
// plays recordings, rotates variants, and never lets the same success
// sound land twice in a row.
//
// Callers own the on/off decision (gameFeedback's soundOn preference);
// this module only knows how to play.

const POP_FILES = ["/sounds/pop-1.mp3", "/sounds/pop-2.mp3", "/sounds/pop-3.mp3"];
// Real glockenspiel strikes (mamamucodes, CC0) — a pentatonic ladder
// the spark/clear chimes climb, Candy Crush-style.
const GLOCK_LADDER = ["/sounds/glock-d.mp3", "/sounds/glock-e.mp3", "/sounds/glock-g.mp3", "/sounds/glock-c.mp3"];
const CHEER_FILES = {
  "clear-a": "/sounds/cheer-clear-a.mp3",
  "clear-b": "/sounds/cheer-clear-b.mp3",
  triumph: "/sounds/cheer-triumph.mp3",
};

let popIndex = -1;
let ladderStep = 0;

function play(path, { volume = 0.8, rate = 1 } = {}) {
  if (typeof window === "undefined" || typeof Audio === "undefined") return;
  try {
    const audio = new Audio(path);
    audio.volume = Math.min(1, Math.max(0, volume));
    if (rate !== 1) audio.playbackRate = rate;
    const played = audio.play();
    if (played && typeof played.catch === "function") played.catch(() => {});
  } catch {
    /* audio is garnish — a failure here must never break a game */
  }
}

function later(fn, ms) {
  if (typeof window === "undefined") return;
  window.setTimeout(fn, ms);
}

// Tier 0 — a soft real mouth pop. Three recorded variants rotate in
// sequence (never the same one twice running) with a whisper of pitch
// jitter so the ear keeps registering it as feedback, not fatigue.
export function playPop() {
  popIndex = (popIndex + 1) % POP_FILES.length;
  play(POP_FILES[popIndex], { volume: 0.75, rate: 0.95 + Math.random() * 0.1 });
}

// The quietest sound in the game — UI selects and timer ticks ride a
// pop variant turned down and sped up, like a fingertip tap.
export function playSelectTap() {
  const index = Math.floor(Math.random() * POP_FILES.length);
  play(POP_FILES[index], { volume: 0.22, rate: 1.25 });
}

// Wrong move — a real clave strike, mixed low. Gentle on purpose:
// the winners never punish with a buzzer.
export function playTok() {
  play("/sounds/tok-fail.mp3", { volume: 0.55 });
}

// One rung of the glockenspiel ladder (level 1–4). Spark celebrations
// pass their streak level; plain clears climb the ladder one rung per
// clear inside a session and wrap — the sound literally rises as you
// keep doing well.
export function playChimeStep(level) {
  const rung = level
    ? Math.min(GLOCK_LADDER.length, Math.max(1, level)) - 1
    : ladderStep++ % GLOCK_LADDER.length;
  play(GLOCK_LADDER[rung], { volume: 0.5 });
}

// The rising three-note "you did it" figure (D → E → G), real strikes.
export function playChimeFigure() {
  play(GLOCK_LADDER[0], { volume: 0.55 });
  later(() => play(GLOCK_LADDER[1], { volume: 0.55 }), 95);
  later(() => play(GLOCK_LADDER[2], { volume: 0.6 }), 190);
}

export function playChimeChord() {
  play("/sounds/chime-chord.mp3", { volume: 0.5 });
}

export function playCheer(variant = "clear-a") {
  play(CHEER_FILES[variant] || CHEER_FILES["clear-a"], { volume: 0.9 });
}

// Real voices shouting "hurray" (public domain, PDSounds) — the
// recorded praise moment in the rotation.
export function playPraiseShout() {
  play("/sounds/praise-hurray.mp3", { volume: 0.85 });
}

// The milestone bell — one real bell strike with its full ring.
export function playBell() {
  play("/sounds/bell-milestone.mp3", { volume: 0.7 });
}

// The full Tier 2 sound stack, shared by celebrateClear and by
// gameFeedback's legacy "win" tone so no completion ever sounds thin.
export function playClearStack(cheerVariant = "clear-a", { praise = false } = {}) {
  playCheer(cheerVariant);
  playChimeFigure();
  if (praise) later(() => playPraiseShout(), 240);
}
