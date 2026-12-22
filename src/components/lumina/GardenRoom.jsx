import { useEffect, useRef, useState } from "react";
import {
  AMBIENCE_CHANGE_EVENT,
  BG_STYLE_CHANGE_EVENT,
  BG_STYLE_CLASSIC,
  ambienceOn,
  getBackgroundStyle,
} from "@/lib/livingScenes";
import { refreshAmbience, setAmbienceScene } from "@/lib/ambiencePlayer";
import { daypartFor } from "@/lib/livingMascot";
import AmbientBackground from "@/components/lumina/AmbientBackground";

// ————————————————————————————————————————————————————————————————
// The Garden Room (owner, Dec 22 2026): "they have a throne room —
// we need some kind of room where all of ours get in." Home and
// Daily now live INSIDE one persistent place instead of floating
// tabs on dark: stone garden walls, an arched window that follows
// the same daypart clock as the sprout (dawn gold, bright noon,
// amber dusk, moonlit night), hanging vines, lantern light that
// warms as the day fades, and a wooden floor under the nav.
//
// Layers are pure CSS + one small firefly canvas (the living
// backgrounds' budget: DPR-capped, paused when hidden, one static
// frame under prefers-reduced-motion). A dim veil keeps every
// card and line of copy legible. The room IS the night garden, so
// it also keeps the garden soundscape binding the old Daily
// background provided; the player's Classic-style choice is
// honored exactly as before.
// ————————————————————————————————————————————————————————————————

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

function useDaypart() {
  const [daypart, setDaypart] = useState(() => daypartFor(new Date()));
  useEffect(() => {
    const timer = setInterval(() => setDaypart(daypartFor(new Date())), 60000);
    return () => clearInterval(timer);
  }, []);
  return daypart;
}

// Deterministic RNG — the fireflies settle in the same garden
// every visit (same trick as the living scenes).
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

