import { useId, useState } from "react";

const SKILL_KIND = {
  focus: "focus",
  speed: "speed",
  memory: "memory",
  math: "math",
  logic: "block",
  words: "word",
  observation: "eyes",
};

const RENDER = {
  focus: { avif: "/mascots/focus.avif", webp: "/mascots/focus.webp" },
  speed: { avif: "/mascots/speed.avif", webp: "/mascots/speed.webp" },
  memory: { avif: "/mascots/memory.avif", webp: "/mascots/memory.webp" },
  tiles: { avif: "/mascots/tiles.avif", webp: "/mascots/tiles.webp" },
  math: { avif: "/mascots/math.avif", webp: "/mascots/math.webp" },
  word: { avif: "/mascots/word.avif", webp: "/mascots/word.webp" },
  block: { avif: "/mascots/block.avif", webp: "/mascots/block.webp" },
  "2048": { avif: "/mascots/2048.avif", webp: "/mascots/2048.webp" },
  quiz: { avif: "/mascots/quiz.avif", webp: "/mascots/quiz.webp" },
};

export function avatarKindForSkill(skill) {
  return SKILL_KIND[skill] || "focus";
}

function FocusAvatar({ uid }) {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <ellipse className="avatar-shadow" cx="32" cy="56" rx="14" ry="3.5" fill="rgba(0,0,0,.28)" />
      <g className="avatar-bob">
        <circle cx="32" cy="34" r="18" fill={`url(#${uid}-focus)`} />
        <ellipse cx="24" cy="26" rx="7" ry="4" fill="rgba(255,255,255,.45)" />
        <g className="avatar-blink" style={{ transformOrigin: "32px 34px" }}>
          <ellipse cx="32" cy="34" rx="10" ry="11" fill="#fff" />
          <circle className="avatar-pulse" cx="32" cy="34" r="6" fill="#9f1239" />
          <circle cx="34" cy="32" r="2" fill="#fff" />
        </g>
      </g>
      <defs>
        <radialGradient id={`${uid}-focus`} cx="30%" cy="28%"><stop offset="0%" stopColor="#fda4af" /><stop offset="100%" stopColor="#e11d48" /></radialGradient>
      </defs>
    </svg>
  );
}

function SpeedAvatar({ uid }) {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <ellipse className="avatar-shadow" cx="32" cy="56" rx="14" ry="3.5" fill="rgba(0,0,0,.28)" />
      <g className="avatar-dash">
        <path d="M10 30h10" stroke="#fde68a" strokeWidth="3" strokeLinecap="round" opacity=".7" />
        <path d="M8 38h14" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" opacity=".55" />
        <g className="avatar-bob">
          <path d="M22 22 L50 32 L22 42 L28 32 Z" fill={`url(#${uid}-speed)`} />
          <circle cx="46" cy="32" r="7" fill="#fff7ed" />
          <circle cx="47" cy="31" r="2.4" fill="#9a3412" />
        </g>
      </g>
      <defs>
        <linearGradient id={`${uid}-speed`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fde68a" /><stop offset="100%" stopColor="#d97706" /></linearGradient>
      </defs>
    </svg>
  );
}

function MemoryAvatar({ uid }) {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <ellipse className="avatar-shadow" cx="32" cy="56" rx="16" ry="3.5" fill="rgba(0,0,0,.28)" />
      <g className="avatar-bob">
        <circle className="avatar-orbit" cx="22" cy="34" r="12" fill={`url(#${uid}-mem-a)`} />
        <circle className="avatar-orbit-rev" cx="42" cy="30" r="11" fill={`url(#${uid}-mem-b)`} />
        <circle cx="24" cy="30" r="3" fill="rgba(255,255,255,.55)" />
        <circle cx="44" cy="26" r="2.5" fill="rgba(255,255,255,.5)" />
      </g>
      <defs>
        <radialGradient id={`${uid}-mem-a`} cx="32%" cy="30%"><stop offset="0%" stopColor="#ddd6fe" /><stop offset="100%" stopColor="#6d28d9" /></radialGradient>
        <radialGradient id={`${uid}-mem-b`} cx="32%" cy="30%"><stop offset="0%" stopColor="#c4b5fd" /><stop offset="100%" stopColor="#5b21b6" /></radialGradient>
      </defs>
    </svg>
  );
}

