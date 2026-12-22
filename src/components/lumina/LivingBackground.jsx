import { useEffect, useRef, useState } from "react";
import {
  AMBIENCE_CHANGE_EVENT,
  BG_STYLE_CHANGE_EVENT,
  BG_STYLE_CLASSIC,
  SCENE_CHANGE_EVENT,
  ambienceOn,
  getBackgroundStyle,
  getScenePreference,
  resolveSceneId,
} from "@/lib/livingScenes";
import { refreshAmbience, setAmbienceScene } from "@/lib/ambiencePlayer";
import AmbientBackground from "@/components/lumina/AmbientBackground";

// Living Backgrounds: four painted places that sit behind the puzzles —
// Night Garden, Ocean Calm, Rainy Window, Aurora Dawn. Motion is slow
// on purpose (tens of seconds per cycle): CSS keyframes for the big
// shapes, one small canvas per scene for particles. Everything pauses
// when the app is hidden, and prefers-reduced-motion gets one calm
// static frame. A dim veil keeps every puzzle card perfectly legible.

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => (
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  ));
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

// Small deterministic RNG so a scene's layout is stable between frames
// and visits (no shimmering re-scatter on resize).
function rng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const spriteCache = new Map();
function glowSprite(rgb) {
  if (spriteCache.has(rgb)) return spriteCache.get(rgb);
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, `rgba(${rgb},1)`);
  gradient.addColorStop(0.35, `rgba(${rgb},.42)`);
  gradient.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  spriteCache.set(rgb, canvas);
  return canvas;
}

function makeStars(rand, count, maxY) {
  return Array.from({ length: count }, () => ({
    x: rand(),
    y: rand() * maxY,
    r: 0.6 + rand() * 1.3,
    phase: rand() * Math.PI * 2,
    speed: 0.25 + rand() * 0.6,
  }));
}

