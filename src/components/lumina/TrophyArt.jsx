import { useId } from "react";

// TrophyArt — every trophy in the case is its own designed piece:
// distinct silhouette, distinct metal, rendered as inline SVG in the
// app's art language. Earned trophies render in full metal with a
// warm glow; unearned render as slate ghosts of the same silhouette,
// so the road ahead is always visible in the case.

export const METALS = {
  bronze: { hi: "#ffdcb0", mid: "#e59a4b", low: "#9c5a1d", deep: "#5f3408", glow: "rgba(229,154,75,.45)" },
  silver: { hi: "#ffffff", mid: "#c9d8ec", low: "#7e93ad", deep: "#47596e", glow: "rgba(201,216,236,.4)" },
  gold: { hi: "#fff3b0", mid: "#ffc93e", low: "#c07f13", deep: "#7c4d03", glow: "rgba(255,201,62,.5)" },
  platinum: { hi: "#ffffff", mid: "#bdeef7", low: "#5fb6cc", deep: "#2e6f86", glow: "rgba(127,212,232,.5)" },
};

const GHOST = { hi: "#5b6b82", mid: "#43536a", low: "#2e3a4c", deep: "#1d2735", glow: "rgba(0,0,0,0)" };

function Cup({ m, children }) {
  return (
    <>
      <path d="M22 14h28v10a14 14 0 0 1-28 0V14Z" fill={m.fill} stroke={m.deep} strokeWidth="1.6" />
      <path d="M22 18c-6-1-9-4-9-8 5 0 8 1 9 2M50 18c6-1 9-4 9-8-5 0-8 1-9 2" fill="none" stroke={m.fill} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M33 36h6l1.5 8h-9L33 36Z" fill={m.fill} stroke={m.deep} strokeWidth="1.4" />
      <rect x="24" y="44" width="24" height="5" rx="2" fill={m.fill} stroke={m.deep} strokeWidth="1.4" />
      <rect x="20" y="50" width="32" height="4.5" rx="2" fill={m.deep} opacity="0.85" />
      {children}
    </>
  );
}