function TilesAvatar() {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <ellipse className="avatar-shadow" cx="32" cy="56" rx="14" ry="3.5" fill="rgba(0,0,0,.28)" />
      <g className="avatar-bob">
        <g className="avatar-tilt">
          <rect x="16" y="18" width="14" height="14" rx="4" fill="#5eead4" />
          <rect x="32" y="18" width="14" height="14" rx="4" fill="#2dd4bf" />
          <rect x="16" y="34" width="14" height="14" rx="4" fill="#14b8a6" />
          <rect x="32" y="34" width="14" height="14" rx="4" fill="#99f6e4" />
          <circle cx="23" cy="25" r="2" fill="#042f2e" />
          <circle cx="39" cy="25" r="2" fill="#042f2e" />
          <path d="M22 42c4 4 14 4 18 0" stroke="#042f2e" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

function MathAvatar({ uid }) {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <ellipse className="avatar-shadow" cx="32" cy="56" rx="14" ry="3.5" fill="rgba(0,0,0,.28)" />
      <g className="avatar-bob">
        <rect x="16" y="16" width="32" height="36" rx="10" fill={`url(#${uid}-math)`} />
        <rect x="21" y="22" width="22" height="10" rx="4" fill="rgba(255,255,255,.88)" />
        <text className="avatar-count" x="32" y="30" textAnchor="middle" fontSize="8" fontWeight="800" fill="#0369a1">8</text>
        <circle cx="24" cy="40" r="3.2" fill="#fff" />
        <circle cx="32" cy="40" r="3.2" fill="#fff" />
        <circle cx="40" cy="40" r="3.2" fill="#fff" />
        <rect x="21" y="45.5" width="22" height="3.4" rx="1.6" fill="#67e8f9" />
      </g>
      <defs>
        <linearGradient id={`${uid}-math`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#67e8f9" /><stop offset="100%" stopColor="#0284c7" /></linearGradient>
      </defs>
    </svg>
  );
}

function WordAvatar({ uid }) {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <ellipse className="avatar-shadow" cx="32" cy="56" rx="14" ry="3.5" fill="rgba(0,0,0,.28)" />
      <g className="avatar-bob">
        <path d="M14 40c0-14 8-24 18-24s18 10 18 24c0 8-6 14-18 14S14 48 14 40Z" fill={`url(#${uid}-word)`} />
        <circle cx="26" cy="34" r="3" fill="#7c2d12" />
        <circle cx="38" cy="34" r="3" fill="#7c2d12" />
        <path d="M26 44c3 3 9 3 12 0" stroke="#7c2d12" strokeWidth="2" fill="none" strokeLinecap="round" />
        <g className="avatar-spark">
          <text x="46" y="22" fontSize="12" fontWeight="900" fill="#fff7ed">A</text>
        </g>
      </g>
      <defs>
        <linearGradient id={`${uid}-word`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fdba74" /><stop offset="100%" stopColor="#ea580c" /></linearGradient>
      </defs>
    </svg>
  );
}

function BlockAvatar() {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <ellipse className="avatar-shadow" cx="32" cy="56" rx="14" ry="3.5" fill="rgba(0,0,0,.28)" />
      <g className="avatar-bob">
        <g className="avatar-stack">
          <rect x="20" y="14" width="16" height="16" rx="4" fill="#93c5fd" />
          <rect x="28" y="26" width="16" height="16" rx="4" fill="#3b82f6" />
          <rect x="16" y="34" width="20" height="16" rx="4" fill="#1d4ed8" />
          <circle cx="26" cy="22" r="1.6" fill="#1e3a8a" />
          <circle cx="36" cy="34" r="1.6" fill="#dbeafe" />
        </g>
      </g>
    </svg>
  );
}

function MergeAvatar() {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <ellipse className="avatar-shadow" cx="32" cy="56" rx="14" ry="3.5" fill="rgba(0,0,0,.28)" />
      <g className="avatar-bob">
        <g className="avatar-merge">
          <rect x="10" y="22" width="22" height="22" rx="6" fill="#fbbf24" />
          <rect x="32" y="22" width="22" height="22" rx="6" fill="#f59e0b" />
        </g>
        <text x="32" y="37" textAnchor="middle" fontSize="11" fontWeight="900" fill="#78350f">8</text>
      </g>
    </svg>
  );
}

