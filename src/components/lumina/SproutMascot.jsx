import { useId, useState } from "react";
import { livingMascotState } from "@/lib/livingMascot";

// The sprout, refined (owner, Dec 22 2026): sleeker and taller,
// her leaf swept back like a tuft, calm half-lidded eyes, a small
// confident smile, no pink cheeks — a wise little garden guardian who
// reads grown-up, not kiddish. Deeper green, premium matte finish.
//
// She is a LIVING mascot: daypart state (coffee in the morning,
// lantern at dusk, pajamas + nightcap at night) and a daily
// wardrobe look are layered over the base rig from the device
// clock alone — see lib/livingMascot.js. Layers are drawn here,
// in the app's own art pipeline, over the one rig.

const BODY_PATH = "M60 14 C 82 14 95 44 95 78 C 95 108 80 126 60 126 C 40 126 25 108 25 78 C 25 44 38 14 60 14 Z";

function Sparkle({ x, y, s = 1, opacity = 0.9 }) {
  return (
    <path
      d={`M${x} ${y - 6 * s} L${x + 1.6 * s} ${y - 1.6 * s} L${x + 6 * s} ${y} L${x + 1.6 * s} ${y + 1.6 * s} L${x} ${y + 6 * s} L${x - 1.6 * s} ${y + 1.6 * s} L${x - 6 * s} ${y} L${x - 1.6 * s} ${y - 1.6 * s} Z`}
      fill="#ffd34d"
      opacity={opacity}
    />
  );
}

function LeafTuft({ uid }) {
  return (
    <g>
      <path d="M60 16 C 42 -4 14 -6 2 8 C 12 24 42 28 60 16 Z" fill={`url(#${uid}-leaf)`} />
      <path d="M57 14 C 40 5 24 3 11 6" stroke="#2c6b1a" strokeWidth="1.6" fill="none" opacity=".55" strokeLinecap="round" />
      <path d="M62 15 C 70 -1 88 -4 99 2 C 94 15 74 21 62 15 Z" fill={`url(#${uid}-leaf)`} />
      <path d="M65 13 C 74 4 86 1 95 3" stroke="#2c6b1a" strokeWidth="1.4" fill="none" opacity=".5" strokeLinecap="round" />
    </g>
  );
}

function Nightcap({ uid }) {
  return (
    <g>
      <path d="M84 26 C 94 6 110 2 117 10 C 122 16 118 25 109 25 C 99 25 90 29 84 34 Z" fill={`url(#${uid}-cap)`} />
      <circle cx="115" cy="14" r="6" fill="#fdf6e3" />
      <path d="M28 32 Q60 15 92 32 L92 43 Q60 27 28 43 Z" fill={`url(#${uid}-cap)`} />
      <path d="M28 37 Q60 21 92 37" stroke="#fdf6e3" strokeWidth="2.4" fill="none" opacity=".8" />
      <path d="M60 24 l1.8 3.6 3.9.5 -2.8 2.7 .6 3.9 -3.5-1.9 -3.5 1.9 .6-3.9 -2.8-2.7 3.9-.5 Z" fill="#ffd34d" />
    </g>
  );
}

function WardrobeLayer({ look }) {
  switch (look) {
    case "specs":
      return (
        <g stroke="#20301c" strokeWidth="3" fill="rgba(255,255,255,.07)">
          <circle cx="44" cy="73" r="11.5" />
          <circle cx="76" cy="73" r="11.5" />
          <path d="M55.5 70 Q60 65.5 64.5 70" fill="none" />
          <path d="M32.5 71 L26 68 M87.5 71 L94 68" fill="none" />
        </g>
      );
    case "flowers":
      return (
        <g>
          {[[33, 21], [47, 11], [62, 9]].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx={x + 3.4 * Math.cos((a * Math.PI) / 180)} cy={y + 3.4 * Math.sin((a * Math.PI) / 180)} r="2.9" fill="#b79cff" />
              ))}
              <circle cx={x} cy={y} r="1.9" fill="#fdf6e3" />
            </g>
          ))}
        </g>
      );
    case "hoop":
      return <circle cx="97.5" cy="78" r="6.5" fill="none" stroke="#f5b921" strokeWidth="3" />;
    case "beret":
      return (
        <g>
          <path d="M36 15 C 46 -3 78 -5 94 7 C 82 13 50 16 36 15 Z" fill="#8a5a2b" />
          <path d="M36 15 C 50 16 82 13 94 7 C 90 15 44 20 36 15 Z" fill="#6f4520" />
          <rect x="62" y="-3" width="4.5" height="8" rx="2" fill="#6f4520" transform="rotate(8 64 0)" />
        </g>
      );
    case "pearl":
      return (
        <g>
          <circle cx="86" cy="17" r="4.6" fill="#fdfaf2" stroke="#e8ddc8" strokeWidth="1" />
          <circle cx="84.6" cy="15.6" r="1.5" fill="#ffffff" />
          <Sparkle x={95} y={8} s={0.8} />
        </g>
      );
    case "scarf":
      return null; // drawn with the outfit layer (neck placement)
    default:
      return null;
  }
}