function drawStars(ctx, stars, t, w, h, baseAlpha) {
  ctx.fillStyle = "#e6efff";
  for (const star of stars) {
    ctx.globalAlpha = baseAlpha * (0.55 + 0.45 * Math.sin(t * star.speed + star.phase));
    ctx.beginPath();
    ctx.arc(star.x * w, star.y * h, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function gardenPainter() {
  const rand = rng(1207);
  const stars = makeStars(rand, 44, 0.58);
  const flies = Array.from({ length: 24 }, () => ({
    x: 0.06 + rand() * 0.88,
    y: 0.34 + rand() * 0.58,
    size: 11 + rand() * 13,
    phase: rand() * Math.PI * 2,
    phase2: rand() * Math.PI * 2,
    drift: 0.6 + rand() * 0.8,
    blink: 0.45 + rand() * 0.55,
  }));
  const sprite = () => glowSprite("216,247,154");
  return {
    draw(ctx, t, w, h) {
      ctx.clearRect(0, 0, w, h);
      drawStars(ctx, stars, t, w, h, 0.5);
      const img = sprite();
      for (const fly of flies) {
        const x = (fly.x + Math.sin(t * 0.11 * fly.drift + fly.phase) * 0.035) * w;
        const y = (fly.y + Math.cos(t * 0.09 * fly.drift + fly.phase2) * 0.026) * h;
        const glow = Math.pow((Math.sin(t * fly.blink + fly.phase) + 1) / 2, 2);
        ctx.globalAlpha = 0.12 + glow * 0.75;
        ctx.drawImage(img, x - fly.size / 2, y - fly.size / 2, fly.size, fly.size);
        ctx.globalAlpha = 0.35 + glow * 0.6;
        ctx.fillStyle = "#fdf6c8";
        ctx.beginPath();
        ctx.arc(x, y, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  };
}

function oceanPainter() {
  const rand = rng(4201);
  const stars = makeStars(rand, 38, 0.5);
  const moonX = 0.22;
  const flecks = Array.from({ length: 52 }, () => {
    const depth = rand();
    return {
      x: moonX + (rand() - 0.5) * (0.05 + depth * 0.3),
      y: 0.665 + depth * 0.3,
      len: 5 + rand() * 20 * (0.4 + depth),
      phase: rand() * Math.PI * 2,
      speed: 0.16 + rand() * 0.22,
    };
  });
  return {
    draw(ctx, t, w, h) {
      ctx.clearRect(0, 0, w, h);
      drawStars(ctx, stars, t, w, h, 0.42);
      ctx.fillStyle = "#cfe8ff";
      for (const fleck of flecks) {
        const pulse = Math.pow(Math.max(0, Math.sin(t * fleck.speed * Math.PI + fleck.phase)), 3);
        ctx.globalAlpha = pulse * 0.4;
        ctx.fillRect(fleck.x * w - fleck.len / 2, fleck.y * h, fleck.len, 1.6);
      }
      ctx.globalAlpha = 1;
    },
  };
}

function rainPainter() {
  const rand = rng(9021);
  const streaks = Array.from({ length: 42 }, () => ({
    x: rand(),
    y: rand(),
    speed: 0.028 + rand() * 0.05,
    len: 0.014 + rand() * 0.028,
    alpha: 0.05 + rand() * 0.11,
    wobble: rand() * Math.PI * 2,
  }));
  const beads = Array.from({ length: 64 }, () => ({
    x: rand(),
    y: rand(),
    r: 0.7 + rand() * 1.5,
    phase: rand() * Math.PI * 2,
  }));
  return {
    draw(ctx, t, w, h) {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#dceeff";
      for (const bead of beads) {
        ctx.globalAlpha = 0.05 + 0.045 * (0.5 + 0.5 * Math.sin(t * 0.35 + bead.phase));
        ctx.beginPath();
        ctx.arc(bead.x * w, bead.y * h, bead.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = "#cfe6ff";
      ctx.lineWidth = 1.1;
      ctx.lineCap = "round";
      for (const drop of streaks) {
        const y = ((drop.y + t * drop.speed) % 1.14) - 0.07;
        const x = (drop.x + Math.sin(t * 0.6 + drop.wobble) * 0.0016) * w;
        ctx.globalAlpha = drop.alpha;
        ctx.beginPath();
        ctx.moveTo(x, y * h);
        ctx.lineTo(x, (y + drop.len) * h);
        ctx.stroke();
        ctx.globalAlpha = drop.alpha * 1.5;
        ctx.beginPath();
        ctx.arc(x, (y + drop.len) * h, 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  };
}

function auroraPainter() {
  const rand = rng(7331);
  const stars = makeStars(rand, 34, 0.66);
  const motes = Array.from({ length: 26 }, () => ({
    x: rand(),
    y: rand(),
    size: 7 + rand() * 10,
    phase: rand() * Math.PI * 2,
    speed: 0.006 + rand() * 0.009,
    sway: 0.008 + rand() * 0.014,
  }));
  const sprite = () => glowSprite("255,232,186");
  return {
    draw(ctx, t, w, h) {
      ctx.clearRect(0, 0, w, h);
      drawStars(ctx, stars, t, w, h, 0.34);
      const img = sprite();
      for (const mote of motes) {
        const y = 1.06 - ((mote.y + t * mote.speed) % 1.12);
        const x = (mote.x + Math.sin(t * 0.14 + mote.phase) * mote.sway) * w;
        ctx.globalAlpha = 0.16 + 0.3 * (0.5 + 0.5 * Math.sin(t * 0.4 + mote.phase));
        ctx.drawImage(img, x - mote.size / 2, y * h - mote.size / 2, mote.size, mote.size);
      }
      ctx.globalAlpha = 1;
    },
  };
}

const PAINTERS = {
  garden: gardenPainter,
  ocean: oceanPainter,
  rain: rainPainter,
  aurora: auroraPainter,
};

function SceneCanvas({ sceneId, reduced }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    const painter = (PAINTERS[sceneId] || gardenPainter)();
    let raf = 0;
    let running = false;
    let elapsed = 0;
    let last = 0;
    let width = 0;
    let height = 0;

    const render = () => painter.draw(ctx, elapsed, width, height);
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 1.75);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) {
        elapsed = 9; // one calm, settled frame
        render();
      }
    };
    const loop = (now) => {
      if (!running) return;
      elapsed += Math.min(0.1, (now - last) / 1000);
      last = now;
      render();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduced) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    resize();
    window.addEventListener("resize", resize);
    if (!reduced) {
      start();
      document.addEventListener("visibilitychange", onVisibility);
    }
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [sceneId, reduced]);

  return <canvas ref={ref} className="living-canvas" aria-hidden="true" />;
}

function SceneLayers({ sceneId }) {
  if (sceneId === "garden") {
    return (
      <>
        <div className="living-moon living-moon-garden" />
        <div className="living-hill living-hill-back" />
        <div className="living-pond-glow" />
        <div className="living-hill living-hill-front" />
      </>
    );
  }
  if (sceneId === "ocean") {
    return (
      <>
        <div className="living-moon living-moon-ocean" />
        <div className="living-sea" />
        <div className="living-wave living-wave-one" />
        <div className="living-wave living-wave-two" />
        <div className="living-wave living-wave-three" />
      </>
    );
  }
  if (sceneId === "rain") {
    return (
      <>
        <div className="living-rain-glow living-rain-glow-one" />
        <div className="living-rain-glow living-rain-glow-two" />
        <div className="living-rain-glow living-rain-glow-three" />
        <div className="living-glass-sheen" />
      </>
    );
  }
  return (
    <>
      <div className="living-aurora living-aurora-one" />
      <div className="living-aurora living-aurora-two" />
      <div className="living-dawn-glow" />
      <div className="living-ridge living-ridge-back" />
      <div className="living-ridge living-ridge-front" />
    </>
  );
}

export default function LivingBackground({ seed = "" }) {
  const [preference, setPreference] = useState(getScenePreference);
  const [ambience, setAmbience] = useState(ambienceOn);
  const [bgStyle, setBgStyle] = useState(getBackgroundStyle);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const update = () => {
      setPreference(getScenePreference());
      setAmbience(ambienceOn());
      setBgStyle(getBackgroundStyle());
    };
    window.addEventListener(SCENE_CHANGE_EVENT, update);
    window.addEventListener(AMBIENCE_CHANGE_EVENT, update);
    window.addEventListener(BG_STYLE_CHANGE_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(SCENE_CHANGE_EVENT, update);
      window.removeEventListener(AMBIENCE_CHANGE_EVENT, update);
      window.removeEventListener(BG_STYLE_CHANGE_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  const sceneId = resolveSceneId(preference, seed);

  useEffect(() => {
    setAmbienceScene(sceneId);
    return () => setAmbienceScene(null);
  }, [sceneId]);

  useEffect(() => {
    refreshAmbience();
  }, [ambience]);

  // The player's background-style choice: Classic themes swap the
  // living scene for Lumina's original abstract look. The scene (and
  // its soundscape logic) keeps resolving underneath either way.
  if (bgStyle === BG_STYLE_CLASSIC) return <AmbientBackground />;

  return (
    <div className={`living-bg living-${sceneId} pointer-events-none fixed inset-0 overflow-hidden`} aria-hidden="true">
      <div className="living-sky" />
      <SceneLayers sceneId={sceneId} />
      <SceneCanvas sceneId={sceneId} reduced={reduced} />
      <div className="living-dim" />
    </div>
  );
}