function QuizAvatar({ uid }) {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <ellipse className="avatar-shadow" cx="32" cy="56" rx="14" ry="3.5" fill="rgba(0,0,0,.28)" />
      <g className="avatar-bob">
        <ellipse className="avatar-spin" cx="32" cy="34" rx="22" ry="8" fill="none" stroke="#86efac" strokeWidth="2" />
        <circle cx="32" cy="34" r="14" fill={`url(#${uid}-quiz)`} />
        <circle cx="27" cy="30" r="2.4" fill="#052e16" />
        <circle cx="37" cy="30" r="2.4" fill="#052e16" />
        <path d="M27 40c3 3 7 3 10 0" stroke="#052e16" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle className="avatar-spark" cx="48" cy="18" r="3" fill="#bbf7d0" />
      </g>
      <defs>
        <radialGradient id={`${uid}-quiz`} cx="32%" cy="30%"><stop offset="0%" stopColor="#bbf7d0" /><stop offset="100%" stopColor="#15803d" /></radialGradient>
      </defs>
    </svg>
  );
}

function EyesAvatar({ uid }) {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <ellipse className="avatar-shadow" cx="32" cy="56" rx="14" ry="3.5" fill="rgba(0,0,0,.28)" />
      <g className="avatar-bob">
        <path d="M14 50 C11 32 17 15 32 14 C47 15 53 32 50 50 C42 54 22 54 14 50 Z" fill={`url(#${uid}-eyes)`} />
        <path d="M14 50 C11 32 17 15 32 14 C47 15 53 32 50 50 C42 54 22 54 14 50 Z" fill="none" stroke="#701a75" strokeWidth="1.6" />
        <ellipse cx="32" cy="40" rx="9" ry="8" fill="#fae8ff" opacity=".55" />
        <circle cx="24.5" cy="31" r="5.6" fill="#fff" />
        <circle cx="39.5" cy="31" r="5.6" fill="#fff" />
        <circle cx="24.5" cy="31" r="2.8" fill="#3b0764" />
        <circle cx="39.5" cy="31" r="2.8" fill="#3b0764" />
        <circle cx="25.6" cy="29.8" r="1" fill="#fff" />
        <circle cx="40.6" cy="29.8" r="1" fill="#fff" />
        <path d="M29.8 38.4 L32 41 L34.2 38.4 Z" fill="#f59e0b" />
        <path d="M18 16 l-3.4 -4.6 M46 16 l3.4 -4.6" stroke="#701a75" strokeWidth="2.4" strokeLinecap="round" />
        <circle className="avatar-spark" cx="52" cy="14" r="2.6" fill="#f0abfc" />
      </g>
      <defs>
        <radialGradient id={`${uid}-eyes`} cx="32%" cy="28%"><stop offset="0%" stopColor="#f0abfc" /><stop offset="100%" stopColor="#a21caf" /></radialGradient>
      </defs>
    </svg>
  );
}

const AVATARS = {
  eyes: EyesAvatar,
  focus: FocusAvatar,
  speed: SpeedAvatar,
  memory: MemoryAvatar,
  tiles: TilesAvatar,
  math: MathAvatar,
  word: WordAvatar,
  block: BlockAvatar,
  "2048": MergeAvatar,
  quiz: QuizAvatar,
};

function SvgAvatar({ kind = "focus", size = 56, className = "", reaction = null }) {
  const uid = useId().replace(/:/g, "");
  const Avatar = AVATARS[kind] || FocusAvatar;
  return (
    <div className={`game-avatar mascot-kind-${kind} ${reaction ? `mascot-react-${reaction}` : ""} ${className}`} style={{ width: size, height: size }}>
      <Avatar uid={uid} />
    </div>
  );
}

function RenderAvatar({ kind, size, className, reaction }) {
  const [failed, setFailed] = useState(false);
  const src = RENDER[kind];
  if (failed || !src) return <SvgAvatar kind={kind} size={size} className={className} reaction={reaction} />;
  return (
    <div className={`game-avatar game-avatar-render mascot-kind-${kind} ${reaction ? `mascot-react-${reaction}` : ""} ${className}`} style={{ width: size, height: size }}>
      <picture>
        <source type="image/avif" srcSet={src.avif} />
        <img
          src={src.webp}
          alt=""
          width={size}
          height={size}
          decoding="async"
          loading={size >= 80 ? "eager" : "lazy"}
          draggable={false}
          className="mascot-render"
          onError={() => setFailed(true)}
        />
      </picture>
    </div>
  );
}

export default function GameAvatar({ kind = "focus", size = 56, className = "", mode = "auto", reaction = null }) {
  const useRender = mode === "render" || (mode !== "svg" && size >= 48 && RENDER[kind]);
  if (useRender) return <RenderAvatar kind={kind} size={size} className={className} reaction={reaction} />;
  return <SvgAvatar kind={kind} size={size} className={className} reaction={reaction} />;
}