const ART = {
  // Bronze sprout medallion — First Steps
  sprout: (m) => (
    <>
      <path d="M26 52l-3 12 8-5 5 5 5-5 8 5-3-12" fill={m.deep} opacity="0.8" />
      <circle cx="36" cy="32" r="21" fill={m.fill} stroke={m.deep} strokeWidth="2" />
      <circle cx="36" cy="32" r="16.5" fill="none" stroke={m.deep} strokeWidth="1.2" opacity="0.55" />
      <path d="M36 44c0-6 0-10 0-14" stroke={m.deep} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M36 34c-5 1-8-2-8.5-7 5-1 8 2 8.5 7ZM36 30c1-5 5-7 9-6 0 5-3 8-9 6Z" fill={m.deep} opacity="0.75" />
    </>
  ),
  // Bronze sunrise disc — Workout One
  sunrise: (m) => (
    <>
      <circle cx="36" cy="34" r="22" fill={m.fill} stroke={m.deep} strokeWidth="2" />
      <path d="M20 40a16 16 0 0 1 32 0Z" fill={m.deep} opacity="0.8" />
      <path d="M36 14v5M18 22l3.5 3.5M54 22l-3.5 3.5" stroke={m.deep} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M22 45h28M26 50h20" stroke={m.deep} strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
    </>
  ),
  // Silver rising orbs — Getting Warm
  orbs: (m) => (
    <>
      <ellipse cx="36" cy="60" rx="22" ry="3.4" fill={m.deep} opacity="0.5" />
      <circle cx="20" cy="48" r="8" fill={m.fill} stroke={m.deep} strokeWidth="1.6" />
      <circle cx="38" cy="38" r="11" fill={m.fill} stroke={m.deep} strokeWidth="1.6" />
      <circle cx="54" cy="20" r="7" fill={m.fill} stroke={m.deep} strokeWidth="1.6" />
      <circle cx="17.5" cy="45.5" r="2.4" fill="#fff" opacity="0.75" />
      <circle cx="34.5" cy="34.5" r="3.4" fill="#fff" opacity="0.75" />
      <circle cx="52" cy="18" r="2" fill="#fff" opacity="0.75" />
      <path d="M14 58c8-16 22-30 38-40" fill="none" stroke={m.fill} strokeWidth="1.6" strokeDasharray="2.5 4" strokeLinecap="round" opacity="0.8" />
    </>
  ),
  // Gold grand cup — Century Club
  "grand-cup": (m) => (
    <>
      <path d="M18 10h36v12a18 18 0 0 1-36 0V10Z" fill={m.fill} stroke={m.deep} strokeWidth="1.8" />
      <path d="M18 15c-8-1-12-6-12-11 6 0 10 2 12 4M54 15c8-1 12-6 12-11-6 0-10 2-12 4" fill="none" stroke={m.fill} strokeWidth="4" strokeLinecap="round" />
      <path d="M36 24l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7L36 24Z" fill={m.deep} opacity="0.8" />
      <path d="M32 40h8l2 9H30l2-9Z" fill={m.fill} stroke={m.deep} strokeWidth="1.5" />
      <rect x="22" y="49" width="28" height="5.5" rx="2" fill={m.fill} stroke={m.deep} strokeWidth="1.5" />
      <rect x="17" y="55" width="38" height="5" rx="2" fill={m.deep} opacity="0.9" />
    </>
  ),
  // Silver laurel wreath — Winner's Circle
  laurel: (m) => (
    <>
      <path d="M36 12a23 23 0 1 0 23 23" fill="none" stroke={m.fill} strokeWidth="2" strokeDasharray="1 6" strokeLinecap="round" opacity="0.7" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (150 - i * 24) * (Math.PI / 180);
        const x = 36 + 20 * Math.cos(angle);
        const y = 36 + 20 * Math.sin(angle);
        return <ellipse key={`l${i}`} cx={x} cy={y} rx="5.5" ry="2.8" fill={m.fill} stroke={m.deep} strokeWidth="1" transform={`rotate(${150 - i * 24 - 90} ${x} ${y})`} />;
      })}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (30 + i * 24) * (Math.PI / 180);
        const x = 36 + 20 * Math.cos(angle);
        const y = 36 + 20 * Math.sin(angle);
        return <ellipse key={`r${i}`} cx={x} cy={y} rx="5.5" ry="2.8" fill={m.fill} stroke={m.deep} strokeWidth="1" transform={`rotate(${30 + i * 24 + 90} ${x} ${y})`} />;
      })}
      <circle cx="36" cy="34" r="6.5" fill={m.fill} stroke={m.deep} strokeWidth="1.6" />
      <path d="M28 56c3-2 6-2 8 0 2-2 5-2 8 0l-2 6c-2-1.5-4-1.5-6 0-2-1.5-4-1.5-6 0l-2-6Z" fill={m.fill} stroke={m.deep} strokeWidth="1.3" />
    </>
  ),
  // Bronze flame badge — On a Roll
  "flame-badge": (m) => (
    <>
      <path d="M36 6l20 7v16c0 15-8.5 26-20 33C24.5 55 16 44 16 29V13l20-7Z" fill={m.fill} stroke={m.deep} strokeWidth="2" />
      <path d="M36 22c4 5 7 8 7 13a7 7 0 0 1-14 0c0-3 1.5-5.5 3-8 .5 2 1.5 3 3 3.5C34.5 27 35 24 36 22Z" fill={m.deep} opacity="0.85" />
      <ellipse cx="36" cy="38" rx="3" ry="4" fill={m.hi} opacity="0.9" />
    </>
  ),
  // Silver flame cup — Week of Light
  "flame-cup": (m) => (
    <Cup m={m}>
      <path d="M36 0c3.5 4.5 6 7.5 6 11a6 6 0 0 1-12 0c0-2.2 1-4.2 2.3-6.2.4 1.7 1.3 2.7 2.7 3.3C34.6 5.6 35.2 2.6 36 0Z" fill={m.fill} stroke={m.deep} strokeWidth="1.4" transform="translate(0 2)" />
    </Cup>
  ),
  // Gold flame crown — Monthly Flame
  "flame-crown": (m) => (
    <>
      <path d="M14 46l-2-24c5 3 8 7 10 11l5-16c1 5 3 8 6 10V14c2 6 5 10 9 13l5-16c1 5 3 9 6 12l6-9-2 32H14Z" fill={m.fill} stroke={m.deep} strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="14" y="48" width="44" height="6" rx="3" fill={m.fill} stroke={m.deep} strokeWidth="1.6" />
      <circle cx="24" cy="38" r="2.4" fill={m.deep} opacity="0.8" />
      <circle cx="36" cy="41" r="2.8" fill={m.deep} opacity="0.8" />
      <circle cx="48" cy="38" r="2.4" fill={m.deep} opacity="0.8" />
      <rect x="24" y="58" width="24" height="4" rx="2" fill={m.deep} opacity="0.85" />
    </>
  ),
  // Platinum radiant sun — Hundred-Day Sun
  sun: (m) => (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const long = i % 2 === 0;
        const r1 = 17;
        const r2 = long ? 27 : 22.5;
        return <line key={i} x1={36 + r1 * Math.cos(angle)} y1={36 + r1 * Math.sin(angle)} x2={36 + r2 * Math.cos(angle)} y2={36 + r2 * Math.sin(angle)} stroke={m.fill} strokeWidth={long ? 3.6 : 2.6} strokeLinecap="round" />;
      })}
      <circle cx="36" cy="36" r="15" fill={m.fill} stroke={m.deep} strokeWidth="2" />
      <circle cx="30.5" cy="33" r="1.9" fill={m.deep} opacity="0.8" />
      <circle cx="41.5" cy="33" r="1.9" fill={m.deep} opacity="0.8" />
      <path d="M30 40c2 2.4 4 3.4 6 3.4S40 42.4 42 40" fill="none" stroke={m.deep} strokeWidth="2" strokeLinecap="round" opacity="0.8" />
    </>
  ),
  // Silver star chalice — Radiant
  "star-chalice": (m) => (
    <>
      <path d="M24 8h24l-2.5 16a9.5 9.5 0 0 1-19 0L24 8Z" fill={m.fill} stroke={m.deep} strokeWidth="1.7" />
      <path d="M36 13l1.8 3.8 4.2.6-3 3 .7 4.2-3.7-2-3.7 2 .7-4.2-3-3 4.2-.6L36 13Z" fill={m.deep} opacity="0.85" />
      <path d="M34 34h4v14h-4z" fill={m.fill} stroke={m.deep} strokeWidth="1.3" />
      <path d="M22 54c4-3.4 9-5 14-5s10 1.6 14 5l2 6H20l2-6Z" fill={m.fill} stroke={m.deep} strokeWidth="1.5" />
      <path d="M18 62h36" stroke={m.deep} strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
    </>
  ),
  // Gold star crown — Luminary
  "star-crown": (m) => (
    <>
      <path d="M13 28l11 8 12-16 12 16 11-8-4.5 26h-37L13 28Z" fill={m.fill} stroke={m.deep} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M36 27l2 4.2 4.6.7-3.3 3.2.8 4.6-4.1-2.2-4.1 2.2.8-4.6-3.3-3.2 4.6-.7 2-4.2Z" fill={m.deep} opacity="0.85" />
      <rect x="17.5" y="54" width="37" height="5.5" rx="2.5" fill={m.fill} stroke={m.deep} strokeWidth="1.5" />
      <circle cx="24" cy="47" r="2" fill={m.deep} opacity="0.7" />
      <circle cx="48" cy="47" r="2" fill={m.deep} opacity="0.7" />
    </>
  ),
  // Silver prism gem — Full Spectrum
  prism: (m) => (
    <>
      <path d="M20 22h32l6 10-22 30L14 32l6-10Z" fill={m.fill} stroke={m.deep} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M14 32h44M20 22l10 10 6-10 6 10 10-10M30 32l6 30 6-30" fill="none" stroke={m.deep} strokeWidth="1.3" opacity="0.65" />
      <path d="M25 16l1.2 2.8L29 20l-2.8 1.2L25 24l-1.2-2.8L21 20l2.8-1.2L25 16ZM50 8l.9 2.1L53 11l-2.1.9L50 14l-.9-2.1L47 11l2.1-.9L50 8Z" fill={m.fill} stroke={m.deep} strokeWidth="0.8" />
      <path d="M28 40l5 8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.65" />
    </>
  ),
  // Gold brick tower — Line Architect
  tower: (m) => (
    <>
      <path d="M44 8l10 4-10 4V8Z" fill={m.fill} stroke={m.deep} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M44 6v22" stroke={m.deep} strokeWidth="2.2" strokeLinecap="round" />
      <g fill={m.fill} stroke={m.deep} strokeWidth="1.4">
        <rect x="18" y="26" width="17" height="9" rx="1.5" /><rect x="37" y="26" width="17" height="9" rx="1.5" />
        <rect x="27.5" y="37" width="17" height="9" rx="1.5" /><rect x="10" y="37" width="15.5" height="9" rx="1.5" /><rect x="46.5" y="37" width="15.5" height="9" rx="1.5" />
        <rect x="18" y="48" width="17" height="9" rx="1.5" /><rect x="37" y="48" width="17" height="9" rx="1.5" />
      </g>
      <rect x="14" y="59" width="44" height="4.5" rx="2" fill={m.deep} opacity="0.9" />
    </>
  ),
  // Silver stacked tiles — Merge Master
  "tiles-gem": (m) => (
    <>
      <rect x="12" y="26" width="30" height="30" rx="8" fill={m.fill} stroke={m.deep} strokeWidth="1.8" transform="rotate(-8 27 41)" />
      <rect x="30" y="14" width="30" height="30" rx="8" fill={m.fill} stroke={m.deep} strokeWidth="1.8" transform="rotate(7 45 29)" />
      <circle cx="39" cy="23" r="2.2" fill={m.deep} opacity="0.8" />
      <circle cx="48" cy="32" r="2.2" fill={m.deep} opacity="0.8" />
      <circle cx="30" cy="32" r="2.2" fill={m.deep} opacity="0.55" />
      <path d="M20 48l4 4" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
    </>
  ),
  // Gold diamond stack — Grand Merger
  "tiles-diamond": (m) => (
    <>
      <rect x="24" y="4" width="24" height="24" rx="6" fill={m.fill} stroke={m.deep} strokeWidth="1.7" transform="rotate(45 36 16)" />
      <rect x="10" y="30" width="24" height="24" rx="6" fill={m.fill} stroke={m.deep} strokeWidth="1.7" transform="rotate(45 22 42)" />
      <rect x="38" y="30" width="24" height="24" rx="6" fill={m.fill} stroke={m.deep} strokeWidth="1.7" transform="rotate(45 50 42)" />
      <path d="M36 10l1.4 3 3 .4-2.2 2.1.6 3-2.8-1.5-2.8 1.5.6-3-2.2-2.1 3-.4 1.4-3Z" fill={m.deep} opacity="0.85" />
      <circle cx="22" cy="42" r="2.2" fill={m.deep} opacity="0.75" />
      <circle cx="50" cy="42" r="2.2" fill={m.deep} opacity="0.75" />
    </>
  ),
  // Gold eye gem — Photographic
  eye: (m) => (
    <>
      <path d="M6 36c7-12 18-18 30-18s23 6 30 18c-7 12-18 18-30 18S13 48 6 36Z" fill={m.fill} stroke={m.deep} strokeWidth="1.9" />
      <circle cx="36" cy="36" r="11.5" fill={m.fill} stroke={m.deep} strokeWidth="1.8" />
      <circle cx="36" cy="36" r="5.5" fill={m.deep} opacity="0.9" />
      <circle cx="39" cy="32.5" r="2.1" fill="#fff" opacity="0.9" />
      <path d="M16 17l3 4M36 12v5M56 17l-3 4" stroke={m.fill} strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
  // Gold target with arrow — Locked In
  target: (m) => (
    <>
      <circle cx="34" cy="38" r="24" fill={m.fill} stroke={m.deep} strokeWidth="1.8" />
      <circle cx="34" cy="38" r="17" fill="#fff" opacity="0.35" />
      <circle cx="34" cy="38" r="17" fill="none" stroke={m.deep} strokeWidth="1.5" opacity="0.7" />
      <circle cx="34" cy="38" r="10" fill={m.fill} stroke={m.deep} strokeWidth="1.5" />
      <circle cx="34" cy="38" r="4" fill={m.deep} />
      <path d="M34 38L56 14" stroke={m.deep} strokeWidth="3" strokeLinecap="round" />
      <path d="M56 14l-9 1 4-8 5 7ZM56 14l1-9-8 4 7 5Z" fill={m.fill} stroke={m.deep} strokeWidth="1.2" strokeLinejoin="round" />
    </>
  ),
  // Gold bolt trophy — Quick Reflex
  bolt: (m) => (
    <>
      <path d="M40 4L18 42h11l-3 20L50 26H38l2-22Z" fill={m.fill} stroke={m.deep} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M14 62h44" stroke={m.deep} strokeWidth="3" strokeLinecap="round" opacity="0.85" />
      <path d="M36 14L26 34h8l-2 12" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
    </>
  ),
  // Silver calendar moon — Month of Mornings
  "moon-calendar": (m) => (
    <>
      <rect x="12" y="14" width="48" height="44" rx="7" fill={m.fill} stroke={m.deep} strokeWidth="1.8" />
      <path d="M12 21a7 7 0 0 1 7-7h34a7 7 0 0 1 7 7v5H12v-5Z" fill={m.deep} opacity="0.75" />
      <rect x="21" y="8" width="5" height="11" rx="2.5" fill={m.fill} stroke={m.deep} strokeWidth="1.4" />
      <rect x="46" y="8" width="5" height="11" rx="2.5" fill={m.fill} stroke={m.deep} strokeWidth="1.4" />
      <path d="M44 33a9 9 0 1 0 5 16 11 11 0 0 1-5-16Z" fill={m.deep} opacity="0.85" />
      <circle cx="21" cy="36" r="1.9" fill={m.deep} opacity="0.65" />
      <circle cx="29" cy="36" r="1.9" fill={m.deep} opacity="0.65" />
      <circle cx="21" cy="45" r="1.9" fill={m.deep} opacity="0.65" />
      <circle cx="29" cy="45" r="1.9" fill={m.deep} opacity="0.65" />
      <circle cx="21" cy="52" r="1.9" fill={m.deep} opacity="0.45" />
    </>
  ),
  // Platinum orbit rings — Balanced Mind
  orbit: (m) => (
    <>
      <circle cx="36" cy="36" r="9" fill={m.fill} stroke={m.deep} strokeWidth="1.8" />
      <circle cx="33" cy="33" r="2.6" fill="#fff" opacity="0.8" />
      <ellipse cx="36" cy="36" rx="27" ry="10.5" fill="none" stroke={m.fill} strokeWidth="2.2" transform="rotate(-24 36 36)" />
      <ellipse cx="36" cy="36" rx="27" ry="10.5" fill="none" stroke={m.fill} strokeWidth="2.2" transform="rotate(38 36 36)" opacity="0.85" />
      <circle cx="59" cy="24" r="3.4" fill={m.fill} stroke={m.deep} strokeWidth="1.2" />
      <circle cx="14" cy="45" r="3" fill={m.fill} stroke={m.deep} strokeWidth="1.2" />
      <circle cx="47" cy="55" r="2.6" fill={m.fill} stroke={m.deep} strokeWidth="1.2" />
    </>
  ),
};

export default function TrophyArt({ art, metal = "gold", earned = true, size = 72, className = "" }) {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const palette = earned ? (METALS[metal] || METALS.gold) : GHOST;
  const gradId = `tm-${rawId}`;
  const render = ART[art] || ART.prism;
  const m = { ...palette, fill: `url(#${gradId})` };
  return (
    <svg
      viewBox="0 0 72 72"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-hidden="true"
      style={earned ? { filter: `drop-shadow(0 6px 14px ${palette.glow})` } : { opacity: 0.62 }}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor={palette.hi} />
          <stop offset="52%" stopColor={palette.mid} />
          <stop offset="100%" stopColor={palette.low} />
        </linearGradient>
      </defs>
      {render(m)}
    </svg>
  );
}