function FireflyCanvas({ reduced, night }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    const rand = rng(1207);
    const stars = Array.from({ length: 30 }, () => ({
      x: rand(), y: rand() * 0.4, r: 0.6 + rand() * 1.2,
      phase: rand() * Math.PI * 2, speed: 0.25 + rand() * 0.6,
    }));
    const flies = Array.from({ length: 18 }, () => ({
      x: 0.06 + rand() * 0.88,
      y: 0.3 + rand() * 0.6,
      size: 10 + rand() * 12,
      phase: rand() * Math.PI * 2,
      phase2: rand() * Math.PI * 2,
      drift: 0.6 + rand() * 0.8,
      blink: 0.45 + rand() * 0.55,
    }));
    let raf = 0;
    let running = false;
    let elapsed = 0;
    let last = 0;
    let width = 0;
    let height = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      if (night) {
        ctx.fillStyle = "#e6efff";
        for (const star of stars) {
          ctx.globalAlpha = 0.4 * (0.55 + 0.45 * Math.sin(elapsed * star.speed + star.phase));
          ctx.beginPath();
          ctx.arc(star.x * width, star.y * height, star.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      const img = glowSprite("216,247,154");
      for (const fly of flies) {
        const x = (fly.x + Math.sin(elapsed * 0.11 * fly.drift + fly.phase) * 0.035) * width;
        const y = (fly.y + Math.cos(elapsed * 0.09 * fly.drift + fly.phase2) * 0.026) * height;
        const glow = Math.pow((Math.sin(elapsed * fly.blink + fly.phase) + 1) / 2, 2);
        ctx.globalAlpha = 0.1 + glow * 0.7;
        ctx.drawImage(img, x - fly.size / 2, y - fly.size / 2, fly.size, fly.size);
        ctx.globalAlpha = 0.3 + glow * 0.6;
        ctx.fillStyle = "#fdf6c8";
        ctx.beginPath();
        ctx.arc(x, y, 1.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 1.75);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) {
        elapsed = 9;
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
  }, [reduced, night]);

  return <canvas ref={ref} className="room-canvas" aria-hidden="true" />;
}

function Vine({ side }) {
  const flip = side === "right";
  return (
    <svg
      className={`room-vine ${flip ? "room-vine-r" : ""}`}
      style={flip ? { right: 2 } : { left: 2 }}
      width="54"
      height="190"
      viewBox="0 0 54 190"
      aria-hidden="true"
    >
      <g transform={flip ? "translate(54,0) scale(-1,1)" : undefined}>
        <path d="M10 -4 C 16 44, 4 84, 12 128 C 16 152, 10 172, 13 194" fill="none" stroke="#2b4a2e" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M26 -4 C 30 30, 20 58, 27 92" fill="none" stroke="#22401f" strokeWidth="2.6" strokeLinecap="round" opacity=".8" />
        {[
          [14, 26, -24], [8, 58, 28], [16, 92, -30], [10, 126, 24], [14, 158, -20],
          [28, 40, 20], [24, 74, -26],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
            <ellipse cx="0" cy="0" rx="8.5" ry="4.6" fill={i % 2 ? "#3f7a3a" : "#4c8a42"} />
            <path d="M-8 0 H8" stroke="#2b4a2e" strokeWidth="1.1" />
          </g>
        ))}
        <circle cx="20" cy="112" r="3.4" fill="#c4b5fd" opacity=".85" />
        <circle cx="7" cy="140" r="2.8" fill="#f9a8d4" opacity=".8" />
      </g>
    </svg>
  );
}

function Lantern({ side }) {
  return (
    <div className={`room-lantern room-lantern-${side === "right" ? "r" : "l"}`} aria-hidden="true">
      <svg width="30" height="40" viewBox="0 0 30 40" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)" }}>
        <path d="M15 0 v5" stroke="#57401a" strokeWidth="2.4" />
        <rect x="7" y="5" width="16" height="4" rx="2" fill="#57401a" />
        <rect x="8.5" y="9" width="13" height="19" rx="4.5" fill="rgba(30,18,4,.88)" />
        <rect x="11" y="12" width="8" height="13" rx="3.5" fill="#ffca6a" />
        <rect x="7" y="28" width="16" height="4" rx="2" fill="#57401a" />
      </svg>
    </div>
  );
}

export default function GardenRoom() {
  const [bgStyle, setBgStyle] = useState(getBackgroundStyle);
  const [ambience, setAmbience] = useState(ambienceOn);
  const daypart = useDaypart();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const update = () => {
      setBgStyle(getBackgroundStyle());
      setAmbience(ambienceOn());
    };
    window.addEventListener(BG_STYLE_CHANGE_EVENT, update);
    window.addEventListener(AMBIENCE_CHANGE_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(BG_STYLE_CHANGE_EVENT, update);
      window.removeEventListener(AMBIENCE_CHANGE_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  // The room is the night garden — keep its soundscape bound the
  // way the Daily living background did before the room existed.
  useEffect(() => {
    setAmbienceScene("garden");
    return () => setAmbienceScene(null);
  }, []);

  useEffect(() => {
    refreshAmbience();
  }, [ambience]);

  if (bgStyle === BG_STYLE_CLASSIC) return <AmbientBackground />;

  return (
    <div className={`room room-${daypart} pointer-events-none fixed inset-0 overflow-hidden`} aria-hidden="true">
      <div className="room-wall" />
      <div className="room-window">
        <div className="room-sky" />
        <div className="room-orb" />
        <div className="room-hills" />
      </div>
      <div className="room-column room-column-l" />
      <div className="room-column room-column-r" />
      <Vine side="left" />
      <Vine side="right" />
      <Lantern side="left" />
      <Lantern side="right" />
      <FireflyCanvas reduced={reduced} night={daypart === "night" || daypart === "evening"} />
      <div className="room-floor" />
      <div className="room-veil" />
    </div>
  );
}
