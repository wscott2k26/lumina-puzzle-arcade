import { useEffect, useRef, useState } from "react";
import GameAvatar from "@/components/lumina/GameAvatar";
import { CELEBRATION_EVENT, TOUCH_EVENT } from "@/lib/celebrationEvents";
import "@/celebrations.css";

// The celebration stage. Mounted once at the app root; the tier
// engine (lib/celebrations.js) fires window events and this renders
// them: canvas confetti in rotating styles, tap-point puffs for
// Tier 0, the sprout mascot peeking / bouncing / dancing, and praise
// banners. The layer never captures touches — a tap anywhere skips
// the moment AND still reaches the game underneath (research law:
// celebrations never hold the player hostage). Reduced-motion gets
// a calm static badge instead of the show.

const PALETTES = {
  classic: ["#fbbf24", "#a78bfa", "#2dd4bf", "#f472b6", "#ffffff"],
  golden: ["#f59e0b", "#fbbf24", "#fde68a", "#fff7ed"],
  petal: ["#fbcfe8", "#f9a8d4", "#ffffff", "#fda4af"],
  sparkle: ["#67e8f9", "#2dd4bf", "#ffffff", "#a5f3fc"],
  "star-shower": ["#fbbf24", "#f59e0b", "#fde68a", "#ffffff"],
  aurora: ["#6ee7b7", "#a78bfa", "#67e8f9", "#f0abfc"],
};

const BURST_COUNTS = { 2: 55, 3: 70, 4: 85 };

function makeParticles(style, tier, width, height) {
  const count = BURST_COUNTS[tier] || 55;
  const colors = PALETTES[style] || PALETTES.classic;
  const particles = [];
  for (let i = 0; i < count; i += 1) {
    const base = {
      x: Math.random() * width,
      y: (Math.random() * 0.55 - 0.12) * height,
      size: 5 + Math.random() * 6,
      color: colors[i % colors.length],
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.16,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.02,
      alpha: 0.85 + Math.random() * 0.15,
    };
    if (style === "petal" || style === "aurora") {
      particles.push({ ...base, kind: "petal", vy: 0.55 + Math.random() * 0.8, vx: 0 });
    } else if (style === "sparkle") {
      particles.push({ ...base, kind: "sparkle", size: 2 + Math.random() * 3, vy: 1 + Math.random() * 1.4, vx: 0 });
    } else if (style === "star-shower") {
      particles.push({ ...base, kind: "star", vy: 0.9 + Math.random() * 1.1, vx: (Math.random() - 0.5) * 0.4 });
    } else if (style === "golden") {
      particles.push({ ...base, kind: Math.random() > 0.5 ? "rect" : "circle", vy: 0.8 + Math.random() * 1.1, vx: (Math.random() - 0.5) * 0.3 });
    } else {
      particles.push({ ...base, kind: "rect", vy: 1 + Math.random() * 1.3, vx: (Math.random() - 0.5) * 0.5 });
    }
  }
  return particles;
}

function makePuff(x, y) {
  const colors = PALETTES.classic;
  return Array.from({ length: 8 }, (_, i) => ({
    kind: "puff",
    x,
    y,
    vx: Math.cos((i / 8) * Math.PI * 2) * (0.6 + Math.random() * 0.9),
    vy: Math.sin((i / 8) * Math.PI * 2) * (0.6 + Math.random() * 0.9) - 0.4,
    size: 2.5 + Math.random() * 3,
    color: colors[i % colors.length],
    rot: 0,
    vr: 0,
    sway: 0,
    swaySpeed: 0,
    alpha: 0.9,
    life: 1,
  }));
}

function drawStar(ctx, p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.globalAlpha = p.alpha;
  ctx.fillStyle = p.color;
  ctx.beginPath();
  const spikes = 5;
  const outer = p.size;
  const inner = p.size * 0.45;
  for (let i = 0; i < spikes * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / spikes - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawParticle(ctx, p, t) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, p.alpha * (p.life ?? 1));
  ctx.fillStyle = p.color;
  if (p.kind === "star") {
    drawStar(ctx, p);
  } else if (p.kind === "petal") {
    ctx.translate(p.x + Math.sin(p.sway + t * p.swaySpeed) * 14, p.y);
    ctx.rotate(p.rot + Math.sin(p.sway + t * p.swaySpeed) * 0.6);
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size * 0.55, p.size, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === "sparkle" || p.kind === "puff") {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === "circle") {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
  }
  ctx.restore();
}

const UNLOCK_LABELS = {
  "confetti:star-shower": "Star Shower confetti",
  "confetti:aurora": "Aurora confetti",
  "dance:wiggle": "the Wiggle dance",
  "dance:victory": "the Victory Leap dance",
  "praise:extra": "new praise lines",
};