function Eyes({ uid, sleepy }) {
  if (sleepy) {
    return (
      <g stroke="#1e4620" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M35 74 Q44 80 53 74" />
        <path d="M67 74 Q76 80 85 74" />
        <path d="M37 79 l-2.4 2.4 M83 79 l2.4 2.4" strokeWidth="2" />
      </g>
    );
  }
  return (
    <g>
      {[44, 76].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy={74.5} rx="8.2" ry="7.2" fill="#f4fbf2" />
          <circle cx={cx} cy={75.5} r="5.5" fill={`url(#${uid}-iris)`} />
          <circle cx={cx} cy={75.8} r="2.6" fill="#0a1626" />
          <circle cx={cx - 2} cy={72.8} r="1.6" fill="#fff" />
          <path d={`M${cx - 8.6} 71 Q${cx} 63.8 ${cx + 8.6} 71 Q${cx} 67.6 ${cx - 8.6} 71 Z`} fill="#357d1d" />
          <path d={`M${cx - 8.6} 71 Q${cx} 63.8 ${cx + 8.6} 71`} stroke="#256b16" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d={cx === 44 ? `M35.4 70.4 L31.8 67.4` : `M84.6 70.4 L88.2 67.4`} stroke="#256b16" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ))}
      <path d="M35 58.5 Q44 54.8 53 57.8" stroke="#2c6b1a" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
      <path d="M67 57.8 Q76 54.8 85 58.5" stroke="#2c6b1a" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
    </g>
  );
}

