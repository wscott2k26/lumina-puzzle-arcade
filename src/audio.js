let ctx;
let muted = false;

export function setMuted(v) {
  muted = Boolean(v);
}

export function isMuted() {
  return muted;
}

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function env(gain, t, a = 0.01, d = 0.2, peak = 0.18) {
  gain.gain.cancelScheduledValues(t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + a);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}

function noiseBuffer(seconds = 0.3) {
  const c = ac();
  const n = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

export function unlockAudio() {
  try { ac(); } catch { /* ignore */ }
}

export function playTap() {
  if (muted) return;
  const c = ac();
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(620, t);
  o.frequency.exponentialRampToValueAtTime(420, t + 0.08);
  env(g, t, 0.005, 0.09, 0.08);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + 0.12);
}

export function playCrunch() {
  if (muted) return;
  const c = ac();
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(0.28);
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(1800, t);
  bp.Q.value = 0.7;
  const g = c.createGain();
  env(g, t, 0.004, 0.22, 0.22);
  src.connect(bp).connect(g).connect(c.destination);
  src.start(t);
  // paper tear overtone
  const o = c.createOscillator();
  const g2 = c.createGain();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(60, t + 0.18);
  env(g2, t, 0.01, 0.2, 0.05);
  o.connect(g2).connect(c.destination);
  o.start(t);
  o.stop(t + 0.22);
}

export function playChime() {
  if (muted) return;
  const c = ac();
  const t = c.currentTime;
  [523.25, 659.25, 783.99].forEach((f, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.value = f;
    env(g, t + i * 0.07, 0.01, 0.35, 0.07);
    o.connect(g).connect(c.destination);
    o.start(t + i * 0.07);
    o.stop(t + 0.5);
  });
}

export function playWarn() {
  if (muted) return;
  const c = ac();
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(340, t);
  o.frequency.exponentialRampToValueAtTime(280, t + 0.16);
  env(g, t, 0.01, 0.18, 0.06);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + 0.22);
}