export default function CelebrationOverlay() {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const rafRef = useRef(0);
  const dismissRef = useRef(null);
  const kickRef = useRef(null);
  const [active, setActive] = useState(null);
  const [leaving, setLeaving] = useState(false);
  const [reduced] = useState(
    () => typeof window !== "undefined" && typeof window.matchMedia === "function"
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  // Canvas loop — runs only while particles exist.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return undefined;
    const ctx = canvas.getContext("2d");
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(3, (now - last) / 16.7);
      last = now;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const t = now;
      particlesRef.current = particlesRef.current.filter((p) => {
        if (p.kind === "puff") {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= 0.028 * dt;
          return p.life > 0;
        }
        p.y += p.vy * dt;
        p.x += (p.vx || 0) * dt;
        p.rot += p.vr * dt;
        return p.y < window.innerHeight + 30;
      });
      for (const p of particlesRef.current) drawParticle(ctx, p, t);
      if (particlesRef.current.length) rafRef.current = requestAnimationFrame(tick);
      else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        rafRef.current = 0;
      }
    };
    const kick = () => {
      if (!rafRef.current && particlesRef.current.length) {
        last = performance.now();
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    kickRef.current = kick;
    return () => {
      window.removeEventListener("resize", resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      kickRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const dismiss = () => {
      setLeaving(true);
      window.setTimeout(() => {
        setActive(null);
        setLeaving(false);
        particlesRef.current = particlesRef.current.filter((p) => p.kind === "puff");
      }, 180);
    };
    dismissRef.current = dismiss;

    const onCelebration = (event) => {
      const detail = event.detail || {};
      if (detail.tier === 1) {
        setActive({ ...detail, key: Date.now() });
        window.setTimeout(() => setActive((cur) => (cur && cur.tier === 1 ? null : cur)), detail.durationMs || 1100);
        return;
      }
      if (detail.tier >= 2) {
        setLeaving(false);
        setActive({ ...detail, key: Date.now() });
        if (!reduced) {
          particlesRef.current = [
            ...particlesRef.current.filter((p) => p.kind === "puff"),
            ...makeParticles(detail.confetti || "classic", detail.tier, window.innerWidth, window.innerHeight),
          ];
          if (kickRef.current) kickRef.current();
        }
        window.clearTimeout(onCelebration._timer);
        onCelebration._timer = window.setTimeout(dismiss, detail.durationMs || 2500);
      }
    };
    const onTouch = (event) => {
      if (reduced) return;
      const { x, y } = event.detail || {};
      if (typeof x !== "number" || typeof y !== "number") return;
      particlesRef.current = [...particlesRef.current.slice(-160), ...makePuff(x, y)];
      if (kickRef.current) kickRef.current();
    };
    const onTap = () => {
      if (active && active.tier >= 2) dismiss();
    };
    window.addEventListener(CELEBRATION_EVENT, onCelebration);
    window.addEventListener(TOUCH_EVENT, onTouch);
    window.addEventListener("pointerdown", onTap, { capture: true, passive: true });
    return () => {
      window.removeEventListener(CELEBRATION_EVENT, onCelebration);
      window.removeEventListener(TOUCH_EVENT, onTouch);
      window.removeEventListener("pointerdown", onTap, { capture: true });
    };
  }, [active, reduced]);

  if (!active) {
    return (
      <div className="celebration-layer" aria-hidden="true">
        <canvas ref={canvasRef} className="celebration-canvas" />
      </div>
    );
  }

  if (reduced && active.tier >= 2) {
    return (
      <div className="celebration-layer" aria-hidden="true">
        <canvas ref={canvasRef} className="celebration-canvas" />
        <div className="celebration-badge" key={active.key}>
          <GameAvatar kind="quiz" size={72} mode="svg" />
          <div className="celebration-praise" style={{ fontSize: 22 }}>{active.praise}</div>
          {active.label ? <div className="celebration-sub">{active.label}</div> : null}
        </div>
      </div>
    );
  }

  return (
    <div className="celebration-layer" aria-hidden="true">
      <canvas ref={canvasRef} className="celebration-canvas" />
      {active.tier === 1 ? (
        <div className="celebration-peek" key={active.key}>
          <GameAvatar kind="quiz" size={76} mode="svg" />
        </div>
      ) : (
        <div className={`celebration-stage ${leaving ? "celebration-stage-out" : ""}`} key={active.key}>
          <div className={active.tier === 4 ? "celebration-bloom" : ""}>
            <div className={`celebration-mascot celebration-move-${active.dance || "bounce"}`}>
              <GameAvatar kind="quiz" size={active.tier >= 3 ? 128 : 104} mode="svg" />
            </div>
          </div>
          {active.praise ? <div className="celebration-praise">{active.praise}</div> : null}
          {active.label ? <div className="celebration-sub">{active.label}</div> : null}
          {(active.unlocks || []).map((id) => (
            <div className="celebration-unlock" key={id}>Unlocked: {UNLOCK_LABELS[id] || id}</div>
          ))}
        </div>
      )}
    </div>
  );
}