export default function SproutMascot({ size = 120, daypart: daypartProp, look: lookProp, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const [auto] = useState(() => livingMascotState());
  const daypart = daypartProp || auto.daypart;
  const look = lookProp || auto.look.id;
  const night = daypart === "night";
  const evening = daypart === "evening";
  const morning = daypart === "morning";
  const waving = !night && !evening;
  const armStroke = night ? "#5a6db3" : "#3c8a20";

  return (
    <div className={`sprout-mascot ${className}`} style={{ width: size, height: size * (140 / 120) }} role="img" aria-label="The Lumina sprout, your garden host">
      <svg viewBox="0 0 120 140" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-body`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#63bd33" />
            <stop offset="100%" stopColor="#357d1d" />
          </linearGradient>
          <linearGradient id={`${uid}-pjs`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8496d8" />
            <stop offset="100%" stopColor="#5a6db3" />
          </linearGradient>
          <linearGradient id={`${uid}-leaf`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#77d645" />
            <stop offset="100%" stopColor="#3f8f22" />
          </linearGradient>
          <linearGradient id={`${uid}-cap`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8496d8" />
            <stop offset="100%" stopColor="#6678c2" />
          </linearGradient>
          <radialGradient id={`${uid}-iris`} cx="38%" cy="34%">
            <stop offset="0%" stopColor="#3d8ab5" />
            <stop offset="100%" stopColor="#10395c" />
          </radialGradient>
          <radialGradient id={`${uid}-glow`} cx="50%" cy="50%">
            <stop offset="0%" stopColor="#ffca6a" stopOpacity=".85" />
            <stop offset="100%" stopColor="#ffca6a" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${uid}-bodyclip`}>
            <path d={BODY_PATH} />
          </clipPath>
        </defs>

        <ellipse cx="60" cy="131" rx="30" ry="4.5" fill="rgba(0,0,0,.3)" />

        {/* feet */}
        <ellipse cx="38" cy="127" rx="10" ry="5" fill={night ? "#e9e2f2" : "#2c6e17"} />
        <ellipse cx="82" cy="127" rx="10" ry="5" fill={night ? "#e9e2f2" : "#2c6e17"} />

        {/* waving arm (behind body) */}
        {waving && (
          <g>
            <path d="M29 76 C 16 68 11 55 13 42" stroke={armStroke} strokeWidth="10" fill="none" strokeLinecap="round" />
            <circle cx="14" cy="37" r="7.6" fill={night ? "#8496d8" : "#4da327"} />
            <circle cx="8.6" cy="30.4" r="3.4" fill={night ? "#8496d8" : "#4da327"} />
            <circle cx="16.4" cy="28.6" r="3.4" fill={night ? "#8496d8" : "#4da327"} />
          </g>
        )}
        {!waving && <path d="M29 76 C 20 84 19 96 25 105" stroke={armStroke} strokeWidth="10" fill="none" strokeLinecap="round" />}

        {/* body */}
        <path d={BODY_PATH} fill={night ? `url(#${uid}-pjs)` : `url(#${uid}-body)`} />
        <g clipPath={`url(#${uid}-bodyclip)`}>
          <ellipse cx="42" cy="42" rx="17" ry="24" fill="rgba(255,255,255,.16)" />
          {night && (
            <g fill="#fdf6e3">
              {[[38, 62], [70, 54], [86, 84], [46, 96], [64, 110], [30, 88], [80, 116], [56, 78]].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.2 : 1.5} opacity=".65" />
              ))}
              <path d="M88 62 a6 6 0 1 0 4 10.6 A7.5 7.5 0 0 1 88 62Z" opacity=".85" />
            </g>
          )}
          {evening && (
            <g>
              {/* A wrap shawl hugging her shoulders and sides —
                  her green body stays the star; rust is an accent. */}
              <path d="M26 58 C 26 88 31 108 44 121 L52 121 C 38 104 32 84 32 56 Z" fill="#a3542f" />
              <path d="M94 58 C 94 88 89 108 76 121 L68 121 C 82 104 88 84 88 56 Z" fill="#a3542f" />
              <path d="M36 42 C 48 52 72 52 84 42 L84 53 C 70 62 50 62 36 53 Z" fill="#a3542f" />
              <path d="M36 53 C 50 62 70 62 84 53" fill="none" stroke="#f3e2c2" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          )}
          {look === "scarf" && !night && (
            <g>
              <path d="M31 50 Q60 65 89 50 L89 65 Q60 80 31 65 Z" fill="#12838f" />
              <path d="M31 57 Q60 72 89 57" stroke="#0b5a63" strokeWidth="2" fill="none" opacity=".6" />
              <rect x="72" y="62" width="13" height="27" rx="5" fill="#12838f" transform="rotate(7 78 75)" />
              <path d="M74 84 l2.4 4 M80 85 l2.4 4 M86 84 l2.4 4" stroke="#0b5a63" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          )}
        </g>

        {/* right arm + props */}
        {morning ? (
          <g>
            <path d="M91 76 C 101 83 100 91 93 96" stroke={armStroke} strokeWidth="10" fill="none" strokeLinecap="round" />
            <g className="mascot-steam" stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".6">
              <path d="M81 84 C 79 78 83 75 81 69" />
              <path d="M89 84 C 87 78 91 75 89 69" />
            </g>
            <rect x="74" y="91" width="22" height="17" rx="4.5" fill="#fdf8ee" />
            <path d="M96 95.5 C 102 95 102 103 96 103.5" stroke="#fdf8ee" strokeWidth="3.4" fill="none" />
            <ellipse cx="85" cy="92" rx="9" ry="2.6" fill="#6f4520" />
          </g>
        ) : evening ? (
          <g>
            <path d="M91 76 C 100 84 100 94 95 101" stroke={armStroke} strokeWidth="10" fill="none" strokeLinecap="round" />
            <circle cx="99" cy="108" r="17" fill={`url(#${uid}-glow)`} />
            <path d="M93 92 C 93 87 105 87 105 92" stroke="#2b2118" strokeWidth="2.6" fill="none" />
            <rect x="91" y="92" width="16" height="5" rx="2" fill="#2b2118" />
            <rect x="92.5" y="97" width="13" height="17" rx="3" fill="#ffca6a" />
            <rect x="92.5" y="97" width="13" height="17" rx="3" fill="none" stroke="#2b2118" strokeWidth="2.4" />
            <rect x="91" y="114" width="16" height="4" rx="2" fill="#2b2118" />
          </g>
        ) : (
          <path d="M91 76 C 100 85 100 97 94 105" stroke={armStroke} strokeWidth="10" fill="none" strokeLinecap="round" />
        )}

        {/* head dressing */}
        {night ? <Nightcap uid={uid} /> : <LeafTuft uid={uid} />}
        {!night && <WardrobeLayer look={look} />}
        {!night && <Sparkle x={108} y={40} s={0.9} opacity={0.75} />}

        {/* face */}
        <Eyes uid={uid} sleepy={night} />
        {night ? (
          <path d="M55 95 Q60 98.4 65 95" stroke="#31477e" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M53 94 Q60 99.5 67 94" stroke="#256b16" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
}
