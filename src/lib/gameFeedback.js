import { storageGet } from "@/lib/storage";

let audioContext;
let master;

function readPreference(key, legacyKey) {
  const current = storageGet(key);
  if (current !== null) return current !== "off";
  const legacy = storageGet(legacyKey);
  return legacy !== "off";
}

function context() {
  if (typeof window === "undefined") return null;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  audioContext ||= new AudioCtor();
  if (!master) {
    master = audioContext.createGain();
    master.gain.value = 0.22;
    const filter = audioContext.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2400;
    master.connect(filter).connect(audioContext.destination);
  }
  if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
  return audioContext;
}

function voice(ctx, { freq, duration, type = "sine", gain = 0.08, delay = 0, slide }) {
  const t = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const amp = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(freq, t);
  if (slide) oscillator.frequency.exponentialRampToValueAtTime(slide, t + duration);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  oscillator.connect(amp).connect(master);
  oscillator.start(t);
  oscillator.stop(t + duration + 0.03);
}

const PATTERNS = {
  select: [{ freq: 880, duration: 0.045, type: "triangle", gain: 0.05 }],
  place: [
    { freq: 523.25, duration: 0.09, type: "sine", gain: 0.07 },
    { freq: 659.25, duration: 0.08, type: "sine", gain: 0.045, delay: 0.04 },
  ],
  clear: [
    { freq: 523.25, duration: 0.12, type: "sine", gain: 0.08 },
    { freq: 659.25, duration: 0.12, type: "sine", gain: 0.07, delay: 0.07 },
    { freq: 783.99, duration: 0.18, type: "sine", gain: 0.06, delay: 0.14 },
  ],
  fail: [
    { freq: 220, duration: 0.14, type: "triangle", gain: 0.06, slide: 146 },
    { freq: 164.81, duration: 0.2, type: "sine", gain: 0.05, delay: 0.08 },
  ],
  start: [
    { freq: 392, duration: 0.1, type: "sine", gain: 0.055 },
    { freq: 587.33, duration: 0.16, type: "sine", gain: 0.06, delay: 0.08 },
  ],
  win: [
    { freq: 523.25, duration: 0.14, type: "sine", gain: 0.07 },
    { freq: 659.25, duration: 0.14, type: "sine", gain: 0.06, delay: 0.1 },
    { freq: 783.99, duration: 0.14, type: "sine", gain: 0.06, delay: 0.2 },
    { freq: 1046.5, duration: 0.24, type: "sine", gain: 0.05, delay: 0.3 },
  ],
  tick: [{ freq: 1320, duration: 0.03, type: "square", gain: 0.025 }],
};

export function playTone(kind, enabled) {
  if (!enabled) return;
  const ctx = context();
  if (!ctx) return;
  const notes = PATTERNS[kind] || PATTERNS.place;
  notes.forEach((note) => voice(ctx, note));
}

export function haptic(pattern, enabled) {
  if (enabled && typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(pattern);
}

export const soundOn = () => readPreference("lumina-sound", "prism-sound");
export const hapticOn = () => readPreference("lumina-haptic", "prism-haptic");
