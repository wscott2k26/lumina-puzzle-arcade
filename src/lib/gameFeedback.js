import { storageGet } from "@/lib/storage";

let audioContext;

function readPreference(key, legacyKey) {
  const current = storageGet(key);
  if (current !== null) return current !== "off";
  const legacy = storageGet(legacyKey);
  return legacy !== "off";
}

export function playTone(kind, enabled) {
  if (!enabled || typeof window === "undefined") return;
  const AudioCtor = window.AudioContext || window["webkitAudioContext"];
  if (!AudioCtor) return;
  audioContext ||= new AudioCtor();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const tones = { select: [420, 0.035], place: [520, 0.06], clear: [820, 0.14], fail: [180, 0.16] };
  const [frequency, duration] = tones[kind] || tones.place;
  oscillator.type = kind === "clear" ? "sine" : "triangle";
  oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
  gain.gain.setValueAtTime(0.08, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

export function haptic(pattern, enabled) {
  if (enabled && typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(pattern);
}

export const soundOn = () => readPreference("lumina-sound", "prism-sound");
export const hapticOn = () => readPreference("lumina-haptic", "prism-haptic");
