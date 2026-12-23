// SpotScene.jsx — the Sharp Eyes scene renderer. One placement list
// in, one rich layered SVG scene out; the page renders it twice
// (original + variant) from the engine's two lists. Worlds with a
// painted set (spotPainted.js — Her Garden is the proof) render a
// painted backdrop + painted sprites; the rest use the hand-built
// vector art below in Lumina's warm storybook style. Either way
// objects occupy a 48×48 box centered on (0,0), ground contact near
// y=+20, and the placement's palette drives recolor differences
// (vector: the [main, secondary, accent] triple; painted: the
// object's per-object recolor filter from spotPainted.js).

import { themeById } from "@/lib/spotScenes";
import { paintedSetFor, paintedSpriteFor, paintedRecolorFor } from "@/lib/spotPainted";

// One recolor filter per (object, palette) spec in a painted set:
// a hue rotation, an optional saturation shift chained after it,
// or a channel tint for metals and glass where hue alone is
// nearly invisible. Specs live in spotPainted.js.
function RecolorFilters({ set, uid }) {
  return (
    <defs>
      {Object.entries(set.recolor).flatMap(([objectId, specs]) => specs.map((spec, i) => {
        if (!spec) return null;
        return (
          <filter key={`${objectId}-${i}`} id={`${uid}-rc-${objectId}-${i}`} x="-5%" y="-5%" width="110%" height="110%">
            {spec.tint ? (
              <feColorMatrix type="matrix" values={`${spec.tint[0]} 0 0 0 0 0 ${spec.tint[1]} 0 0 0 0 0 ${spec.tint[2]} 0 0 0 0 0 1 0`} />
            ) : (
              <>
                {spec.hue ? <feColorMatrix type="hueRotate" values={String(spec.hue)} /> : null}
                {spec.sat ? <feColorMatrix type="saturate" values={String(spec.sat)} /> : null}
              </>
            )}
          </filter>
        );
      }))}
    </defs>
  );
}

// ------------------------------------------------------------ the mascot
// Her — the sprout — sleeker adult-friendly cut: calm knowing eyes,
// swept leaf tuft, no blush. Accessory changes per world.
function Her({ a, b, c, accessory }) {
  return (
    <g>
      <ellipse cx="0" cy="19" rx="13" ry="3" fill="rgba(0,0,0,.25)" />
      <path d="M-11 18 C-13 4 -9 -8 0 -9 C9 -8 13 4 11 18 C7 21 -7 21 -11 18 Z" fill={a} />
      <path d="M-11 18 C-12 8 -10 0 -6 -5 C-8 4 -8 12 -6 18 C-8 19 -10 19 -11 18 Z" fill={b} opacity=".45" />
      <ellipse cx="0" cy="10" rx="6.5" ry="5" fill={c} opacity=".35" />
      <path d="M-1 -9 C-6 -16 -13 -17 -16 -15 C-12 -11 -7 -9 -1 -9 Z" fill={b} />
      <path d="M1 -9 C3 -17 9 -20 13 -19 C11 -13 7 -10 1 -9 Z" fill={a} stroke={b} strokeWidth="1" />
      <ellipse cx="-4.5" cy="1" rx="1.6" ry="2.4" fill="#1c2a1e" />
      <ellipse cx="4.5" cy="1" rx="1.6" ry="2.4" fill="#1c2a1e" />
      <path d="M-2.5 6 Q0 7.6 2.5 6" stroke="#1c2a1e" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      {accessory === "flower" && <g><circle cx="-13" cy="-14" r="2.4" fill={c} /><circle cx="-13" cy="-14" r="1" fill="#f59e0b" /></g>}
      {accessory === "coffee" && <g transform="translate(13 8)"><rect x="-4" y="-4" width="8" height="9" rx="1.5" fill="#f8fafc" /><path d="M4 -2 q4 2 0 5" stroke="#f8fafc" strokeWidth="1.6" fill="none" /><rect x="-4" y="-4" width="8" height="2.6" fill={c} /></g>}
      {accessory === "hat" && <g><ellipse cx="0" cy="-8" rx="13" ry="3.4" fill="#f2c14e" /><path d="M-8 -8 a8 6 0 0 1 16 0 Z" fill="#eab308" /><rect x="-8" y="-9.4" width="16" height="2.4" fill={c} /></g>}
      {accessory === "headband" && <path d="M-10.5 -3.5 Q0 -8 10.5 -3.5 L10.5 -6 Q0 -11 -10.5 -6 Z" fill={c} />}
      {accessory === "glasses" && <g stroke="#1f2937" strokeWidth="1.3" fill="rgba(255,255,255,.14)"><circle cx="-4.5" cy="1" r="3.4" /><circle cx="4.5" cy="1" r="3.4" /><path d="M-1.1 1 h2.2" fill="none" /></g>}
      {accessory === "hardhat" && <g><path d="M-10 -5 a10 8 0 0 1 20 0 Z" fill="#facc15" /><rect x="-12.5" y="-5.6" width="25" height="2.8" rx="1.4" fill="#eab308" /></g>}
    </g>
  );
}

// ------------------------------------------------------- garden objects
const GARDEN_ART = {
  "g-lantern": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="19" rx="10" ry="2.6" fill="rgba(0,0,0,.25)" />
    <rect x="-3" y="-19" width="6" height="4" rx="2" fill={b} />
    <rect x="-9" y="-15" width="18" height="29" rx="5" fill={a} />
    <rect x="-9" y="-15" width="18" height="29" rx="5" fill="none" stroke={b} strokeWidth="2" />
    <ellipse cx="0" cy="0" rx="4.6" ry="7" fill={c} />
    <ellipse cx="0" cy="2" rx="2.2" ry="3.6" fill="#fff7d6" />
    <rect x="-11" y="13" width="22" height="4" rx="2" fill={b} />
  </g>),
  "g-jar": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="19" rx="10" ry="2.6" fill="rgba(0,0,0,.25)" />
    <rect x="-10" y="-16" width="20" height="6" rx="2.5" fill={b} />
    <path d="M-8 -10 h16 v16 a8 8 0 0 1 -8 8 h0 a8 8 0 0 1 -8 -8 Z" fill={a} opacity=".55" />
    <path d="M-8 -10 h16 v16 a8 8 0 0 1 -8 8 h0 a8 8 0 0 1 -8 -8 Z" fill="none" stroke="#e0f2fe" strokeWidth="1.4" opacity=".8" />
    <circle cx="-3.5" cy="0" r="1.9" fill={c} /><circle cx="3.8" cy="5" r="1.5" fill={c} /><circle cx="1" cy="-4.5" r="1.3" fill={c} />
  </g>),
  "g-rosepot": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="19" rx="11" ry="2.6" fill="rgba(0,0,0,.25)" />
    <circle cx="-6" cy="-6" r="6.5" fill="#2f7d32" /><circle cx="6" cy="-7" r="7" fill="#388e3c" /><circle cx="0" cy="-11" r="6" fill="#2f7d32" />
    <circle cx="-5" cy="-8" r="2.7" fill={a} /><circle cx="5.5" cy="-10" r="3" fill={a} /><circle cx="0" cy="-4.5" r="2.4" fill={c} />
    <path d="M-11 2 h22 l-3 15 a3 3 0 0 1 -3 2.4 H-5 A3 3 0 0 1 -8 17 Z" fill={b} />
    <rect x="-12" y="-1" width="24" height="4.4" rx="2" fill={b} stroke="rgba(0,0,0,.18)" strokeWidth="1" />
  </g>),
  "g-wateringcan": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="19" rx="13" ry="2.6" fill="rgba(0,0,0,.25)" />
    <path d="M-13 14 a13 10 0 0 1 26 0 Z" fill={a} />
    <path d="M-13 14 a13 10 0 0 1 26 0" fill="none" stroke={b} strokeWidth="1.6" />
    <rect x="-3.4" y="-8" width="6.8" height="7" rx="2" fill={b} />
    <path d="M11 4 L19 -3 l2.6 3.4 L13 9 Z" fill={a} stroke={b} strokeWidth="1.2" />
    <path d="M-12 2 q-6 3 -4 9" stroke={b} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    <circle cx="0" cy="7" r="2.6" fill={c} />
  </g>),
  "g-butterfly": ({ a, b, c }) => (<g>
    <ellipse cx="-7" cy="-5" rx="7.5" ry="5.4" fill={a} transform="rotate(-24 -7 -5)" />
    <ellipse cx="7" cy="-5" rx="7.5" ry="5.4" fill={a} transform="rotate(24 7 -5)" />
    <ellipse cx="-6" cy="4.6" rx="5.6" ry="4" fill={b} transform="rotate(20 -6 4.6)" />
    <ellipse cx="6" cy="4.6" rx="5.6" ry="4" fill={b} transform="rotate(-20 6 4.6)" />
    <circle cx="-7.5" cy="-5.5" r="1.7" fill={c} /><circle cx="7.5" cy="-5.5" r="1.7" fill={c} />
    <rect x="-1.5" y="-8" width="3" height="17" rx="1.5" fill="#263238" />
    <path d="M-1 -8 q-4 -5 -7 -5 M1 -8 q4 -5 7 -5" stroke="#263238" strokeWidth="1.2" fill="none" strokeLinecap="round" />
  </g>),
  "g-owl": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="19" rx="10" ry="2.4" fill="rgba(0,0,0,.25)" />
    <path d="M-11 16 C-13 2 -9 -12 0 -13 C9 -12 13 2 11 16 C6 19 -6 19 -11 16 Z" fill={a} />
    <ellipse cx="0" cy="7" rx="6.4" ry="7.4" fill={c} opacity=".55" />
    <circle cx="-4.6" cy="-4" r="3.6" fill="#fff" /><circle cx="4.6" cy="-4" r="3.6" fill="#fff" />
    <circle cx="-4.6" cy="-4" r="1.8" fill="#1c2a1e" /><circle cx="4.6" cy="-4" r="1.8" fill="#1c2a1e" />
    <path d="M-1.6 -0.4 L0 1.6 L1.6 -0.4 Z" fill="#f59e0b" />
    <path d="M-9 -11 l-2.6 -3.4 M9 -11 l2.6 -3.4" stroke={b} strokeWidth="2.2" strokeLinecap="round" />
    <path d="M-13 17 h26" stroke={b} strokeWidth="2.6" strokeLinecap="round" />
  </g>),
  "g-teacup": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17" rx="13" ry="3" fill={c} />
    <ellipse cx="0" cy="16" rx="13" ry="3" fill="rgba(0,0,0,.12)" />
    <path d="M-10 -2 h20 a10 11 0 0 1 -20 0 Z" fill={a} />
    <path d="M10 1 q7 -1 5.4 4.6 q-1.4 5 -7 3.6" fill="none" stroke={a} strokeWidth="2.6" />
    <ellipse cx="0" cy="-2" rx="10" ry="2.6" fill="#7c4a2d" />
    <path d="M-4 -12 q2 -3 0 -6 M3 -12 q2 -3 0 -6" stroke={c} strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".85" />
  </g>),
  "g-book": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18" rx="12" ry="2.6" fill="rgba(0,0,0,.25)" />
    <g transform="rotate(-8)">
      <rect x="-11" y="-13" width="22" height="29" rx="2.4" fill={a} />
      <rect x="-11" y="-13" width="4.6" height="29" fill={b} opacity=".55" />
      <rect x="-4" y="-8" width="11" height="2.2" fill={c} /><rect x="-4" y="-3.4" width="11" height="2.2" fill={c} opacity=".75" /><rect x="-4" y="1.2" width="8" height="2.2" fill={c} opacity=".5" />
      <circle cx="2" cy="9" r="3" fill={b} />
    </g>
  </g>),
  "g-candle": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18" rx="11" ry="2.6" fill="rgba(0,0,0,.22)" />
    <rect x="-8" y="-6" width="16" height="22" rx="3" fill={a} />
    <rect x="-8" y="-6" width="16" height="22" rx="3" fill="none" stroke="rgba(0,0,0,.14)" strokeWidth="1.2" />
    <path d="M-8 -2 q4 3 8 0 q4 -3 8 0 v3 q-4 -3 -8 0 q-4 3 -8 0 Z" fill={a} stroke="rgba(0,0,0,.1)" strokeWidth=".8" />
    <ellipse cx="0" cy="-11" rx="3.4" ry="5" fill={b} />
    <ellipse cx="0" cy="-9.6" rx="1.6" ry="2.6" fill={c} />
    <rect x="-12" y="15.6" width="24" height="3" rx="1.5" fill={b} opacity=".8" />
  </g>),
  "g-snail": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18" rx="13" ry="2.4" fill="rgba(0,0,0,.22)" />
    <path d="M-14 16 q2 -7 10 -7 h12 q7 0 8 4 q.6 3 -3 3.4 l-24 1.4 Z" fill={a} />
    <circle cx="-4" cy="2" r="10.5" fill={b} />
    <circle cx="-4" cy="2" r="6.8" fill={c} opacity=".65" />
    <circle cx="-4" cy="2" r="3.4" fill={b} />
    <path d="M12 9 q4 -8 8 -10 M15 10 q6 -6 10 -6" stroke={a} strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <circle cx="21" cy="-2" r="1.7" fill={a} /><circle cx="25.5" cy="3.6" r="1.7" fill={a} />
  </g>),
  "g-mushroom": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18" rx="12" ry="2.6" fill="rgba(0,0,0,.22)" />
    <path d="M-5 2 h10 l2 14 a3 3 0 0 1 -3 3.4 H-4 A3 3 0 0 1 -7 16 Z" fill={c} />
    <path d="M-16 1 a16 11 0 0 1 32 0 q-16 4.6 -32 0 Z" fill={a} />
    <circle cx="-7" cy="-4.4" r="2.4" fill={c} /><circle cx="4" cy="-6.4" r="2.9" fill={c} /><circle cx="10" cy="-2.4" r="1.8" fill={c} />
    <path d="M12 18 q1 -6 5 -7 q3 3 1.4 7 Z" fill={b} />
  </g>),
  "g-birdhouse": ({ a, b, c }) => (<g>
    <rect x="-2" y="6" width="4" height="12" fill="#8d6e63" />
    <path d="M-12 -4 L0 -15 L12 -4 Z" fill={b} />
    <rect x="-9.4" y="-4" width="18.8" height="17" rx="1.6" fill={a} />
    <circle cx="0" cy="3" r="4" fill="#263238" />
    <rect x="-5" y="8.6" width="10" height="2.2" rx="1.1" fill={b} />
    <circle cx="6.4" cy="-1" r="2" fill={c} />
  </g>),
  "g-cat": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18" rx="12" ry="2.6" fill="rgba(0,0,0,.25)" />
    <path d="M-9 17 C-11 6 -7 -1 0 -1 C7 -1 11 6 9 17 C5 19.4 -5 19.4 -9 17 Z" fill={a} />
    <circle cx="0" cy="-7" r="7.6" fill={a} />
    <path d="M-7 -12 l-1.4 -5 4.8 2.4 Z M7 -12 l1.4 -5 -4.8 2.4 Z" fill={a} stroke={b} strokeWidth="1" />
    <ellipse cx="-2.8" cy="-7.4" rx="1.2" ry="1.7" fill="#1c2a1e" /><ellipse cx="2.8" cy="-7.4" rx="1.2" ry="1.7" fill="#1c2a1e" />
    <path d="M9 14 q9 1 8 -7" stroke={a} strokeWidth="3.4" fill="none" strokeLinecap="round" />
    <path d="M-6 4 h12 M-6 8.6 h12" stroke={b} strokeWidth="1.6" opacity=".55" />
    <circle cx="0" cy="-4.6" r="1" fill={c} />
  </g>),
  "g-teapot": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18" rx="13" ry="2.6" fill="rgba(0,0,0,.22)" />
    <path d="M-12 14 a12 10.4 0 1 1 24 0 Z" fill={a} />
    <path d="M-11 2 L-18 -3 l1.8 -3.4 L-9 -2 Z" fill={a} />
    <path d="M12 1 q7 2 4.4 7.4" fill="none" stroke={b} strokeWidth="2.8" strokeLinecap="round" />
    <rect x="-4" y="-11" width="8" height="3.6" rx="1.8" fill={b} />
    <circle cx="0" cy="-12.6" r="2" fill={b} />
    <circle cx="-3" cy="7" r="2.4" fill={c} /><circle cx="4.4" cy="10" r="1.8" fill={c} />
  </g>),
  "g-starflower": ({ a, b, c }) => (<g>
    <path d="M0 18 q-1 -10 -5 -15 M0 18 q0 -12 3 -17 M0 18 q2 -9 7 -13" stroke="#2f7d32" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <path d="M-9 18 q5 -4 9 0 q-5 3 -9 0 Z M1 18 q5 -4 9 0 q-5 3 -9 0 Z" fill="#388e3c" />
    <g transform="translate(-5 1)"><path d="M0 -7 L1.8 -2 L7 -2 L2.8 1.2 L4.4 6.4 L0 3.4 L-4.4 6.4 L-2.8 1.2 L-7 -2 L-1.8 -2 Z" fill={a} stroke={b} strokeWidth=".8" /></g>
    <g transform="translate(6 -3) scale(.78)"><path d="M0 -7 L1.8 -2 L7 -2 L2.8 1.2 L4.4 6.4 L0 3.4 L-4.4 6.4 L-2.8 1.2 L-7 -2 L-1.8 -2 Z" fill={c} stroke={b} strokeWidth=".8" /></g>
  </g>),
  "g-her": (p) => <Her {...p} accessory="flower" />,
};

// --------------------------------------------------------- city objects
const CITY_ART = {
  "c-coffee": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16" rx="12" ry="2.8" fill="rgba(0,0,0,.2)" />
    <path d="M-9 -8 h18 l-2.2 20 a4 4 0 0 1 -4 3.6 H-2.8 A4 4 0 0 1 -6.8 12 Z" fill={a} />
    <path d="M9 -3 q6.4 1.4 5 6.6 q-1.2 4.8 -6.8 4" fill="none" stroke={a} strokeWidth="2.6" />
    <rect x="-9.6" y="-11" width="19.2" height="3.6" rx="1.8" fill={b} />
    <path d="M-3 -1 q3 -2.4 6 0 q-3 5 -6 0 Z" fill={c} />
    <path d="M-2.6 -13 q1.6 -2.6 0 -5.4 M2.6 -13 q1.6 -2.6 0 -5.4" stroke={a} strokeWidth="1.5" fill="none" strokeLinecap="round" opacity=".7" />
  </g>),
  "c-croissant": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="13" rx="14" ry="3.4" fill={c} />
    <ellipse cx="0" cy="12" rx="14" ry="3.4" fill="rgba(0,0,0,.08)" />
    <path d="M-13 8 q-3 -6 3 -7 q0 -6 6 -5 q4 -4 8 0 q6 -1 6 5 q6 1 3 7 q-13 5 -26 0 Z" fill={a} />
    <path d="M-7 0 q2 4 0 8 M0 -3 q2 5 0 10 M7 0 q-2 4 0 8" stroke={b} strokeWidth="1.7" fill="none" strokeLinecap="round" />
  </g>),
  "c-chair": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18" rx="11" ry="2.4" fill="rgba(0,0,0,.22)" />
    <path d="M-8 -14 v18 M8 -14 v18" stroke={b} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M-8 -14 q8 -5 16 0 M-8 -7 q8 -5 16 0" stroke={a} strokeWidth="3" fill="none" strokeLinecap="round" />
    <rect x="-10" y="3" width="20" height="3.6" rx="1.8" fill={a} />
    <path d="M-8 6.6 L-10 18 M8 6.6 L10 18" stroke={b} strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="0" cy="-11" r="1.8" fill={c} />
  </g>),
  "c-table": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18" rx="12" ry="2.4" fill="rgba(0,0,0,.22)" />
    <ellipse cx="0" cy="-4" rx="15" ry="4.6" fill={a} />
    <ellipse cx="0" cy="-5.2" rx="15" ry="4.6" fill={c} opacity=".5" />
    <rect x="-1.8" y="-1" width="3.6" height="15" fill={b} />
    <path d="M-8 17.4 h16" stroke={b} strokeWidth="2.8" strokeLinecap="round" />
    <circle cx="-6" cy="-8.6" r="2.2" fill={b} /><rect x="-6.8" y="-12.4" width="1.6" height="3.4" fill={b} />
  </g>),
  "c-bicycle": ({ a, b, c }) => (<g>
    <circle cx="-11" cy="9" r="7.6" fill="none" stroke={b} strokeWidth="2.2" />
    <circle cx="12" cy="9" r="7.6" fill="none" stroke={b} strokeWidth="2.2" />
    <path d="M-11 9 L-1 -6 L12 9 L2 9 L-4 9 L6 -6 M-1 -6 h-5 M6 -6 h5" stroke={a} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="-8.6" y="-9.6" width="6.4" height="2.6" rx="1.3" fill={b} />
    <circle cx="-1" cy="9" r="2.2" fill={c} />
  </g>),
  "c-lamp": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18.6" rx="8" ry="2" fill="rgba(0,0,0,.25)" />
    <rect x="-1.6" y="-12" width="3.2" height="29" fill={b} />
    <path d="M-6 -12 h12 l-2.4 -5 H-3.6 Z" fill={b} />
    <circle cx="0" cy="-8.6" r="3.6" fill={a} />
    <circle cx="0" cy="-8.6" r="6.4" fill={a} opacity=".25" />
    <rect x="-5" y="16.4" width="10" height="2.6" rx="1.3" fill={b} />
    <circle cx="0" cy="-19" r="1.7" fill={c} />
  </g>),
  "c-pigeon": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17" rx="9" ry="2.2" fill="rgba(0,0,0,.22)" />
    <path d="M-11 12 q-2 -9 6 -12 q9 -3 13 3 q3 5 -1 9 q-8 4 -18 0 Z" fill={a} />
    <circle cx="9" cy="-3" r="5" fill={a} />
    <path d="M13.4 -2.4 L18 -1 L13.4 0.6 Z" fill="#f59e0b" />
    <circle cx="10.4" cy="-4" r="1.1" fill="#1c2a1e" />
    <path d="M-4 1 a7 6 0 0 1 9 3" stroke={c} strokeWidth="2" fill="none" opacity=".8" />
    <path d="M-2 15.4 v2.6 M4 15.4 v2.6" stroke="#e11d48" strokeWidth="1.4" strokeLinecap="round" />
  </g>),
  "c-bag": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17" rx="11" ry="2.4" fill="rgba(0,0,0,.22)" />
    <path d="M-10 -4 h20 l-2 19 a3 3 0 0 1 -3 2.6 H-5 A3 3 0 0 1 -8 15 Z" fill={a} />
    <path d="M-5 -4 a5 6 0 0 1 10 0" fill="none" stroke={b} strokeWidth="2.2" />
    <rect x="-10" y="-4" width="20" height="3.4" fill={b} opacity=".45" />
    <path d="M0 3 l1.8 3.6 L5.8 7.4 L2.9 10.2 L3.6 14.2 L0 12.2 L-3.6 14.2 L-2.9 10.2 L-5.8 7.4 L-1.8 6.6 Z" fill={c} />
  </g>),
  "c-balloon": ({ a, b, c }) => (<g>
    <path d="M0 4 q-3 6 0 10 q3 4 0 8" stroke={b} strokeWidth="1.3" fill="none" />
    <path d="M0 -19 a11 12.4 0 1 1 0 24.8 a11 12.4 0 1 1 0 -24.8" fill={a} transform="translate(0 -2)" />
    <ellipse cx="-4" cy="-9" rx="3" ry="4.6" fill={c} opacity=".65" />
    <path d="M-2.4 8.6 h4.8 L0 12 Z" fill={b} />
  </g>),
  "c-news": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17" rx="12" ry="2.4" fill="rgba(0,0,0,.2)" />
    <g transform="rotate(-6)">
      <rect x="-12" y="-11" width="24" height="27" rx="1.6" fill={a} />
      <rect x="-9" y="-8" width="11" height="3" fill={b} />
      <rect x="-9" y="-3" width="18" height="1.8" fill={c} /><rect x="-9" y="0" width="18" height="1.8" fill={c} />
      <rect x="-9" y="3" width="8" height="7" fill={c} /><rect x="1" y="3" width="8" height="1.8" fill={c} /><rect x="1" y="6" width="8" height="1.8" fill={c} /><rect x="1" y="9" width="8" height="1.8" fill={c} />
      <rect x="-9" y="12" width="18" height="1.8" fill={c} />
    </g>
  </g>),
  "c-traffic": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18.6" rx="7" ry="2" fill="rgba(0,0,0,.25)" />
    <rect x="-1.5" y="-2" width="3" height="19" fill="#374151" />
    <rect x="-6.4" y="-19" width="12.8" height="24" rx="3.4" fill={a} />
    <circle cx="0" cy="-13.4" r="3" fill="#ef4444" />
    <circle cx="0" cy="-6" r="3" fill={b} />
    <circle cx="0" cy="1.4" r="3" fill={c} />
  </g>),
  "c-flowerbox": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17" rx="13" ry="2.4" fill="rgba(0,0,0,.2)" />
    <path d="M-14 4 h28 l-3 12 a3 3 0 0 1 -3 2.4 H-8 A3 3 0 0 1 -11 16 Z" fill={a} />
    <circle cx="-9" cy="0" r="4" fill="#2f7d32" /><circle cx="0" cy="-2.4" r="4.6" fill="#388e3c" /><circle cx="9" cy="0" r="4" fill="#2f7d32" />
    <circle cx="-8" cy="-1.4" r="2.3" fill={b} /><circle cx="1" cy="-4" r="2.6" fill={c} /><circle cx="9.4" cy="-1" r="2.2" fill={b} />
  </g>),
  "c-scooter": ({ a, b, c }) => (<g>
    <ellipse cx="1" cy="16.6" rx="15" ry="2" fill="rgba(0,0,0,.22)" />
    <circle cx="-10" cy="11" r="5.6" fill="#263238" /><circle cx="12" cy="11" r="5.6" fill="#263238" />
    <circle cx="-10" cy="11" r="2.3" fill={c} /><circle cx="12" cy="11" r="2.3" fill={c} />
    <path d="M-10 11 L-4 -2 a4 4 0 0 1 4 -3 h3 L12 11" fill={a} />
    <path d="M-4 -2 a4 4 0 0 1 4 -3 h3" fill="none" stroke={b} strokeWidth="1.4" />
    <path d="M-3 11 h9" stroke={b} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M3 -5 L7 -13" stroke={a} strokeWidth="3" strokeLinecap="round" />
    <path d="M4.4 -13.4 h7" stroke={b} strokeWidth="2.4" strokeLinecap="round" />
    <rect x="-11" y="-8.4" width="10" height="3.2" rx="1.6" fill={b} />
    <circle cx="8.6" cy="-9.4" r="2" fill="#fef9c3" stroke={b} strokeWidth="1" />
  </g>),
  "c-cat": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18" rx="12" ry="2.6" fill="rgba(0,0,0,.25)" />
    <path d="M-9 17 C-11 6 -7 -1 0 -1 C7 -1 11 6 9 17 C5 19.4 -5 19.4 -9 17 Z" fill={a} />
    <circle cx="0" cy="-7" r="7.6" fill={a} />
    <path d="M-7 -12 l-1.4 -5 4.8 2.4 Z M7 -12 l1.4 -5 -4.8 2.4 Z" fill={a} stroke={b} strokeWidth="1" />
    <ellipse cx="-2.8" cy="-7.4" rx="1.2" ry="1.7" fill="#101828" /><ellipse cx="2.8" cy="-7.4" rx="1.2" ry="1.7" fill="#101828" />
    <path d="M9 14 q9 1 8 -7" stroke={a} strokeWidth="3.4" fill="none" strokeLinecap="round" />
    <path d="M-4 -13.4 h8" stroke={c} strokeWidth="2" />
  </g>),
  "c-sign": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18.6" rx="7" ry="2" fill="rgba(0,0,0,.25)" />
    <rect x="-1.5" y="-6" width="3" height="23" fill="#4b5563" />
    <rect x="-11" y="-18" width="22" height="13" rx="3" fill={a} />
    <rect x="-8" y="-15.4" width="16" height="8" rx="1.6" fill={b} />
    <path d="M-5 -11.4 h7 M1 -13.8 v4.8 M4.4 -13.8 v4.8" stroke={a} strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="0" cy="-1" r="1.6" fill={c} />
  </g>),
  "c-her": (p) => <Her {...p} accessory="coffee" />,
};


// ------------------------------------------------------ country objects
const COUNTRY_ART = {
  "f-rockingchair": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18.6" rx="13" ry="2.2" fill="rgba(0,0,0,.2)" />
    <path d="M-11 17.6 q11 3.6 22 0" stroke={b} strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <path d="M-8 -15 v20 M8 -15 v20" stroke={a} strokeWidth="2.8" strokeLinecap="round" />
    <path d="M-8 -9 h16 M-8 -3 h16 M-8 3 h16" stroke={a} strokeWidth="2.4" strokeLinecap="round" />
    <rect x="-11" y="6" width="22" height="3.4" rx="1.6" fill={b} />
    <path d="M11 -8 q5 5 1 11" stroke={a} strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <rect x="-8" y="-17.6" width="16" height="3" rx="1.5" fill={c} />
  </g>),
  "f-milkcan": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18" rx="10" ry="2.4" fill="rgba(0,0,0,.22)" />
    <path d="M-6 -10 h12 l3 8 v14 a5 5 0 0 1 -5 5 h-8 a5 5 0 0 1 -5 -5 V-2 Z" fill={a} />
    <rect x="-7.4" y="-14" width="14.8" height="4.6" rx="2.2" fill={b} />
    <path d="M-9 -1 q-4 4 0 8 M9 -1 q4 4 0 8" stroke={b} strokeWidth="2" fill="none" />
    <rect x="-4" y="2" width="8" height="9" rx="1.6" fill={c} opacity=".55" />
  </g>),
  "f-haybale": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="15" rx="15" ry="4" fill="rgba(0,0,0,.18)" />
    <circle cx="0" cy="2" r="13.4" fill={a} />
    <circle cx="0" cy="2" r="9.6" fill={b} opacity=".55" />
    <circle cx="0" cy="2" r="5.6" fill={a} />
    <circle cx="0" cy="2" r="2.4" fill={b} />
    <path d="M-13 -4 q13 -7 26 0 M-13.4 6 q13 6 26.8 0" stroke={c} strokeWidth="1.6" fill="none" opacity=".8" />
  </g>),
  "f-pitchfork": ({ a, b, c }) => (<g>
    <path d="M0 -4 V18" stroke={b} strokeWidth="3" strokeLinecap="round" />
    <path d="M-6 -18 v9 a6 5 0 0 0 12 0 v-9 M0 -18 v8" stroke={a} strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <rect x="-4.4" y="-5" width="8.8" height="3.4" rx="1.6" fill={c} />
  </g>),
  "f-apples": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17" rx="13" ry="2.6" fill="rgba(0,0,0,.2)" />
    <circle cx="-6" cy="1" r="5" fill={b} /><circle cx="5" cy="0" r="5.4" fill={b} /><circle cx="0" cy="-4.4" r="5" fill={b} />
    <path d="M-6 -3.4 q1 -2.4 3 -2.8 M5 -4.4 q1 -2.4 3 -2.8 M0 -8.8 q1 -2.4 3 -2.8" stroke="#166534" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M-13 5 h26 l-3.4 11 a3 3 0 0 1 -3 2.2 H-6.6 A3 3 0 0 1 -9.6 16 Z" fill={a} />
    <path d="M-12 9.4 h24 M-11 13 h22" stroke={c} strokeWidth="1.4" opacity=".5" />
  </g>),
  "f-chicken": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17" rx="10" ry="2.2" fill="rgba(0,0,0,.2)" />
    <path d="M-12 8 q-3 -8 4 -11 q10 -4 15 2 q4 6 -1 10 q-9 4 -18 -1 Z" fill={a} />
    <circle cx="10" cy="-5" r="4.8" fill={a} />
    <path d="M13.8 -4 L18.4 -2.6 L13.8 -1 Z" fill="#f59e0b" />
    <path d="M7.4 -9.4 q1 -2.6 2.8 -1 q.8 -2.4 2.6 -1.2 q1.8 -1.4 2.4.8 q.4 2 -1.6 2.8 l-5.4 -.4 Z" fill={b} />
    <circle cx="11" cy="-5.6" r="1" fill="#1c2a1e" />
    <path d="M-11 4 q-4 -1 -6 -5 M-10.6 7.4 q-4.4 0 -7 -3" stroke={a} strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M-1 15 v2.6 M5 14.6 v2.6" stroke={c} strokeWidth="1.5" strokeLinecap="round" />
  </g>),
  "f-dog": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.4" rx="13" ry="2.4" fill="rgba(0,0,0,.22)" />
    <path d="M-12 6 q-6 -2 -5 -9" stroke={a} strokeWidth="3.2" fill="none" strokeLinecap="round" />
    <rect x="-11" y="0" width="21" height="10" rx="5" fill={a} />
    <circle cx="13" cy="-2" r="6.8" fill={a} />
    <path d="M9 -7.6 q-3 -4 -6.4 -3 q1 4 3.6 5.4 Z" fill={b} />
    <circle cx="15" cy="-3" r="1.2" fill="#1c2a1e" />
    <circle cx="19.4" cy="0.4" r="1.7" fill="#1c2a1e" />
    <path d="M-7 10 v6 M6 10 v6" stroke={a} strokeWidth="3.4" strokeLinecap="round" />
    <path d="M8.4 2.4 h4" stroke={c} strokeWidth="2.6" />
  </g>),
  "f-sunflower": ({ a, b, c }) => (<g>
    <path d="M0 18 V-2" stroke={c} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M0 8 q-8 1 -10 -5 q8 -1 10 5 Z M0 12 q8 1 10 -5 q-8 -1 -10 5 Z" fill={c} />
    <g transform="translate(0 -8)">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (<ellipse key={deg} cx="0" cy="-7.6" rx="3" ry="6" fill={a} transform={`rotate(${deg})`} />))}
      <circle cx="0" cy="0" r="5.4" fill={b} />
      <circle cx="-1.8" cy="-1.6" r=".9" fill={c} /><circle cx="2" cy="1.4" r=".9" fill={c} /><circle cx="1.6" cy="-2.2" r=".9" fill={c} />
    </g>
  </g>),
  "f-eggs": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17" rx="13" ry="2.6" fill="rgba(0,0,0,.2)" />
    <ellipse cx="-6" cy="3" rx="4.4" ry="5.4" fill={b} /><ellipse cx="5" cy="2.4" rx="4.6" ry="5.8" fill={b} /><ellipse cx="0" cy="-1.6" rx="4.4" ry="5.6" fill={c} />
    <path d="M-13 6 h26 l-3.2 10 a3 3 0 0 1 -3 2.2 H-6.8 A3 3 0 0 1 -9.8 16 Z" fill={a} />
    <path d="M-11.6 10 h23.2" stroke={b} strokeWidth="1.3" opacity=".4" />
  </g>),
  "f-masonjar": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18" rx="10" ry="2.4" fill="rgba(0,0,0,.2)" />
    <rect x="-7.6" y="-15" width="15.2" height="4.6" rx="2.2" fill="#94a3b8" />
    <path d="M-8.6 -10.4 h17.2 V10 a7 7 0 0 1 -7 7 h-3.2 a7 7 0 0 1 -7 -7 Z" fill={a} opacity=".5" />
    <circle cx="0" cy="5" r="6.4" fill={b} />
    <path d="M-4.4 1.4 a6 6 0 0 1 6 -2.4" stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" />
  </g>),
  "f-wateringcan": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="19" rx="13" ry="2.6" fill="rgba(0,0,0,.22)" />
    <path d="M-13 14 a13 10 0 0 1 26 0 Z" fill={a} />
    <path d="M-13 14 a13 10 0 0 1 26 0" fill="none" stroke={b} strokeWidth="1.6" />
    <rect x="-3.4" y="-8" width="6.8" height="7" rx="2" fill={b} />
    <path d="M11 4 L19 -3 l2.6 3.4 L13 9 Z" fill={a} stroke={b} strokeWidth="1.2" />
    <path d="M-12 2 q-6 3 -4 9" stroke={b} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    <circle cx="0" cy="7" r="2.6" fill={c} />
  </g>),
  "f-tractor": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17" rx="17" ry="2.6" fill="rgba(0,0,0,.22)" />
    <circle cx="-9" cy="9" r="8" fill={b} /><circle cx="-9" cy="9" r="3.6" fill={c} />
    <circle cx="11" cy="12.4" r="5" fill={b} /><circle cx="11" cy="12.4" r="2.2" fill={c} />
    <path d="M-13 3 h16 l3 -12 h8 v12 h-4" fill={a} />
    <path d="M4 -9 h7 v9 h-7 Z" fill="#bae6fd" stroke={a} strokeWidth="1.6" />
    <rect x="-15" y="-13" width="18" height="3" rx="1.5" fill={a} />
    <rect x="13.4" y="-8" width="2.8" height="9" fill={b} />
  </g>),
  "f-cow": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.4" rx="16" ry="2.4" fill="rgba(0,0,0,.2)" />
    <rect x="-14" y="-2" width="24" height="12" rx="6" fill={a} />
    <path d="M-8 0 a5 4.4 0 1 1 1 6.4 a6 5 0 0 1 -4 -1.4 a4.4 4 0 0 1 3 -5 Z M4 6.4 a4.6 4 0 1 1 -2 -5.6 a5 4.4 0 0 1 4 2 a4 3.6 0 0 1 -2 3.6 Z" fill={b} opacity=".8" />
    <circle cx="15" cy="0" r="6.4" fill={a} />
    <ellipse cx="15" cy="3.4" rx="4.6" ry="3.2" fill={c} />
    <circle cx="13.6" cy="2.8" r=".8" fill="#7f1d1d" /><circle cx="16.6" cy="2.8" r=".8" fill="#7f1d1d" />
    <path d="M9.4 -4.4 q-3 -3 -5.4 -1.4 M20.6 -4.4 q3 -3 5.4 -1.4" stroke={a} strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <path d="M-10 10 v6.4 M6 10 v6.4" stroke={a} strokeWidth="3.2" strokeLinecap="round" />
    <path d="M-14.6 2 q-3 6 0 10" stroke={b} strokeWidth="2" fill="none" />
  </g>),
  "f-scarecrow": ({ a, b, c }) => (<g>
    <path d="M0 -6 V19" stroke={c} strokeWidth="3" />
    <path d="M-15 -2 H15" stroke={c} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M-15 -2 l-2 9 M15 -2 l2 9" stroke={a} strokeWidth="4.4" strokeLinecap="round" />
    <path d="M-4 -2 h8 l1.6 12 h-11.2 Z" fill={a} />
    <path d="M-4 4 h8.6 M-4.6 8 h9.8" stroke={b} strokeWidth="1.4" opacity=".6" />
    <circle cx="0" cy="-10" r="5.6" fill="#fde68a" />
    <ellipse cx="0" cy="-14.6" rx="9.4" ry="2.6" fill={c} />
    <path d="M-5.4 -14.8 a5.6 4.6 0 0 1 10.8 0 Z" fill={c} />
    <circle cx="-1.8" cy="-10.4" r=".9" fill="#1c2a1e" /><circle cx="1.8" cy="-10.4" r=".9" fill="#1c2a1e" />
    <path d="M-6 19 l3 -4 M6 19 l-3 -4" stroke="#facc15" strokeWidth="2" strokeLinecap="round" />
  </g>),
  "f-boot": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="12" ry="2.2" fill="rgba(0,0,0,.22)" />
    <path d="M-7 -16 h13 v14 q8 2 9 8 q.4 4 -4 4 H-7 Z" fill={a} />
    <rect x="-8.4" y="-16" width="15.8" height="4" rx="2" fill={b} />
    <path d="M-7 10.4 h21.6 q1.4 2 .8 4.4 q-.6 2.2 -3.4 2.2 H-7 Z" fill={b} />
    <path d="M-3 -8 h6 M-3 -3.4 h6" stroke={c} strokeWidth="1.7" strokeLinecap="round" />
  </g>),
  "f-her": (p) => <Her {...p} accessory="hat" />,
};

// ---------------------------------------------------------- gym objects
const GYM_ART = {
  "y-basketball": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="11" ry="2.4" fill="rgba(0,0,0,.2)" />
    <circle cx="0" cy="2" r="13.6" fill={a} />
    <path d="M-13.6 2 h27.2 M0 -11.6 v27.2 M-9.6 -7.4 q6 9.4 0 18.8 M9.6 -7.4 q-6 9.4 0 18.8" stroke={b} strokeWidth="1.7" fill="none" />
    <ellipse cx="-4.6" cy="-5.4" rx="3.4" ry="2.2" fill={c} opacity=".5" />
  </g>),
  "y-trophy": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.4" rx="9" ry="2" fill="rgba(0,0,0,.22)" />
    <path d="M-8 -14 h16 v5 a8 8.6 0 0 1 -16 0 Z" fill={a} />
    <path d="M-8 -11 q-6 0 -5 5 q1 4.4 6 4.6 M8 -11 q6 0 5 5 q-1 4.4 -6 4.6" fill="none" stroke={a} strokeWidth="2.4" />
    <rect x="-2.2" y="0" width="4.4" height="6" fill={b} />
    <rect x="-7" y="6" width="14" height="4.4" rx="1.4" fill={b} />
    <rect x="-8.6" y="10.4" width="17.2" height="4.6" rx="1.4" fill={b} />
    <path d="M0 -11 l1.2 2.4 2.6.4 -1.9 1.8.5 2.6 L0 -7.6 l-2.4 1.2.5 -2.6 -1.9 -1.8 2.6 -.4 Z" fill={c} />
  </g>),
  "y-whistle": ({ a, b, c }) => (<g>
    <path d="M6 -12 q8 -3 11 3" stroke={b} strokeWidth="1.8" fill="none" />
    <path d="M-13 6 a9.6 9.6 0 1 0 3.4 -8.6 l10 -2.6 q2 -.4 2 1.6 v3.2 q0 1.8 -2 2.2 l-5 1 a9.6 9.6 0 0 1 -8.4 4.8 Z" fill={a} />
    <circle cx="-4" cy="4" r="3.6" fill={b} />
    <circle cx="-4" cy="4" r="1.7" fill={c} />
    <rect x="4.4" y="-7.6" width="7" height="3" rx="1.4" fill={b} />
  </g>),
  "y-bottle": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="8" ry="2" fill="rgba(0,0,0,.2)" />
    <rect x="-3" y="-16" width="6" height="4" rx="1.6" fill={b} />
    <path d="M-4.4 -12 h8.8 l2 6 v17 a4.4 4.4 0 0 1 -4.4 4.4 h-4 A4.4 4.4 0 0 1 -6.4 11 V-6 Z" fill={a} opacity=".88" />
    <rect x="-6.4" y="0" width="12.8" height="7" fill={c} opacity=".65" />
    <path d="M-2.4 -8.6 v16" stroke="#fff" strokeWidth="1.6" opacity=".5" strokeLinecap="round" />
  </g>),
  "y-sneaker": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="15.4" rx="15" ry="2.4" fill="rgba(0,0,0,.2)" />
    <path d="M-14 8 q0 -6 5 -7 l6 -6.4 q2 -2 4.4 -.8 L8 2 q6 2 6.4 6.4 q.2 3 -3.4 3.2 H-10.6 Q-14 11 -14 8 Z" fill={a} />
    <path d="M-14 9.4 h28.4 q.6 3.4 -3 3.4 H-11 q-3.6 0 -3 -3.4 Z" fill={c} />
    <path d="M-3 -3.4 l4 3.4 M0.4 -6 L4.4 -2.6 M3.8 -8.6 l4 3.4" stroke={b} strokeWidth="1.7" strokeLinecap="round" />
    <path d="M-13 4.6 q6 2 12 .6" stroke={b} strokeWidth="1.6" fill="none" opacity=".6" />
  </g>),
  "y-dumbbell": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="14" rx="15" ry="2.2" fill="rgba(0,0,0,.2)" />
    <rect x="-6" y="-2.4" width="12" height="4.8" rx="2.4" fill={c} />
    <rect x="-12.4" y="-9" width="5.6" height="18" rx="2.4" fill={a} />
    <rect x="6.8" y="-9" width="5.6" height="18" rx="2.4" fill={a} />
    <rect x="-17" y="-6.4" width="4.2" height="12.8" rx="2" fill={b} />
    <rect x="12.8" y="-6.4" width="4.2" height="12.8" rx="2" fill={b} />
  </g>),
  "y-jumprope": ({ a, b, c }) => (<g>
    <path d="M-13 -8 q13 30 26 0" stroke={a} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    <path d="M-13 -8 q13 24 26 0" stroke={c} strokeWidth="1.2" fill="none" opacity=".7" />
    <rect x="-16.4" y="-13" width="4.6" height="10" rx="2.3" fill={b} transform="rotate(14 -14 -8)" />
    <rect x="11.8" y="-13" width="4.6" height="10" rx="2.3" fill={b} transform="rotate(-14 14 -8)" />
  </g>),
  "y-cone": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.6" rx="12" ry="2.2" fill="rgba(0,0,0,.2)" />
    <path d="M-4.6 -12 h9.2 L13 13.4 H-13 Z" fill={a} />
    <path d="M-7.4 1.4 h14.8 l2 5.4 H-9.4 Z" fill={b} />
    <rect x="-14.6" y="13.4" width="29.2" height="3.6" rx="1.8" fill={a} />
    <ellipse cx="0" cy="-12" rx="4.6" ry="1.8" fill={b} />
  </g>),
  "y-medal": ({ a, b, c }) => (<g>
    <path d="M-6 -17 L0 -4 L-3.4 -4 L-8.6 -15.4 Z M6 -17 L0 -4 L3.4 -4 L8.6 -15.4 Z" fill={b} />
    <circle cx="0" cy="5" r="11" fill={a} />
    <circle cx="0" cy="5" r="8" fill="none" stroke={b} strokeWidth="1.6" opacity=".7" />
    <path d="M0 -1 l1.9 3.8 4.2.6 -3 3 0.7 4.2 L0 9.6 l-3.8 2 .7 -4.2 -3 -3 4.2 -.6 Z" fill={c} />
  </g>),
  "y-foamfinger": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="9" ry="2" fill="rgba(0,0,0,.2)" />
    <path d="M-8 16 V2 q-3.4 -1 -3 -4.6 q.2 -3 3 -3.4 V-13 a3.4 3.4 0 0 1 6.8 0 v5 q2.8 -2.4 5.4 -1 q2.4 1.4 1 4.4 q2.6 0 3 2.6 q.4 2.4 -2 3.6 q1.8 2.4 -.4 4.6 q-1 1 -2.6 1.4 V16 Z" fill={a} />
    <text x="0.4" y="10.6" textAnchor="middle" fontSize="10" fontWeight="900" fill={b} fontFamily="inherit">1</text>
  </g>),
  "y-volleyball": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="11" ry="2.4" fill="rgba(0,0,0,.2)" />
    <circle cx="0" cy="2" r="13.6" fill={a} />
    <path d="M0 -11.6 a13.6 13.6 0 0 1 0 27.2 a17 13.6 0 0 0 0 -27.2 Z" fill={b} opacity=".85" />
    <path d="M-13.4 0.6 a15 10 0 0 1 26.8 0 a15 10 0 0 0 -26.8 0 Z" fill={c} opacity=".8" />
    <circle cx="0" cy="2" r="13.6" fill="none" stroke="rgba(0,0,0,.14)" strokeWidth="1.2" />
  </g>),
  "y-stopwatch": ({ a, b, c }) => (<g>
    <rect x="-2" y="-17.4" width="4" height="4.4" rx="1.6" fill={b} />
    <path d="M4.4 -14.4 l3.4 -2.4" stroke={b} strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="0" cy="1" r="14" fill={a} />
    <circle cx="0" cy="1" r="10.8" fill="#f8fafc" />
    <path d="M0 1 L0 -6.4 M0 1 L5 4" stroke={c} strokeWidth="2" strokeLinecap="round" />
    <circle cx="0" cy="1" r="1.7" fill={b} />
    <path d="M0 -8.6 v1.8 M-8.6 1 h1.8 M8.6 1 H6.8 M0 10.6 V8.8" stroke="#64748b" strokeWidth="1.3" strokeLinecap="round" />
  </g>),
  "y-banner": ({ a, b, c }) => (<g>
    <path d="M0 -16 V17" stroke="#8d6e63" strokeWidth="2.6" />
    <path d="M0 -15 h17 v11 l-4.4 3.4 L17 3 v11 H0 Z" fill={a} transform="translate(0 -1)" />
    <path d="M3.4 -9.6 h10 M3.4 -5.4 h7" stroke={b} strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="6.4" cy="6.6" r="1.8" fill={c} />
  </g>),
  "y-kettlebell": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.6" rx="11" ry="2.2" fill="rgba(0,0,0,.22)" />
    <path d="M-7.4 -6.4 a7.4 7 0 0 1 14.8 0" fill="none" stroke={a} strokeWidth="4" />
    <circle cx="0" cy="5.4" r="11" fill={a} />
    <path d="M-11 5.4 a11 11 0 0 1 22 0 Z" fill={b} opacity=".35" />
    <circle cx="0" cy="5.4" r="3.4" fill={c} />
  </g>),
  "y-clipboard": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.4" rx="10" ry="2" fill="rgba(0,0,0,.2)" />
    <g transform="rotate(5)">
      <rect x="-10" y="-14" width="20" height="30" rx="2.4" fill={a} />
      <rect x="-7.4" y="-10.4" width="14.8" height="23" rx="1.4" fill={b} />
      <rect x="-4" y="-16.4" width="8" height="4.8" rx="2.2" fill={c} />
      <path d="M-4.6 -5.4 h9.2 M-4.6 -1 h9.2 M-4.6 3.4 h6" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M-4.4 8 l2.4 2.4 4.4 -4.8" stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </g>
  </g>),
  "y-her": (p) => <Her {...p} accessory="headband" />,
};

// ------------------------------------------------------- office objects
const OFFICE_ART = {
  "o-laptop": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="14.6" rx="14" ry="2.2" fill="rgba(0,0,0,.2)" />
    <rect x="-11" y="-13" width="22" height="15" rx="2" fill={a} />
    <rect x="-8.8" y="-10.8" width="17.6" height="10.6" rx="1" fill={b} />
    <path d="M-5 -7.4 l3.4 3 L2 -8.6 M-1 1.4 l1.8 -3.4 3 1.4" stroke={c} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M-13.4 2 h26.8 l3 9.4 a2 2 0 0 1 -2 2.6 H-12.4 a2 2 0 0 1 -2 -2.6 Z" fill={a} />
    <rect x="-4.4" y="5" width="8.8" height="2.6" rx="1.3" fill={b} opacity=".6" />
  </g>),
  "o-mug": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="15" rx="11" ry="2.4" fill="rgba(0,0,0,.2)" />
    <path d="M-9 -9 h17 v15 a6 6 0 0 1 -6 6 h-5 a6 6 0 0 1 -6 -6 Z" fill={a} />
    <path d="M8 -4 q6.6 1 5.6 5.4 q-.8 4.2 -6.4 4" fill="none" stroke={a} strokeWidth="2.6" />
    <ellipse cx="-0.5" cy="-9" rx="8.5" ry="2.2" fill="#6f4e37" />
    <circle cx="-0.5" cy="1.4" r="3.4" fill={b} />
    <path d="M-3 -14.6 q1.6 -2.6 0 -5.2 M2.4 -14.6 q1.6 -2.6 0 -5.2" stroke={a} strokeWidth="1.4" fill="none" strokeLinecap="round" opacity=".65" />
  </g>),
  "o-lamp": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="10" ry="2" fill="rgba(0,0,0,.22)" />
    <path d="M-9 6 L4 -11" stroke={b} strokeWidth="3" strokeLinecap="round" />
    <path d="M-2 17.4 a9 4 0 0 1 12 0 Z" fill={b} transform="translate(-4 -1)" />
    <path d="M1.4 -14.6 L13.4 -8.4 L8 1.4 L-2.6 -3.4 Z" fill={a} />
    <circle cx="4.6" cy="-5.4" r="2.6" fill={c} />
    <path d="M7 1.4 l2.4 4.4 M2.4 2.6 l.6 5" stroke={c} strokeWidth="1.4" opacity=".7" strokeLinecap="round" />
  </g>),
  "o-plant": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.4" rx="10" ry="2.2" fill="rgba(0,0,0,.2)" />
    <path d="M0 2 C-1 -6 -6 -10 -11 -11 C-9 -4 -5 0 0 2 Z" fill={b} />
    <path d="M0 2 C0 -8 4 -13 9 -15 C10 -7 6 -1 0 2 Z" fill={c} />
    <path d="M0 2 C-4 -4 -4 -10 -2 -15 C2 -9 2 -3 0 2 Z" fill={b} />
    <path d="M-9 2 h18 l-2.4 13 a3.4 3.4 0 0 1 -3.4 2.8 h-6.4 A3.4 3.4 0 0 1 -6.6 15 Z" fill={a} />
    <rect x="-10" y="-0.6" width="20" height="3.4" rx="1.6" fill={a} stroke="rgba(0,0,0,.15)" strokeWidth="1" />
  </g>),
  "o-books": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="13" ry="2.2" fill="rgba(0,0,0,.2)" />
    <rect x="-12" y="8" width="24" height="6.4" rx="1.4" fill={a} />
    <rect x="-10" y="1.6" width="20" height="6.4" rx="1.4" fill={b} />
    <rect x="-11" y="-4.8" width="22" height="6.4" rx="1.4" fill={c} />
    <rect x="-8" y="-11.2" width="15" height="6.4" rx="1.4" fill={b} transform="rotate(-4)" />
    <path d="M-9 11.2 h4 M3 5 h4 M-6 -1.6 h4" stroke="#f8fafc" strokeWidth="1.5" opacity=".7" strokeLinecap="round" />
  </g>),
  "o-phone": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="14" rx="13" ry="2.2" fill="rgba(0,0,0,.22)" />
    <path d="M-11 12 a3 3 0 0 1 -3 -3 V4 a3 3 0 0 1 3 -3 h22 a3 3 0 0 1 3 3 v5 a3 3 0 0 1 -3 3 Z" fill={a} transform="translate(3 2)" />
    <path d="M-13 -3.4 q0 -4 4 -4.4 l13 -1.6 q3.4 -.4 4.4 2.6 l1 3 q.8 2.8 -1.8 4 l-3.4 1.6 q-2.4 1 -4 -.6 l-2 -2.6 q-3.4 1 -6.4 3.4 l1.8 3 q.8 2 -1 3.4 l-3 2.2 q-2.6 1.8 -4.6 -.8 Z" fill={a} />
    <circle cx="6" cy="-4" r="1.4" fill={c} /><circle cx="10.4" cy="-2" r="1.4" fill={c} />
    <rect x="-8" y="6" width="16" height="2.4" rx="1.2" fill={c} opacity=".8" />
  </g>),
  "o-briefcase": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="15.4" rx="14" ry="2.2" fill="rgba(0,0,0,.22)" />
    <path d="M-6 -9.4 a6 5.4 0 0 1 12 0" fill="none" stroke={b} strokeWidth="2.6" />
    <rect x="-15" y="-8" width="30" height="21" rx="3" fill={a} />
    <rect x="-15" y="-1" width="30" height="3" fill={b} opacity=".6" />
    <rect x="-3.4" y="-2.6" width="6.8" height="5.4" rx="1.4" fill={c} />
    <path d="M-15 6.4 q7.4 2.4 15 0 q7.6 2.4 15 0" stroke={b} strokeWidth="1.4" fill="none" opacity=".5" />
  </g>),
  "o-clock": ({ a, b, c }) => (<g>
    <circle cx="0" cy="0" r="15" fill={a} />
    <circle cx="0" cy="0" r="15" fill="none" stroke={b} strokeWidth="2.4" />
    <circle cx="0" cy="0" r="11.8" fill="#fffdf5" />
    <path d="M0 -10.4 v2.2 M10.4 0 h-2.2 M0 10.4 v-2.2 M-10.4 0 h2.2" stroke={b} strokeWidth="1.6" strokeLinecap="round" />
    <path d="M0 0 L0 -6.8 M0 0 L4.8 3" stroke={b} strokeWidth="2" strokeLinecap="round" />
    <path d="M0 0 L6.4 -4.4" stroke={c} strokeWidth="1.3" strokeLinecap="round" />
    <circle cx="0" cy="0" r="1.6" fill={b} />
  </g>),
  "o-calendar": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="11" ry="2" fill="rgba(0,0,0,.18)" />
    <rect x="-11" y="-13" width="22" height="28" rx="2.4" fill={a} />
    <rect x="-11" y="-13" width="22" height="7" rx="2.4" fill={b} />
    <circle cx="-5.4" cy="-13" r="1.9" fill={c} /><circle cx="5.4" cy="-13" r="1.9" fill={c} />
    <path d="M-7 -1.4 h3.4 M-1.7 -1.4 h3.4 M3.6 -1.4 h3.4 M-7 3.4 h3.4 M-1.7 3.4 h3.4 M3.6 3.4 h3.4 M-7 8.2 h3.4 M-1.7 8.2 h3.4" stroke={c} strokeWidth="1.7" strokeLinecap="round" />
    <circle cx="5.2" cy="8.2" r="2.6" fill="none" stroke={b} strokeWidth="1.6" />
  </g>),
  "o-pencils": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="10" ry="2.2" fill="rgba(0,0,0,.2)" />
    <path d="M-4 -2 l-3.4 -11 2.8 -1 3 9.4 Z" fill={b} transform="rotate(-8)" />
    <path d="M3 -2 l1 -12.4 3 .6 -.4 11.2 Z" fill={c} transform="rotate(7)" />
    <path d="M-8.6 0 h17.2 l-2 14.4 a3.4 3.4 0 0 1 -3.4 3 H-3.2 A3.4 3.4 0 0 1 -6.6 14.4 Z" fill={a} />
    <rect x="-8.6" y="0" width="17.2" height="3" fill={a} stroke="rgba(0,0,0,.14)" strokeWidth="1" />
    <circle cx="0" cy="8.6" r="2.2" fill={b} />
  </g>),
  "o-chair": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18" rx="11" ry="2" fill="rgba(0,0,0,.22)" />
    <path d="M-9 -16 h18 v13 a5 5 0 0 1 -5 5 h-8 a5 5 0 0 1 -5 -5 Z" fill={a} />
    <rect x="-11" y="3" width="22" height="5" rx="2.4" fill={a} />
    <path d="M0 8 v6 M0 14 l-7 4 M0 14 l7 4 M0 14 v4.6" stroke={b} strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="-7" cy="18.6" r="1.7" fill={b} /><circle cx="7" cy="18.6" r="1.7" fill={b} /><circle cx="0" cy="19.4" r="1.7" fill={b} />
    <path d="M-9 -9.4 h18" stroke={c} strokeWidth="1.6" opacity=".65" />
  </g>),
  "o-globe": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.4" rx="10" ry="2" fill="rgba(0,0,0,.2)" />
    <path d="M-9 13.4 a13 13 0 0 1 18 0 Z" fill={c} transform="translate(-1.4 3.4)" />
    <g transform="rotate(-14)">
      <circle cx="0" cy="-3" r="12" fill={a} />
      <path d="M-8 -9.4 q4 -2.4 6 .8 q1.6 2.6 -1.4 4.4 q-3.4 2 -5.6 -1 q-1.8 -2.6 -1 -4.8 Z M3 3.4 q5 -1 6.4 2.4 q1 3 -2.4 4.4 q-3.8 1.4 -5.4 -1.4 q-1.2 -2.4 .6 -5.4 Z M-9.4 4.4 q3.4 -.4 4.4 2 q.8 2.2 -1.4 3.4 q-2.6 1.2 -4 -1 q-.8 -1.6 .6 -3.4 Z" fill={b} />
    </g>
    <path d="M10.4 6.4 L14 15" stroke={c} strokeWidth="2.4" strokeLinecap="round" />
  </g>),
  "o-stapler": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="12.4" rx="14" ry="2" fill="rgba(0,0,0,.2)" />
    <path d="M-13 4.4 L10 -3.4 q4 -1.2 4.6 1.8 q.4 2.6 -2.4 3.6 L-9.6 10 Z" fill={a} />
    <rect x="-14" y="8.6" width="28" height="3.4" rx="1.7" fill={b} />
    <circle cx="10.4" cy="0.4" r="1.7" fill={c} />
    <path d="M-11 3.4 L6 -2" stroke={c} strokeWidth="1.4" opacity=".6" strokeLinecap="round" />
  </g>),
  "o-chart": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.4" rx="11" ry="2" fill="rgba(0,0,0,.18)" />
    <path d="M0 8 v8 M-6 17.4 h12" stroke="#8d6e63" strokeWidth="2.2" strokeLinecap="round" />
    <rect x="-13" y="-15" width="26" height="23" rx="2" fill={a} />
    <rect x="-13" y="-15" width="26" height="23" rx="2" fill="none" stroke={c} strokeWidth="1.6" />
    <path d="M-9 3.4 h3.4 v-6 H-9 Z M-3.4 3.4 h3.4 v-9.4 H-3.4 Z M2.2 3.4 H5.6 V-9.4 H2.2 Z" fill={b} />
    <path d="M-9 -10.6 L-2 -6 L3.4 -11.4 L9.4 -7.4" stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <circle cx="9.4" cy="-7.4" r="1.5" fill={c} />
  </g>),
  "o-plane": ({ a, b, c }) => (<g>
    <path d="M-14 10 q8 3 15 -1" stroke={c} strokeWidth="1.4" fill="none" strokeDasharray="3 3" />
    <path d="M-13 -2 L15 -11 L6.4 12 L2.4 4.4 Z" fill={a} />
    <path d="M2.4 4.4 L15 -11 L-13 -2 Z" fill={b} opacity=".45" />
    <path d="M2.4 4.4 L6.4 12 L9.4 5.8 Z" fill={c} />
  </g>),
  "o-her": (p) => <Her {...p} accessory="glasses" />,
};

// ------------------------------------------------- construction objects
const CONSTRUCTION_ART = {
  "b-hardhat": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="12.4" rx="14" ry="2.4" fill="rgba(0,0,0,.2)" />
    <path d="M-11 8.4 a11 10 0 0 1 22 0 Z" fill={a} />
    <rect x="-15" y="7.4" width="30" height="4" rx="2" fill={b} />
    <path d="M-3.4 -1.4 v-3.4 a3.4 3 0 0 1 6.8 0 v3.4" fill={a} stroke={b} strokeWidth="1.2" />
    <path d="M-7 -2 a11 10 0 0 1 5 -4.4" stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" />
  </g>),
  "b-hammer": ({ a, b, c }) => (<g>
    <g transform="rotate(24)">
      <rect x="-2" y="-4" width="4" height="22" rx="2" fill={b} />
      <path d="M-9 -11 h13 a4 4 0 0 1 4 4 v1.4 a4 4 0 0 1 -4 4 H-9 Z" fill={a} />
      <path d="M4 -11 h4.4 a5 5 0 0 1 5 5 q-3.4 0 -5 -2 Z" fill={a} />
      <rect x="-9" y="-11" width="3.4" height="9.4" fill={c} />
    </g>
  </g>),
  "b-saw": ({ a, b, c }) => (<g>
    <g transform="rotate(-12)">
      <path d="M-16 -2 h26 l4 6.4 q.8 1.4 -.8 2.2 l-2.4 1.2 H-16 Z" fill={a} />
      <path d="M-16 6.6 l2.4 2 2.4 -2 2.4 2 2.4 -2 2.4 2 2.4 -2 2.4 2 2.4 -2 2.4 2 2.4 -2 2.4 2 2.4 -2 2.4 2 2.4 -2" stroke={c} strokeWidth="1.3" fill="none" />
      <path d="M10 -6.4 h7.4 a3 3 0 0 1 3 3 V2 a3 3 0 0 1 -3 3 H10 Z" fill={b} />
      <circle cx="15.4" cy="-0.6" r="1.7" fill={c} />
    </g>
  </g>),
  "b-toolbox": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="14.4" rx="14" ry="2.2" fill="rgba(0,0,0,.22)" />
    <path d="M-6 -8.4 a6 5 0 0 1 12 0" fill="none" stroke={b} strokeWidth="2.6" />
    <rect x="-15" y="-7" width="30" height="19" rx="2.6" fill={a} />
    <rect x="-15" y="-1.4" width="30" height="2.8" fill={b} opacity=".55" />
    <rect x="-3.6" y="-2.8" width="7.2" height="5.6" rx="1.4" fill={c} />
    <path d="M-11 6.4 h6 M5 6.4 h6" stroke={c} strokeWidth="1.6" opacity=".7" strokeLinecap="round" />
  </g>),
  "b-ladder": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18.4" rx="11" ry="2" fill="rgba(0,0,0,.2)" />
    <g transform="rotate(6)">
      <path d="M-7 -17 V18 M7 -17 V18" stroke={a} strokeWidth="3" strokeLinecap="round" />
      <path d="M-7 -10 h14 M-7 -3 h14 M-7 4 h14 M-7 11 h14" stroke={b} strokeWidth="2.4" strokeLinecap="round" />
    </g>
  </g>),
  "b-paint": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="15.4" rx="12" ry="2.2" fill="rgba(0,0,0,.22)" />
    <path d="M-9 -11 h18 l-1.6 22 a4 4 0 0 1 -4 3.6 H-3.4 A4 4 0 0 1 -7.4 11 Z" fill={a} />
    <ellipse cx="0" cy="-11" rx="9" ry="2.4" fill={b} />
    <path d="M-9 -4.4 q3 6 0 11 M9 -4.4 q-3 6 0 11" stroke="#94a3b8" strokeWidth="1.6" fill="none" />
    <rect x="-5.4" y="0" width="10.8" height="6.4" rx="1.4" fill={b} />
    <path d="M11 -8 q4 6 1 12" stroke={c} strokeWidth="2" fill="none" />
  </g>),
  "b-drill": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="12" ry="2" fill="rgba(0,0,0,.2)" />
    <path d="M-13 -8 h17 a4 4 0 0 1 4 4 v2.4 a4 4 0 0 1 -4 4 H-13 Z" fill={a} />
    <rect x="8" y="-5.4" width="5" height="4.4" fill={b} />
    <path d="M13 -3.2 h8" stroke={b} strokeWidth="2" strokeLinecap="round" />
    <path d="M-6 2.4 L-4.4 14 a3 3 0 0 0 3 2.6 h1.4 A3 3 0 0 0 3 13.6 L2.4 2.4 Z" fill={b} />
    <rect x="-13" y="-8" width="6" height="12.4" rx="2" fill={c} opacity=".55" />
    <circle cx="3" cy="-2.6" r="1.5" fill={c} />
  </g>),
  "b-level": ({ a, b, c }) => (<g>
    <g transform="rotate(-8)">
      <rect x="-17" y="-4.4" width="34" height="8.8" rx="2.4" fill={a} />
      <rect x="-6" y="-2.2" width="12" height="4.4" rx="2.2" fill="#ecfeff" />
      <rect x="-1.8" y="-2.2" width="3.6" height="4.4" fill={c} />
      <circle cx="-11.4" cy="0" r="1.7" fill={b} /><circle cx="11.4" cy="0" r="1.7" fill={b} />
    </g>
  </g>),
  "b-cone": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.6" rx="12" ry="2.2" fill="rgba(0,0,0,.2)" />
    <path d="M-4.6 -12 h9.2 L13 13.4 H-13 Z" fill={a} />
    <path d="M-7.4 1.4 h14.8 l2 5.4 H-9.4 Z" fill={b} />
    <rect x="-14.6" y="13.4" width="29.2" height="3.6" rx="1.8" fill={a} />
    <ellipse cx="0" cy="-12" rx="4.6" ry="1.8" fill={b} />
  </g>),
  "b-blueprint": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="13.4" rx="13" ry="2.2" fill="rgba(0,0,0,.2)" />
    <g transform="rotate(-14)">
      <rect x="-15" y="-6" width="30" height="12" rx="6" fill={a} />
      <ellipse cx="-15" cy="0" rx="3.4" ry="6" fill={b} />
      <ellipse cx="15" cy="0" rx="3.4" ry="6" fill={b} opacity=".6" />
      <path d="M-8 -2.4 h13 M-8 1.4 h9" stroke={b} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M6 -6 v12" stroke={c} strokeWidth="2" />
    </g>
  </g>),
  "b-wheelbarrow": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="16" ry="2.2" fill="rgba(0,0,0,.22)" />
    <path d="M-15 -4 h29 l-4.4 10.4 a4 4 0 0 1 -3.6 2.4 H-6.4 A4 4 0 0 1 -10 6.4 Z" fill={a} />
    <path d="M-15 -4 h29" stroke={b} strokeWidth="2" />
    <circle cx="-6" cy="13.4" r="4.4" fill={b} /><circle cx="-6" cy="13.4" r="1.8" fill={c} />
    <path d="M9.6 8.4 L16 13.4 M-2 8.8 l-1.4 5" stroke={b} strokeWidth="2.2" strokeLinecap="round" />
    <path d="M-9 -4 q4 -6 10 -5.4 q5 .4 7 4" fill="#a16207" opacity=".55" />
  </g>),
  "b-bricks": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="14.4" rx="15" ry="2.2" fill="rgba(0,0,0,.2)" />
    <g fill={a} stroke={b} strokeWidth="1.2">
      <rect x="-15" y="6.4" width="14" height="6.4" rx="1" /><rect x="1" y="6.4" width="14" height="6.4" rx="1" />
      <rect x="-7.4" y="-0.4" width="14" height="6.4" rx="1" /><rect x="7.4" y="-0.4" width="13" height="6.4" rx="1" />
      <rect x="-14" y="-7.2" width="14" height="6.4" rx="1" /><rect x="2" y="-7.2" width="14" height="6.4" rx="1" />
    </g>
    <path d="M-11 9.6 h6 M5 9.6 h6 M-3.4 2.8 h6 M11 2.8 h5 M-10 -4 h6 M6 -4 h6" stroke={c} strokeWidth="1.2" opacity=".6" strokeLinecap="round" />
  </g>),
  "b-tape": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="13.4" rx="11" ry="2" fill="rgba(0,0,0,.2)" />
    <path d="M-10 -8 a10.4 10.4 0 1 1 0 20.8 a10.4 10.4 0 1 1 0 -20.8" fill={a} transform="translate(0 -1)" />
    <circle cx="0" cy="-1" r="5" fill={b} />
    <circle cx="0" cy="-1" r="2" fill={c} />
    <path d="M8.4 4.4 L17 8.4 l-.6 4.4 H9.6 Z" fill="#f8fafc" stroke={b} strokeWidth="1.2" />
    <path d="M10.6 8.2 v3 M13.4 9 v3" stroke={b} strokeWidth="1" />
  </g>),
  "b-nails": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="14.4" rx="12" ry="2.2" fill="rgba(0,0,0,.2)" />
    <path d="M-12 -2 h24 l-2.4 13.4 a3 3 0 0 1 -3 2.4 H-6.6 A3 3 0 0 1 -9.6 11.4 Z" fill={a} />
    <path d="M-6 -2 v-6.4 M0 -2 v-7.4 M6 -2 v-6.4" stroke={b} strokeWidth="2" strokeLinecap="round" />
    <path d="M-8 -8.6 h4 M-2 -9.6 h4 M4 -8.6 h4" stroke={b} strokeWidth="2" strokeLinecap="round" />
    <rect x="-12" y="-2" width="24" height="3" fill={c} opacity=".7" />
  </g>),
  "b-shovel": ({ a, b, c }) => (<g>
    <g transform="rotate(18)">
      <rect x="-1.8" y="-14" width="3.6" height="19" rx="1.8" fill={b} />
      <path d="M-4.4 -17.4 a4.4 4 0 0 1 8.8 0" fill="none" stroke={b} strokeWidth="2.4" />
      <path d="M-5.4 5 h10.8 q0 10 -5.4 13.4 Q-5.4 15 -5.4 5 Z" fill={a} />
      <path d="M0 7 v9" stroke={c} strokeWidth="1.4" opacity=".7" />
    </g>
  </g>),
  "b-her": (p) => <Her {...p} accessory="hardhat" />,
};

// ------------------------------------------- art overhaul additions
// Second wave of objects (art overhaul, Dec 22): every piece drawn
// to the approved painterly standard inside the vector system —
// multi-tone shading, a lit side and a shadow side, highlights,
// contact shadows, and little composed details (a bird on the
// birdbath, steam over the pie) that make scenes feel lived-in.
const GARDEN_ART2 = {
  "g-fountain": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18" rx="17" ry="3.4" fill="rgba(0,0,0,.28)" />
    <path d="M-16 12 a16 7 0 0 0 32 0 l-2.4 5 a5 3.4 0 0 1 -4.8 2.4 H-8.8 A5 3.4 0 0 1 -13.6 17 Z" fill={a} />
    <path d="M-16 12 a16 7 0 0 0 32 0 a16 5.4 0 0 1 -32 0 Z" fill={b} />
    <ellipse cx="0" cy="12" rx="13" ry="4.4" fill={c} opacity=".85" />
    <rect x="-2.6" y="-2" width="5.2" height="12" fill={a} />
    <path d="M-8 -2 a8 5 0 0 0 16 0 l-1.6 3.4 a3.4 2.2 0 0 1 -3 1.6 h-6.8 A3.4 2.2 0 0 1 -6.4 1 Z" fill={a} stroke={b} strokeWidth="1.2" />
    <rect x="-1.6" y="-12" width="3.2" height="9" fill={a} />
    <circle cx="0" cy="-13.4" r="2.6" fill={b} />
    <path d="M0 -10 q-6 2 -7.4 8 M0 -10 q6 2 7.4 8 M0 -10 v10" stroke={c} strokeWidth="1.5" fill="none" opacity=".9" strokeLinecap="round" />
    <path d="M-11 4 q-2 5 0 8 M11 4 q2 5 0 8" stroke={c} strokeWidth="1.3" fill="none" opacity=".65" strokeLinecap="round" />
  </g>),
  "g-bench": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18.4" rx="17" ry="2.6" fill="rgba(0,0,0,.28)" />
    <path d="M-16 -10 h32 M-16 -3.4 h32 M-16 3.2 h32" stroke={a} strokeWidth="3.6" strokeLinecap="round" />
    <path d="M-17 9.4 h34" stroke={a} strokeWidth="4" strokeLinecap="round" />
    <path d="M-15 -13 v22 M15 -13 v22" stroke={b} strokeWidth="2.6" />
    <path d="M-17 6.4 q-3 3 0 6 M17 6.4 q3 3 0 6" stroke={b} strokeWidth="2.2" fill="none" />
    <path d="M-13 13.4 L-15 18.4 M13 13.4 L15 18.4" stroke={b} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M-6 -13.4 a5 4 0 0 1 4 -3.4 a5 4 0 0 1 6 2 a5 4 0 0 1 -2 5.4 a6 4.4 0 0 1 -8 -3 Z" fill={c} opacity=".9" />
  </g>),
  "g-topiary": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18.4" rx="11" ry="2.4" fill="rgba(0,0,0,.26)" />
    <circle cx="0" cy="-8" r="10.4" fill={a} />
    <circle cx="-3.4" cy="-11" r="6.4" fill={b} opacity=".38" />
    <circle cx="4" cy="-4" r="5.4" fill="#052e16" opacity=".28" />
    <circle cx="-6" cy="-6" r="1.7" fill={c} /><circle cx="5.4" cy="-12" r="1.7" fill={c} /><circle cx="2" cy="-1.4" r="1.5" fill={c} />
    <rect x="-1.6" y="1" width="3.2" height="6" fill="#713f12" />
    <path d="M-9 7 h18 l-2.4 9.4 a3 3 0 0 1 -3 2.2 H-3.6 A3 3 0 0 1 -6.6 16.4 Z" fill="#b45309" />
    <rect x="-10" y="4.6" width="20" height="3.4" rx="1.6" fill="#92400e" />
  </g>),
  "g-birdbath": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18.4" rx="10" ry="2.2" fill="rgba(0,0,0,.26)" />
    <path d="M-13 -6 a13 6 0 0 0 26 0 l-2 3.4 a4 2.6 0 0 1 -3.4 1.6 H-7.6 A4 2.6 0 0 1 -11 -2.6 Z" fill={a} />
    <ellipse cx="0" cy="-6" rx="10.4" ry="3.6" fill={c} />
    <ellipse cx="-2" cy="-6.4" rx="5" ry="1.6" fill="#e0f2fe" opacity=".8" />
    <path d="M-2.4 -1 v10 M-5 18.4 h10 M-3 9.4 h6" stroke={b} strokeWidth="2.6" strokeLinecap="round" />
    <g transform="translate(6.4 -11)"><ellipse cx="0" cy="0" rx="3.4" ry="2.6" fill={b} /><circle cx="2.8" cy="-1.6" r="1.7" fill={b} /><path d="M4.2 -1.4 l2 .8 -2 .8 Z" fill="#f59e0b" /><path d="M-3 -0.4 q-2.4 -1.6 -2 -3.6" stroke={b} strokeWidth="1.2" fill="none" /></g>
  </g>),
  "g-sundial": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18.4" rx="10" ry="2.2" fill="rgba(0,0,0,.26)" />
    <path d="M-4 18.4 L-2.6 2 h5.2 L4 18.4 Z" fill={a} />
    <path d="M-7 18.4 h14" stroke={b} strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="0" cy="0" r="10.6" fill={a} stroke={b} strokeWidth="1.6" />
    <circle cx="0" cy="0" r="7.6" fill={c} opacity=".35" />
    <path d="M0 0 L0 -8.6 L5.4 0 Z" fill={b} />
    <path d="M-6 -4.4 l1.8 1.4 M6 -4.4 l-1.8 1.4 M-7.4 2 h2.4 M7.4 2 H5" stroke={b} strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="0" cy="0" r="1.4" fill={b} />
  </g>),
  "g-frog": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="15" rx="13" ry="4.4" fill="#166534" />
    <path d="M-11 13.4 q-1 -8 4 -10.4 M11 13.4 q1 -8 -4 -10.4" stroke="#14532d" strokeWidth="2" fill="none" />
    <path d="M-11 14 a11 10 0 0 1 22 0 q0 4 -5 4 h-12 q-5 0 -5 -4 Z" fill={a} />
    <ellipse cx="0" cy="10" rx="6.4" ry="5" fill={c} opacity=".8" />
    <circle cx="-5.4" cy="-4.4" r="3.2" fill={a} /><circle cx="5.4" cy="-4.4" r="3.2" fill={a} />
    <circle cx="-5.4" cy="-4.8" r="1.7" fill="#fef9c3" /><circle cx="5.4" cy="-4.8" r="1.7" fill="#fef9c3" />
    <circle cx="-5.4" cy="-4.8" r=".9" fill="#1c2a1e" /><circle cx="5.4" cy="-4.8" r=".9" fill="#1c2a1e" />
    <path d="M-4.4 4.4 q4.4 2.6 8.8 0" stroke={b} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M-12 15.4 q-2 2 .4 2.8 M12 15.4 q2 2 -.4 2.8" stroke={b} strokeWidth="1.8" fill="none" strokeLinecap="round" />
  </g>),
  "g-hedgehog": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17" rx="13" ry="2.4" fill="rgba(0,0,0,.26)" />
    <path d="M-13 15 a13 11 0 0 1 24 -3 l1 3 Z" fill={a} />
    <path d="M-9 6 l-2.4 -2 M-4 3.4 L-5.4 0 M2 2.4 L2 -1.4 M7.4 4 L9.4 1 M-11 10 l-2.6 -1 M10 9 l2.6 -1.4" stroke={b} strokeWidth="1.7" strokeLinecap="round" />
    <ellipse cx="11.4" cy="10.4" rx="4.6" ry="4" fill={c} />
    <circle cx="14.6" cy="9.4" r="1.2" fill="#1c1917" />
    <circle cx="10.4" cy="7.4" r=".9" fill="#1c1917" />
    <path d="M-6 17.4 v1.6 M4 17.4 v1.6" stroke={b} strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="-4" cy="-1" r="2.2" fill="#e11d48" /><path d="M-4 -3 q1 -2 2.4 -2" stroke="#166534" strokeWidth="1.2" fill="none" />
  </g>),
  "g-trellis": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18.6" rx="13" ry="2.2" fill="rgba(0,0,0,.24)" />
    <path d="M-11 18 V-6 a11 9 0 0 1 22 0 V18" fill="none" stroke={a} strokeWidth="2.6" />
    <path d="M-11 -1 h22 M-11 6.4 h22 M-11 13 h22 M-5.4 -9.4 V18 M5.4 -9.4 V18" stroke={a} strokeWidth="1.4" opacity=".75" />
    <path d="M-11 16 q6 -10 2 -18 M11 18 q-7 -8 -4 -17 M-9 8 q8 -4 12 -12" stroke="#166534" strokeWidth="2" fill="none" strokeLinecap="round" />
    <circle cx="-8" cy="2" r="2.6" fill={c} /><circle cx="7" cy="-4" r="2.9" fill={c} /><circle cx="-2" cy="-9" r="2.3" fill={c} /><circle cx="9.4" cy="9" r="2.2" fill={c} />
    <circle cx="-8" cy="2" r="1" fill="#fde68a" /><circle cx="7" cy="-4" r="1.1" fill="#fde68a" /><circle cx="-2" cy="-9" r=".9" fill="#fde68a" />
    <circle cx="-5" cy="12" r="1.7" fill="#4ade80" /><circle cx="4" cy="14" r="1.7" fill="#4ade80" />
  </g>),
  "g-globe": ({ a, b, c }) => (<g>
    <defs><radialGradient id="gzg" cx="35%" cy="30%" r="80%"><stop offset="0%" stopColor="#ffffff" stopOpacity=".95" /><stop offset="35%" stopColor="#ffffff" stopOpacity=".25" /><stop offset="100%" stopColor="#000000" stopOpacity=".22" /></radialGradient></defs>
    <ellipse cx="0" cy="18.4" rx="9" ry="2.2" fill="rgba(0,0,0,.26)" />
    <path d="M-3 18.4 L-1.4 6 h2.8 L3 18.4 Z" fill={b} />
    <path d="M-6.4 18.4 h12.8" stroke={b} strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="0" cy="-4" r="10.4" fill={a} />
    <circle cx="0" cy="-4" r="10.4" fill="url(#gzg)" />
    <ellipse cx="-3.6" cy="-8.4" rx="3" ry="1.8" fill="#ffffff" opacity=".85" transform="rotate(-24 -3.6 -8.4)" />
    <circle cx="4.4" cy="1" r="1.6" fill={c} opacity=".9" />
  </g>),
  "g-bee": ({ a, b, c }) => (<g>
    <ellipse cx="-3" cy="-6" rx="6" ry="4" fill={c} opacity=".75" transform="rotate(-28 -3 -6)" />
    <ellipse cx="4" cy="-6.4" rx="5" ry="3.4" fill={c} opacity=".6" transform="rotate(24 4 -6.4)" />
    <ellipse cx="0" cy="2" rx="9.4" ry="7" fill={a} />
    <path d="M-3.4 -4.2 v12 M2.6 -4.8 v13.4" stroke={b} strokeWidth="3" />
    <circle cx="9" cy="0" r="2.6" fill={b} />
    <path d="M-9 3.4 l-3 1.4 3 1.6" fill={b} />
    <path d="M-2 9.4 q-1 3 1 4.4 M3 9.4 q0 3 2 4" stroke={b} strokeWidth="1.2" fill="none" strokeLinecap="round" />
  </g>),
  "g-dragonfly": ({ a, b, c }) => (<g>
    <ellipse cx="-8" cy="-4" rx="8.4" ry="3" fill={c} opacity=".65" transform="rotate(-32 -8 -4)" />
    <ellipse cx="8" cy="-4" rx="8.4" ry="3" fill={c} opacity=".65" transform="rotate(32 8 -4)" />
    <ellipse cx="-7" cy="3.4" rx="6.4" ry="2.4" fill={c} opacity=".5" transform="rotate(28 -7 3.4)" />
    <ellipse cx="7" cy="3.4" rx="6.4" ry="2.4" fill={c} opacity=".5" transform="rotate(-28 7 3.4)" />
    <path d="M0 -6 q2.4 8 0 20 q-2.4 -12 0 -20 Z" fill={a} />
    <path d="M0 -1 h.1 M0 4 h.1 M0 9 h.1" stroke={b} strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="-1.8" cy="-7" r="2" fill={b} /><circle cx="1.8" cy="-7" r="2" fill={b} />
    <circle cx="-1.8" cy="-7.6" r=".7" fill="#ecfeff" /><circle cx="1.8" cy="-7.6" r=".7" fill="#ecfeff" />
  </g>),
  "g-windchime": ({ a, b, c }) => (<g>
    <path d="M-11 -14 h22" stroke={b} strokeWidth="2.2" strokeLinecap="round" />
    <path d="M0 -14 v-4" stroke={b} strokeWidth="1.6" />
    <circle cx="0" cy="-19" r="1.8" fill={b} />
    <path d="M-8 -14 v3 M-3 -14 v3 M3 -14 v3 M8 -14 v3" stroke={b} strokeWidth="1" />
    <rect x="-9.6" y="-11" width="3.2" height="13" rx="1.6" fill={a} />
    <rect x="-4.6" y="-11" width="3.2" height="17" rx="1.6" fill={a} />
    <rect x="0.4" y="-11" width="3.2" height="15" rx="1.6" fill={a} />
    <rect x="5.4" y="-11" width="3.2" height="11" rx="1.6" fill={a} />
    <path d="M0 6 v4" stroke={b} strokeWidth="1.2" />
    <path d="M0 10 l3.4 6 h-6.8 Z" fill={c} />
    <circle cx="-8" cy="-4" r="1" fill="#ffffff" opacity=".8" /><circle cx="2" cy="-2" r="1" fill="#ffffff" opacity=".8" />
  </g>),
  "g-barrel": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18" rx="12" ry="2.4" fill="rgba(0,0,0,.26)" />
    <path d="M-10 -6 h20 q2 12 0 24 h-20 q-2 -12 0 -24 Z" fill={a} />
    <path d="M-10.6 -1 h21.2 M-10.6 11 h21.2" stroke={b} strokeWidth="2.4" />
    <path d="M-4 -6 v24 M4 -6 v24" stroke={b} strokeWidth="1.2" opacity=".55" />
    <ellipse cx="0" cy="-6" rx="10" ry="2.6" fill="#3f6212" />
    <circle cx="-5" cy="-8.4" r="2.8" fill={c} /><circle cx="1" cy="-10" r="3.2" fill={c} /><circle cx="6.4" cy="-8" r="2.5" fill={c} />
    <circle cx="-5" cy="-8.4" r="1.1" fill="#fde68a" /><circle cx="1" cy="-10" r="1.2" fill="#fde68a" />
    <path d="M-9 -4 q-3 -4 -6 -4 M9 -4 q3 -4 6 -4" stroke="#166534" strokeWidth="1.8" fill="none" strokeLinecap="round" />
  </g>),
  "g-moonflower": ({ a, b, c }) => (<g>
    <path d="M0 18 q-1 -12 -6 -18 M0 18 q1 -13 5 -19 M0 18 q0 -8 0 -13" stroke="#166534" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <path d="M-10 17 q5 -4 9 -1 q-4 4 -9 1 Z M2 17 q5 -4 9 -1 q-4 4 -9 1 Z" fill="#15803d" />
    <g transform="translate(-6 -2)"><path d="M0 4 L-4.4 -3.4 a5 6 0 0 1 8.8 0 Z" fill={a} /><path d="M0 4 v-6" stroke={b} strokeWidth="1.2" /><circle cx="0" cy="3.4" r="1.6" fill={c} /></g>
    <g transform="translate(5.4 -4) scale(1.15)"><path d="M0 4 L-4.4 -3.4 a5 6 0 0 1 8.8 0 Z" fill={a} /><path d="M0 4 v-6" stroke={b} strokeWidth="1.2" /><circle cx="0" cy="3.4" r="1.6" fill={c} /></g>
    <g transform="translate(0 -8) scale(.8)"><path d="M0 4 L-4.4 -3.4 a5 6 0 0 1 8.8 0 Z" fill={a} /><circle cx="0" cy="3.4" r="1.6" fill={c} /></g>
    <circle cx="-9" cy="-8" r="1.3" fill={b} opacity=".8" />
  </g>),
};

const CITY_ART2 = {
  "c-menu": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="12" ry="2.2" fill="rgba(0,0,0,.26)" />
    <path d="M0 -14 L11 16.4 h-5.4 L0 -6 L-5.6 16.4 H-11 Z" fill={a} />
    <path d="M0 -14 L11 16.4 h-5.4 L0 -6 Z" fill={b} opacity=".45" />
    <rect x="-6.4" y="-11" width="12.8" height="17" rx="1.4" fill={c} transform="rotate(0)" />
    <path d="M-4 -6.4 h8 M-4 -3 h8 M-4 .4 h5.4" stroke={a} strokeWidth="1.4" strokeLinecap="round" />
    <path d="M0 -9.6 l1 2 2.2.3 -1.6 1.5.4 2.2 -2 -1 -2 1 .4 -2.2 -1.6 -1.5 2.2 -.3 Z" fill="#d97706" transform="translate(0 1.4) scale(.8)" />
  </g>),
  "c-macaron": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="13" ry="2.6" fill="rgba(0,0,0,.14)" />
    <path d="M-13 8.4 h26" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
    <path d="M0 8.4 v6 M-6 16.4 h12" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
    <path d="M0 -12 a5 4 0 0 1 4 6.4 h-8 a5 4 0 0 1 4 -6.4 Z" fill="#f8fafc" opacity=".55" />
    <g><ellipse cx="-6.4" cy="3.4" rx="5" ry="3.6" fill={a} /><path d="M-11 3.4 h10" stroke="#fff" strokeWidth="1.3" strokeDasharray="2 1.8" /></g>
    <g><ellipse cx="6" cy="3.4" rx="5" ry="3.6" fill={b} /><path d="M1.4 3.4 h9.2" stroke="#fff" strokeWidth="1.3" strokeDasharray="2 1.8" /></g>
    <g><ellipse cx="0" cy="-3.4" rx="5.2" ry="3.8" fill={c} /><path d="M-4.8 -3.4 h9.6" stroke="#fff" strokeWidth="1.3" strokeDasharray="2 1.8" /></g>
    <circle cx="0" cy="-9.4" r="2" fill="#e11d48" /><path d="M0 -11 q1.4 -2 3 -2" stroke="#166534" strokeWidth="1.1" fill="none" />
  </g>),
  "c-planter": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="13" ry="2.4" fill="rgba(0,0,0,.26)" />
    <circle cx="0" cy="-6" r="9.6" fill={c} />
    <circle cx="-3.4" cy="-9.4" r="5.4" fill="#4ade80" opacity=".5" />
    <circle cx="4.4" cy="-2" r="4.4" fill="#052e16" opacity=".3" />
    <path d="M-13 2.4 h26 l-2.4 13 a3 3 0 0 1 -3 2.4 H-7.6 A3 3 0 0 1 -10.6 15.4 Z" fill={a} />
    <path d="M-13 2.4 h26" stroke={b} strokeWidth="2.4" />
    <path d="M-8 8.4 h16" stroke={b} strokeWidth="1.4" opacity=".6" />
    <circle cx="-6" cy="-8" r="1.6" fill="#fda4af" /><circle cx="6.4" cy="-10" r="1.6" fill="#fda4af" />
  </g>),
  "c-bench": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18.4" rx="17" ry="2.6" fill="rgba(0,0,0,.28)" />
    <path d="M-16 -11 h32 M-16 -4.6 h32" stroke={a} strokeWidth="3.4" strokeLinecap="round" />
    <path d="M-17 8.6 h34" stroke={a} strokeWidth="4" strokeLinecap="round" />
    <path d="M-14 -13.4 v9 M14 -13.4 v9" stroke={c} strokeWidth="2.4" />
    <path d="M-16 5.4 q-3.4 3.4 -1 7.4 M16 5.4 q3.4 3.4 1 7.4" stroke={c} strokeWidth="2.2" fill="none" />
    <path d="M-12 12.6 L-14 18.4 M12 12.6 L14 18.4" stroke={c} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M-16 -11 h32" stroke={b} strokeWidth="1.2" opacity=".5" strokeLinecap="round" />
  </g>),
  "c-mailbox": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18.4" rx="9" ry="2.2" fill="rgba(0,0,0,.26)" />
    <rect x="-2" y="2" width="4" height="15" fill="#57534e" />
    <path d="M-12 -2 a12 10 0 0 1 24 0 v8 a2.4 2.4 0 0 1 -2.4 2.4 H-9.6 A2.4 2.4 0 0 1 -12 6 Z" fill={a} />
    <path d="M-12 -2 a12 10 0 0 1 24 0" fill="none" stroke={b} strokeWidth="1.8" />
    <rect x="-12" y="1" width="24" height="2.4" fill={b} opacity=".6" />
    <circle cx="7.4" cy="4" r="1.6" fill={c} />
    <path d="M9 -12 v7" stroke={b} strokeWidth="2" strokeLinecap="round" />
    <path d="M9 -12 h6.4 v4.4 H9 Z" fill="#dc2626" />
    <path d="M-8 -4.4 q2 -3.4 5 -4" stroke="#ffffff" strokeWidth="1.6" fill="none" opacity=".6" strokeLinecap="round" />
  </g>),
  "c-hydrant": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="10" ry="2.4" fill="rgba(0,0,0,.26)" />
    <path d="M-5.4 -6 h10.8 v20 a2.4 2.4 0 0 1 -2.4 2.4 h-6 A2.4 2.4 0 0 1 -5.4 14 Z" fill={a} />
    <path d="M-5.4 -6 a5.4 4.6 0 0 1 10.8 0 Z" fill={a} stroke={b} strokeWidth="1.2" />
    <rect x="-1.8" y="-12.4" width="3.6" height="4" rx="1.6" fill={b} />
    <circle cx="0" cy="-13.4" r="1.8" fill={c} />
    <circle cx="-8" cy="2" r="3.4" fill={b} /><circle cx="8" cy="2" r="3.4" fill={b} />
    <circle cx="-8" cy="2" r="1.4" fill={c} /><circle cx="8" cy="2" r="1.4" fill={c} />
    <path d="M-6.4 16.4 h12.8" stroke={b} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M-3 -2 v12" stroke="#ffffff" strokeWidth="1.6" opacity=".45" strokeLinecap="round" />
  </g>),
  "c-taxi": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="15.4" rx="19" ry="2.8" fill="rgba(0,0,0,.28)" />
    <path d="M-18 10.4 v-4.8 a4 4 0 0 1 3.4 -3.9 l4.6 -1 A10 8 0 0 1 -2 -6.4 h6 a10 8 0 0 1 8 7.1 l4.4 1 a4 4 0 0 1 3.4 3.9 v4.8 a2.6 2.6 0 0 1 -2.6 2.6 H-15.4 A2.6 2.6 0 0 1 -18 10.4 Z" fill={a} />
    <path d="M-8.4 0.4 A8 6.4 0 0 1 -2 -5 h1.4 V0.4 Z M3.4 -5 H5 a8 6.4 0 0 1 6.4 5.4 H3.4 Z" fill="#bae6fd" />
    <path d="M-18 6.4 h36" stroke={c} strokeWidth="2.2" strokeDasharray="4 3" />
    <rect x="-4.4" y="-11.4" width="8.8" height="4" rx="1.4" fill={c} />
    <path d="M-2.4 -9.4 h4.8" stroke={b} strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="-11" cy="13" r="4.6" fill={b} /><circle cx="11" cy="13" r="4.6" fill={b} />
    <circle cx="-11" cy="13" r="2" fill="#cbd5e1" /><circle cx="11" cy="13" r="2" fill="#cbd5e1" />
    <circle cx="-16.4" cy="3.4" r="1.7" fill="#fef9c3" /><circle cx="16.4" cy="3.4" r="1.7" fill="#fee2e2" />
  </g>),
  "c-guitar": ({ a, b, c }) => (<g>
    <ellipse cx="-2" cy="17" rx="12" ry="2.4" fill="rgba(0,0,0,.24)" />
    <g transform="rotate(18)">
      <path d="M-2 16 a7.4 6.8 0 1 1 .1 0 M-4.4 4.4 a5.6 5.2 0 1 1 .1 0" fill={a} transform="translate(0 2)" />
      <ellipse cx="-3" cy="13" rx="7.6" ry="6.6" fill={a} />
      <ellipse cx="-4.6" cy="6.4" rx="5.4" ry="4.8" fill={a} />
      <circle cx="-3.8" cy="9.4" r="2.8" fill="#290f02" />
      <path d="M-1.4 3.4 L7.4 -12.4" stroke={b} strokeWidth="3" strokeLinecap="round" />
      <path d="M5.4 -14.4 h6 l1 3.4 h-6 Z" fill={b} />
      <path d="M-2.8 4 L6 -11 M-4.4 4.8 L4.4 -10.2" stroke={c} strokeWidth=".8" opacity=".8" />
      <path d="M-6.4 13.4 h6.8" stroke={c} strokeWidth="1.4" />
    </g>
  </g>),
  "c-dog": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.4" rx="13" ry="2.4" fill="rgba(0,0,0,.26)" />
    <path d="M-12 6 q-6 -2 -5 -9" stroke={a} strokeWidth="3.2" fill="none" strokeLinecap="round" />
    <rect x="-11" y="0" width="21" height="10" rx="5" fill={a} />
    <circle cx="13" cy="-2" r="6.8" fill={a} />
    <path d="M9 -7.6 q-3 -4 -6.4 -3 q1 4 3.6 5.4 Z" fill={b} />
    <path d="M16.4 -8 q3 -2.4 5 0 q-.6 3 -3.4 3.4 Z" fill={b} />
    <circle cx="15" cy="-3" r="1.2" fill="#1c2a1e" />
    <circle cx="19.4" cy="0.4" r="1.7" fill="#1c2a1e" />
    <path d="M-7 10 v6 M6 10 v6" stroke={a} strokeWidth="3.4" strokeLinecap="round" />
    <path d="M7.4 1.4 l4.4 2 -1 3.4 -4.6 -2 Z" fill={c} />
  </g>),
  "c-cart": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.4" rx="16" ry="2.6" fill="rgba(0,0,0,.26)" />
    <path d="M0 -4 V-13" stroke={c} strokeWidth="2" />
    <path d="M-15 -12.4 a15 6 0 0 1 30 0 Z" fill={a} />
    <path d="M-15 -12.4 a15 6 0 0 1 7.5 -5.2 V-12.4 Z M0 -17.6 a15 6 0 0 1 7.5 5.2 H0 Z" fill={b} opacity=".85" />
    <rect x="-13" y="-3" width="26" height="13" rx="1.6" fill={c} />
    <rect x="-13" y="-3" width="26" height="3" fill={b} opacity=".5" />
    <rect x="-9" y="2" width="4.6" height="6" fill="#f59e0b" /><rect x="-2.4" y="2" width="4.6" height="6" fill="#dc2626" /><rect x="4.2" y="2" width="4.6" height="6" fill="#38bdf8" />
    <circle cx="-8" cy="14.4" r="3.6" fill="#1f2937" /><circle cx="9" cy="14.4" r="3.6" fill="#1f2937" />
    <path d="M13 4.4 h5" stroke={c} strokeWidth="2.2" strokeLinecap="round" />
  </g>),
  "c-stringlights": ({ a, b, c }) => (<g>
    <path d="M-19 -8 Q0 4 19 -8" stroke="#1f2937" strokeWidth="1.4" fill="none" />
    {[-14, -7, 0, 7, 14].map((x, i) => {
      const y = -8 + (1 - Math.pow(x / 19, 2)) * 8.4;
      return (<g key={x} transform={`translate(${x} ${y})`}>
        <path d="M0 0 v2" stroke="#1f2937" strokeWidth="1.2" />
        <circle cx="0" cy="4.4" r="2.6" fill={i % 2 ? b : a} />
        <circle cx="0" cy="4.4" r="4.6" fill={i % 2 ? b : a} opacity=".22" />
        <circle cx="-.8" cy="3.6" r=".8" fill={c} />
      </g>);
    })}
  </g>),
  "c-kite": ({ a, b, c }) => (<g>
    <path d="M0 -16 L9 0 L0 16 L-9 0 Z" fill={a} />
    <path d="M0 -16 L9 0 L0 0 Z" fill={b} opacity=".55" />
    <path d="M0 -16 V16 M-9 0 H9" stroke={c} strokeWidth="1.1" opacity=".8" />
    <path d="M0 16 q-4 5 0 8 q4 3 0 7" stroke={b} strokeWidth="1.2" fill="none" />
    <path d="M-1.4 21.4 l3 1.6 -3 1.6 Z M-1 27 l3 1.6 -3 1.6 Z" fill={c} />
  </g>),
  "c-neon": ({ a, b, c }) => (<g>
    <rect x="-11" y="-13" width="22" height="24" rx="3" fill="#1e1b2e" />
    <rect x="-11" y="-13" width="22" height="24" rx="3" fill="none" stroke={b} strokeWidth="1.4" opacity=".7" />
    <path d="M0 -8.4 l2.2 4.6 5 .7 -3.6 3.5 1 5 L0 6.4 l-4.6 2.4 1 -5 -3.6 -3.5 5 -.7 Z" fill="none" stroke={a} strokeWidth="2" strokeLinejoin="round" />
    <path d="M0 -8.4 l2.2 4.6 5 .7 -3.6 3.5 1 5 L0 6.4 l-4.6 2.4 1 -5 -3.6 -3.5 5 -.7 Z" fill="none" stroke={a} strokeWidth="4.6" opacity=".28" strokeLinejoin="round" />
    <circle cx="0" cy="1" r="1.2" fill={c} />
  </g>),
  "c-crate": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.4" rx="13" ry="2.4" fill="rgba(0,0,0,.26)" />
    <path d="M-12 -2 h24 v16 a2.4 2.4 0 0 1 -2.4 2.4 H-9.6 A2.4 2.4 0 0 1 -12 14 Z" fill={a} />
    <path d="M-12 4.4 h24 M-12 10.4 h24" stroke={b} strokeWidth="1.8" />
    <path d="M-9.4 -2 v18.4 M9.4 -2 v18.4" stroke={b} strokeWidth="1.6" />
    <g transform="translate(-5.4 -3) rotate(-7)"><rect x="-2.6" y="-9" width="5.2" height="11" fill={c} /><rect x="-2.6" y="-9" width="5.2" height="2.4" fill={b} opacity=".5" /></g>
    <g transform="translate(1 -3.6) rotate(4)"><rect x="-2.6" y="-9" width="5.2" height="11" fill={b} /><rect x="-2.6" y="-9" width="5.2" height="2.4" fill={c} opacity=".6" /></g>
    <g transform="translate(7 -3) rotate(11)"><rect x="-2.4" y="-8" width="4.8" height="10" fill={c} opacity=".85" /></g>
  </g>),
  "c-drone": ({ a, b, c }) => (<g>
    <rect x="-7" y="-3" width="14" height="8" rx="3" fill={a} />
    <rect x="-7" y="-3" width="14" height="8" rx="3" fill={b} opacity=".3" />
    <path d="M-6 -3 L-13 -8 M6 -3 L13 -8 M-6 4 L-12 8 M6 4 L12 8" stroke={b} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M-17 -9.4 h8 M5 -9.4 h8 M-16 9.4 h8 M4 9.4 h8" stroke={b} strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="0" cy="1" r="2.2" fill={b} /><circle cx="0" cy="1" r="1.1" fill="#7dd3fc" />
    <rect x="-3.4" y="6" width="6.8" height="5.4" rx="1" fill={c} />
  </g>),
  "c-seagull": ({ a, b, c }) => (<g>
    <path d="M-2 -1 Q-12 -10 -19 -8 Q-11 -2 -4 2 Z" fill={a} />
    <path d="M2 -1 Q12 -11 19 -9 Q11 -2 4 2 Z" fill={a} />
    <path d="M-2 -1 Q-12 -10 -19 -8 Q-11 -2 -4 2 Z" fill={b} opacity=".25" />
    <ellipse cx="0" cy="2" rx="6.4" ry="3.6" fill={a} />
    <circle cx="6.4" cy="-0.6" r="2.6" fill={a} />
    <path d="M8.8 -0.8 L13 0.2 L8.8 1.4 Z" fill={c} />
    <circle cx="7" cy="-1.2" r="0.8" fill="#0f172a" />
    <path d="M-5 4.6 q-3 2 -6 1.6 M5 4.6 q3 2 6 1.6" stroke={b} strokeWidth="1.2" fill="none" />
  </g>),
};

const COUNTRY_ART2 = {
  "f-beehive": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="12" ry="2.4" fill="rgba(0,0,0,.24)" />
    <path d="M-11 16.4 v-24 a2 2 0 0 1 2 -2 h18 a2 2 0 0 1 2 2 v24 Z" fill={a} transform="translate(0 8)" />
    <path d="M-11 1.4 h22 M-11 8.4 h22" stroke={b} strokeWidth="1.8" />
    <path d="M-13 -8.6 h26 l-3 -4.4 H-10 Z" fill={b} />
    <rect x="-4" y="11.4" width="8" height="3.4" rx="1.6" fill={b} />
    <path d="M-7 -3.4 a7 5 0 0 1 4 -4" stroke="#ffffff" strokeWidth="1.5" fill="none" opacity=".5" strokeLinecap="round" />
    <g fill={c}><ellipse cx="-13" cy="-13" rx="1.7" ry="1.3" /><ellipse cx="12" cy="-6" rx="1.7" ry="1.3" /><ellipse cx="9" cy="-15" rx="1.5" ry="1.1" /></g>
    <path d="M-15 -14 q2 -2 4 0 M10 -7 q2 -2 4 0" stroke={b} strokeWidth=".9" fill="none" opacity=".7" />
  </g>),
  "f-windmill": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18.4" rx="10" ry="2.2" fill="rgba(0,0,0,.24)" />
    <path d="M-3.4 18 L-1.6 -6 h3.2 L3.4 18 Z" fill={a} />
    <path d="M-8 18 h16" stroke={b} strokeWidth="2.2" strokeLinecap="round" />
    <path d="M-2.4 6 h4.8 M-2.8 12 h5.6" stroke={b} strokeWidth="1.3" />
    <g transform="translate(0 -8)">
      {[0, 90, 180, 270].map((deg) => (<path key={deg} d="M0 0 L3.4 -11.4 a1.6 1.6 0 0 1 3 .8 L2.4 0 Z" fill={c} stroke={b} strokeWidth=".9" transform={`rotate(${deg})`} />))}
      <circle cx="0" cy="0" r="2.4" fill={b} />
    </g>
    <path d="M1.6 -8 L9 -13" stroke={b} strokeWidth="1.6" strokeLinecap="round" />
    <path d="M9 -13 l4 1 -3.4 2.6 Z" fill={c} />
  </g>),
  "f-pumpkins": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="16" ry="2.8" fill="rgba(0,0,0,.24)" />
    <ellipse cx="-8" cy="9" rx="8.4" ry="7" fill={a} />
    <ellipse cx="8.4" cy="10" rx="7.4" ry="6" fill={a} />
    <ellipse cx="0" cy="3.4" rx="7.8" ry="6.4" fill={a} />
    <path d="M-8 2.4 v13 M-12.4 4.4 q1.4 5 0 10 M8.4 4.4 v11 M12.6 6 q-1 4 0 8 M0 -2.4 v11 M-4 -2 v10.4 M4 -2 v10.4" stroke={b} strokeWidth="1.3" fill="none" opacity=".65" />
    <path d="M-8 1.4 q0 -3 2.4 -3.6 M0 -3.6 q0 -3 2.4 -3.6 M8.4 3.4 q0 -3 2.4 -3.4" stroke={c} strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M-14 15.4 q4 -2.4 7 0 M10 16 q3 -2 6 0" stroke={c} strokeWidth="1.7" fill="none" strokeLinecap="round" />
  </g>),
  "f-corn": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="11" ry="2.2" fill="rgba(0,0,0,.22)" />
    <path d="M-3 17.6 C-4 -2 -7 -10 -11 -15 M3 17.6 C4 -2 7 -10 11 -15 M0 17.6 V-16" stroke={c} strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <path d="M-8 -4 q-5 -4 -9 -3 q3 5 9 3 Z M8 -4 q5 -4 9 -3 q-3 5 -9 3 Z M-6 5 q-6 -2 -9 1 q4 4 9 -1 Z M6 5 q6 -2 9 1 q-4 4 -9 -1 Z" fill={c} />
    <g transform="translate(-4.4 2) rotate(-9)"><rect x="-2.8" y="-7" width="5.6" height="13" rx="2.8" fill={a} /><path d="M-2.8 -3.4 h5.6 M-2.8 0 h5.6 M-2.8 3.4 h5.6" stroke={b} strokeWidth=".9" opacity=".7" /><path d="M-2.8 5.4 q2.8 3 5.6 0 l-1 4 a3.4 3 0 0 1 -3.6 0 Z" fill={c} /></g>
    <g transform="translate(4.6 0) rotate(8)"><rect x="-2.8" y="-7" width="5.6" height="13" rx="2.8" fill={a} /><path d="M-2.8 -3.4 h5.6 M-2.8 0 h5.6 M-2.8 3.4 h5.6" stroke={b} strokeWidth=".9" opacity=".7" /><path d="M-2.8 5.4 q2.8 3 5.6 0 l-1 4 a3.4 3 0 0 1 -3.6 0 Z" fill={c} /></g>
    <path d="M-7 13.4 h14" stroke={b} strokeWidth="2.6" strokeLinecap="round" />
  </g>),
  "f-goat": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.4" rx="14" ry="2.4" fill="rgba(0,0,0,.24)" />
    <path d="M-13 4 q-4 -3 -3 -7" stroke={a} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    <rect x="-12" y="-1" width="22" height="11" rx="5.4" fill={a} />
    <path d="M-9 1.4 a4 3.4 0 0 1 5 1 M2 6.4 a4.4 3.6 0 0 1 5.4.6" stroke={b} strokeWidth="1.3" fill="none" opacity=".55" />
    <circle cx="13.4" cy="-3" r="6.4" fill={a} />
    <path d="M9.4 -7.4 q-3.4 -4.4 -1 -7.4 M16 -8.4 q4 -3.4 6.4 -1" stroke={b} strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M11 -8.8 l-2.4 -3.4 M18.4 -8.8 l2.4 -3.4" stroke={a} strokeWidth="2.2" strokeLinecap="round" />
    <ellipse cx="17" cy="-1.4" rx="2.6" ry="2" fill={b} opacity=".5" />
    <circle cx="14.6" cy="-4" r="1.1" fill="#1c1917" />
    <path d="M12.4 2.6 q.6 3.4 2.6 4.4" stroke={a} strokeWidth="2.2" fill="none" />
    <path d="M-8 10 v6.4 M6 10 v6.4" stroke={a} strokeWidth="3.2" strokeLinecap="round" />
    <path d="M5.4 0.4 h5.4" stroke={c} strokeWidth="2.6" />
    <circle cx="8" cy="3.4" r="1.4" fill={c} />
  </g>),
  "f-pig": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="15" ry="2.6" fill="rgba(0,0,0,.22)" />
    <path d="M-14 2 q-4.4 -1 -4 -5 q.2 -3 3 -3" stroke={a} strokeWidth="2" fill="none" strokeLinecap="round" />
    <ellipse cx="-1" cy="5" rx="13.4" ry="9.4" fill={a} />
    <circle cx="12" cy="1" r="7" fill={a} />
    <path d="M8 -4.6 l-1 -4 3.6 1.6 Z M15.4 -5.4 l2 -3.4 1.6 3.8 Z" fill={a} stroke={b} strokeWidth="1" />
    <ellipse cx="15.4" cy="2.4" rx="3.4" ry="2.8" fill={b} />
    <circle cx="14.4" cy="2.4" r=".8" fill="#7f1d1d" /><circle cx="16.6" cy="2.4" r=".8" fill="#7f1d1d" />
    <circle cx="10.4" cy="-1.4" r="1.1" fill="#1c1917" />
    <path d="M-8 12.4 v3.4 M6 12.4 v3.4" stroke={b} strokeWidth="3" strokeLinecap="round" />
    <ellipse cx="-8" cy="10" rx="4" ry="3" fill={c} opacity=".5" />
    <path d="M-13 8.4 q-2 4 1 6" stroke={b} strokeWidth="1.4" fill="none" opacity=".6" />
  </g>),
  "f-mailbox": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18.4" rx="9" ry="2.2" fill="rgba(0,0,0,.24)" />
    <rect x="-2" y="0" width="4" height="17" fill="#713f12" />
    <path d="M-13 -4 a13 10.4 0 0 1 26 0 v6 a2.4 2.4 0 0 1 -2.4 2.4 H-10.6 A2.4 2.4 0 0 1 -13 2 Z" fill={a} />
    <path d="M-13 -4 a13 10.4 0 0 1 26 0" fill="none" stroke={b} strokeWidth="1.8" />
    <rect x="-13" y="-1" width="26" height="2.4" fill={b} opacity=".55" />
    <path d="M10.4 -13.4 v8" stroke={b} strokeWidth="2" strokeLinecap="round" />
    <path d="M10.4 -13.4 h6.8 v4.6 h-6.8 Z" fill={c} />
    <rect x="-7" y="4.4" width="9" height="3" rx="1" fill="#f8fafc" opacity=".85" transform="rotate(-4)" />
    <circle cx="6" cy="3.4" r="1.4" fill={c} />
  </g>),
  "f-clothesline": ({ a, b, c }) => (<g>
    <ellipse cx="-13" cy="18.4" rx="5" ry="1.8" fill="rgba(0,0,0,.22)" />
    <ellipse cx="13" cy="18.4" rx="5" ry="1.8" fill="rgba(0,0,0,.22)" />
    <path d="M-13 -14 V18 M13 -14 V18 M-17 -14 h8 M9 -14 h8" stroke="#713f12" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M-13 -12.4 Q0 -8 13 -12.4" stroke="#57534e" strokeWidth="1.3" fill="none" />
    <g transform="translate(-6.4 -10.6)"><path d="M-3.4 0 h6.8 l1.4 3.4 -2 1 v7.4 h-4 V4.4 l-2 -1 Z" fill={a} /><path d="M-4.8 3.4 L-6.8 1 M4.8 3.4 L6.8 1" stroke={a} strokeWidth="2" strokeLinecap="round" /></g>
    <g transform="translate(6 -9.8) scale(.9)"><path d="M-3.4 0 h6.8 l1.4 3.4 -2 1 v7.4 h-4 V4.4 l-2 -1 Z" fill={b} /><path d="M-4.8 3.4 L-6.8 1 M4.8 3.4 L6.8 1" stroke={b} strokeWidth="2" strokeLinecap="round" /></g>
    <rect x="-1.6" y="-12.6" width="3.2" height="6.4" rx="1" fill={c} transform="rotate(6)" />
  </g>),
  "f-bird": ({ a, b, c }) => (<g>
    <path d="M-14 12 q10 -3 24 -1" stroke="#713f12" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <path d="M6 9.4 q2 -4 6 -5 M-8 10.6 q-1 -4 -4 -6" stroke="#166534" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <ellipse cx="0" cy="1" rx="8" ry="6.4" fill={a} />
    <path d="M-7 3.4 a8 6.4 0 0 0 13 2.4 q-6 1.4 -13 -2.4 Z" fill={b} opacity=".45" />
    <circle cx="7.4" cy="-3.4" r="4.4" fill={a} />
    <path d="M6 -7.4 q1.4 -3.4 4 -3.4 q-.4 3 -2.4 4 Z" fill={b} />
    <path d="M11.2 -3 L15 -1.8 L11.2 -0.4 Z" fill={c} />
    <circle cx="8.2" cy="-3.8" r=".9" fill="#1c1917" />
    <path d="M-7.4 -1 q-3.4 -3 -3 -6.4 M-6.4 3.4 q-3.4 1 -4 4" stroke={b} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <path d="M-1 7 v3.4 M4 7 v3.4" stroke={c} strokeWidth="1.2" strokeLinecap="round" />
  </g>),
  "f-bee": ({ a, b, c }) => (<g>
    <ellipse cx="-3" cy="-6" rx="6" ry="4" fill={c} opacity=".75" transform="rotate(-28 -3 -6)" />
    <ellipse cx="4" cy="-6.4" rx="5" ry="3.4" fill={c} opacity=".6" transform="rotate(24 4 -6.4)" />
    <ellipse cx="0" cy="2" rx="9.4" ry="7" fill={a} />
    <path d="M-3.4 -4.2 v12 M2.6 -4.8 v13.4" stroke={b} strokeWidth="3" />
    <circle cx="9" cy="0" r="2.6" fill={b} />
    <path d="M-9 3.4 l-3 1.4 3 1.6" fill={b} />
    <path d="M-13 10 q3 2 6 0 M8 11 q3 2 6 0" stroke={b} strokeWidth=".9" fill="none" strokeDasharray="2 2" opacity=".6" />
  </g>),
  "f-pump": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18" rx="11" ry="2.4" fill="rgba(0,0,0,.24)" />
    <path d="M-3.4 -8 h6.8 V14 a2 2 0 0 1 -2 2 h-2.8 a2 2 0 0 1 -2 -2 Z" fill={a} />
    <path d="M-3.4 -8 a3.4 3 0 0 1 6.8 0 Z" fill={a} stroke={b} strokeWidth="1.2" />
    <circle cx="0" cy="-11" r="2.2" fill={b} />
    <path d="M3.4 -4 h6 a3 3 0 0 1 3 3 v2.4" fill="none" stroke={a} strokeWidth="3" />
    <path d="M12.4 1.4 v3" stroke={b} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M-3 -6 L-13 -13.4" stroke={a} strokeWidth="3" strokeLinecap="round" />
    <circle cx="-14" cy="-14" r="2" fill={b} />
    <path d="M-7 16 h14" stroke={b} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M12.4 6.4 q1.6 3 0 5.4" stroke={c} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <path d="M-1 -3.4 v14" stroke="#ffffff" strokeWidth="1.4" opacity=".4" strokeLinecap="round" />
  </g>),
  "f-lantern": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="9" ry="2.2" fill="rgba(0,0,0,.24)" />
    <path d="M-4.4 -12.4 a4.4 4 0 0 1 8.8 0" fill="none" stroke={b} strokeWidth="1.8" />
    <path d="M-6 -12 h12 l1.6 3.4 H-7.6 Z" fill={b} />
    <rect x="-6.4" y="-8.6" width="12.8" height="19" rx="2" fill={a} />
    <rect x="-6.4" y="-8.6" width="12.8" height="19" rx="2" fill="none" stroke={b} strokeWidth="1.6" />
    <ellipse cx="0" cy="1" rx="3.6" ry="5.4" fill={c} />
    <ellipse cx="0" cy="2.4" rx="1.8" ry="2.8" fill="#fff7d6" />
    <circle cx="0" cy="1" r="8.6" fill={c} opacity=".18" />
    <rect x="-7.6" y="10.4" width="15.2" height="3" rx="1.4" fill={b} />
  </g>),
  "f-wagon": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="17" ry="2.6" fill="rgba(0,0,0,.24)" />
    <path d="M-15 -3.4 h30 l-2.6 9.4 a3.4 3.4 0 0 1 -3.3 2.4 H-9.1 A3.4 3.4 0 0 1 -12.4 6 Z" fill={a} />
    <path d="M-15 -3.4 h30 M-13.8 2.4 h27.6" stroke={b} strokeWidth="1.7" />
    <path d="M-9 -3.4 q2 -5.4 8 -5 q7.4.4 9 5 Z" fill="#eab308" opacity=".8" />
    <circle cx="-9" cy="12.4" r="5.4" fill={b} /><circle cx="10" cy="12.4" r="5.4" fill={b} />
    <circle cx="-9" cy="12.4" r="2" fill={c} /><circle cx="10" cy="12.4" r="2" fill={c} />
    <path d="M15 2.4 L21 -2.4" stroke={b} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M-6 -8 q3 -2 6 0" stroke="#a16207" strokeWidth="1.4" fill="none" />
  </g>),
  "f-pie": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="12.4" rx="14" ry="3" fill="rgba(0,0,0,.16)" />
    <path d="M-13 6.4 h26 l-2.4 5.4 a3 3 0 0 1 -2.8 1.8 h-15.6 A3 3 0 0 1 -10.6 11.8 Z" fill="#cbd5e1" />
    <ellipse cx="0" cy="6.4" rx="13" ry="3.6" fill={a} />
    <path d="M-9 5.4 l6 -1.6 M-3 7.4 L3 3.8 M3 7.4 l6 -1.6 M-9 7.6 l6 1.4 M-3 5.2 L3 9 M3 5.2 l6 1.4" stroke={b} strokeWidth="1.7" strokeLinecap="round" />
    <circle cx="0" cy="5.4" r="1.7" fill={c} />
    <path d="M-3 -3.4 q1.8 -2.8 0 -5.6 M3.4 -3.4 q1.8 -2.8 0 -5.6" stroke="#94a3b8" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity=".8" />
  </g>),
  "f-butterfly": ({ a, b, c }) => (<g>
    <path d="M-1.6 -2 Q-13 -13 -15 -5 Q-16 2 -6 2 Q-13 4 -11 10 Q-9 15 -2 6 Z" fill={a} />
    <path d="M1.6 -2 Q13 -13 15 -5 Q16 2 6 2 Q13 4 11 10 Q9 15 2 6 Z" fill={a} />
    <path d="M-1.6 -2 Q-13 -13 -15 -5 Q-16 2 -6 2 Q-13 4 -11 10 Q-9 15 -2 6 Z" fill={b} opacity=".35" />
    <ellipse cx="0" cy="1" rx="1.7" ry="6.4" fill={b} />
    <circle cx="0" cy="-5.6" r="1.9" fill={b} />
    <path d="M-0.8 -7 q-3 -3 -5 -3 M0.8 -7 q3 -3 5 -3" stroke={b} strokeWidth="1.1" fill="none" />
    <circle cx="-8" cy="-5" r="1.5" fill={c} /><circle cx="8" cy="-5" r="1.5" fill={c} /><circle cx="-6.4" cy="8" r="1.2" fill={c} /><circle cx="6.4" cy="8" r="1.2" fill={c} />
  </g>),
  "f-kite": ({ a, b, c }) => (<g>
    <path d="M0 -16 L9 0 L0 16 L-9 0 Z" fill={a} />
    <path d="M0 -16 L9 0 L0 0 Z" fill={b} opacity=".5" />
    <path d="M0 -16 V16 M-9 0 H9" stroke={c} strokeWidth="1.1" opacity=".85" />
    <path d="M0 16 q-4 5 0 8 q4 3 0 7" stroke={b} strokeWidth="1.2" fill="none" />
    <path d="M-1.4 21.4 l3 1.6 -3 1.6 Z M-1 27 l3 1.6 -3 1.6 Z" fill={c} />
  </g>),
};

const GYM_ART2 = {
  "y-scoreboard": ({ a, b, c }) => (<g>
    <path d="M-9 -18 v4 M9 -18 v4" stroke="#475569" strokeWidth="1.8" />
    <rect x="-16" y="-14" width="32" height="21" rx="2.4" fill={a} />
    <rect x="-16" y="-14" width="32" height="21" rx="2.4" fill="none" stroke={c} strokeWidth="1.2" opacity=".6" />
    <rect x="-13.4" y="-10.4" width="11" height="8" fill="#020617" />
    <rect x="2.4" y="-10.4" width="11" height="8" fill="#020617" />
    <text x="-7.9" y="-4" textAnchor="middle" fontSize="7.4" fontWeight="900" fill={b} fontFamily="inherit">24</text>
    <text x="7.9" y="-4" textAnchor="middle" fontSize="7.4" fontWeight="900" fill={b} fontFamily="inherit">18</text>
    <path d="M-13 1.4 h26" stroke={c} strokeWidth="1" opacity=".6" />
    <circle cx="-8" cy="4.4" r="1.3" fill={b} /><circle cx="0" cy="4.4" r="1.3" fill={c} /><circle cx="8" cy="4.4" r="1.3" fill={b} />
  </g>),
  "y-bench": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="15.4" rx="17" ry="2.4" fill="rgba(0,0,0,.24)" />
    <rect x="-17" y="-3" width="34" height="4.6" rx="2" fill={a} />
    <path d="M-17 -0.7 h34" stroke={b} strokeWidth="1.2" opacity=".6" />
    <path d="M-12 1.6 L-13.4 14 M12 1.6 L13.4 14 M-13.4 14 h6 M7.4 14 h6" stroke={c} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M-13.4 8.4 h5.4 M8 8.4 h5.4" stroke={c} strokeWidth="1.8" />
    <rect x="-6" y="-8.4" width="11" height="5.4" rx="2" fill={b} transform="rotate(-4)" />
  </g>),
  "y-towels": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="14.4" rx="13" ry="2.4" fill="rgba(0,0,0,.2)" />
    <rect x="-12" y="6.4" width="24" height="7" rx="3" fill={a} />
    <rect x="-11" y="-0.6" width="22" height="7" rx="3" fill={b} />
    <rect x="-12" y="-7.6" width="24" height="7" rx="3" fill={c} />
    <path d="M-12 3.4 h24 M-11 -4 h22" stroke="rgba(0,0,0,.13)" strokeWidth="1.4" />
    <path d="M7 -7.6 v7 M8 6.4 v7" stroke="rgba(0,0,0,.13)" strokeWidth="1.4" />
    <path d="M-9 -11 q3 -2.4 6 0" stroke={c} strokeWidth="1.6" fill="none" strokeLinecap="round" />
  </g>),
  "y-duffel": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="13.4" rx="15" ry="2.6" fill="rgba(0,0,0,.24)" />
    <path d="M-14 2.4 a14 9 0 0 1 28 0 v6.4 a4 4 0 0 1 -4 4 H-10 a4 4 0 0 1 -4 -4 Z" fill={a} />
    <path d="M-14 2.4 a14 9 0 0 1 28 0" fill="none" stroke={b} strokeWidth="1.6" />
    <path d="M-8 -5.4 a8 6 0 0 1 16 0" fill="none" stroke={b} strokeWidth="2.4" />
    <path d="M-14 7.4 h28" stroke={b} strokeWidth="1.8" />
    <rect x="-3" y="4.4" width="6" height="4.4" rx="1.2" fill={c} />
    <path d="M-11 -2.4 q-2 6 0 11 M11 -2.4 q2 6 0 11" stroke={b} strokeWidth="1.6" fill="none" opacity=".7" />
  </g>),
  "y-fan": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="8" ry="2" fill="rgba(0,0,0,.24)" />
    <path d="M0 4 V14" stroke={b} strokeWidth="2.6" />
    <path d="M-6 17.6 h12" stroke={b} strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="0" cy="-6" r="11" fill={a} opacity=".28" />
    <circle cx="0" cy="-6" r="11" fill="none" stroke={b} strokeWidth="1.6" />
    <path d="M0 -6 L0 -15 a4.6 4.6 0 0 1 6 3.4 Z M0 -6 L8.6 -1.4 a4.6 4.6 0 0 1 -4.4 4.6 Z M0 -6 L-8.6 -1.4 a4.6 4.6 0 0 0 4.4 4.6 Z" fill={a} />
    <circle cx="0" cy="-6" r="2.4" fill={b} />
    <circle cx="0" cy="-6" r="8.4" fill="none" stroke={c} strokeWidth=".9" opacity=".8" />
    <circle cx="0" cy="-6" r="5.6" fill="none" stroke={c} strokeWidth=".8" opacity=".6" />
  </g>),
  "y-racket": ({ a, b, c }) => (<g>
    <g transform="rotate(24)">
      <ellipse cx="0" cy="-6" rx="9.4" ry="11.4" fill={c} opacity=".28" />
      <ellipse cx="0" cy="-6" rx="9.4" ry="11.4" fill="none" stroke={a} strokeWidth="2.6" />
      <path d="M-6 -14.4 v16.8 M0 -17 v22 M6 -14.4 v16.8 M-8.4 -9.4 h16.8 M-9 -3.4 h18 M-8.4 2.6 h16.8" stroke={c} strokeWidth=".9" opacity=".9" />
      <path d="M-2 4.6 L-1.4 10 M2 4.6 L1.4 10" stroke={a} strokeWidth="2.2" />
      <rect x="-2" y="10" width="4" height="9" rx="1.8" fill={b} />
      <path d="M-2 13 h4 M-2 16 h4" stroke={a} strokeWidth="1" />
    </g>
    <circle cx="11" cy="12" r="3.4" fill="#bef264" stroke="#65a30d" strokeWidth="1" />
    <path d="M8.6 10.4 a4 4 0 0 1 0 3.4" stroke="#f8fafc" strokeWidth="1" fill="none" />
  </g>),
  "y-soccer": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="11" ry="2.4" fill="rgba(0,0,0,.22)" />
    <circle cx="0" cy="2" r="13.6" fill={a} />
    <path d="M0 -4.4 l4.6 3.4 -1.8 5.4 h-5.6 L-4.6 -1 Z" fill={b} />
    <path d="M0 -11.6 v7.2 M9.8 -8.4 L4.6 -1 M12.4 4.4 L6.8 4.4 M5.4 13.8 L2.8 4.4 M-5.4 13.8 L-2.8 4.4 M-12.4 4.4 h5.6 M-9.8 -8.4 L-4.6 -1" stroke={b} strokeWidth="1.3" />
    <path d="M7.4 -11.4 a13.6 13.6 0 0 1 4.4 5.4 l-4 1.4 -2.4 -4.4 Z M-11 8.4 a13.6 13.6 0 0 0 4.4 4.6 l1.4 -4.4 -3.4 -2.8 Z" fill={b} opacity=".85" />
    <ellipse cx="-4.6" cy="-5.4" rx="3.4" ry="2.2" fill="#ffffff" opacity=".55" />
  </g>),
  "y-glove": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="12" ry="2.4" fill="rgba(0,0,0,.24)" />
    <path d="M-9 14.4 q-3 -12 1 -19.4 q1.4 -2.6 3.4 -1.4 q1.8 1 1.4 4 q2 -3.4 4 -2.4 q1.8 1 1 4.4 q2.2 -2.6 3.8 -1.2 q1.6 1.4.6 4.6 q6 1 6.4 7.4 q.4 7.4 -6 10.6 q-7 3.4 -14.4 1.4 q-3.6 -1 -4.4 -4 Z" fill={a} />
    <path d="M-4 -4.4 q1 6 5 9 M2 -5.4 q1 6.4 5.4 9.4" stroke={b} strokeWidth="1.4" fill="none" opacity=".7" />
    <path d="M-7.4 12.4 q7 3 14.4 0" stroke={b} strokeWidth="1.6" fill="none" />
    <path d="M-6 8.4 l3 -2 M-2 10.4 l3 -2 M2 11.4 l3 -2" stroke={c} strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="9.4" cy="-9.4" r="4.6" fill="#f8fafc" stroke="#dc2626" strokeWidth="1.1" />
    <path d="M6 -11.4 a5.4 5.4 0 0 1 6.8 0 M6 -7.4 a5.4 5.4 0 0 0 6.8 0" stroke="#dc2626" strokeWidth=".9" fill="none" />
  </g>),
  "y-yogamat": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17" rx="10" ry="2.2" fill="rgba(0,0,0,.22)" />
    <g transform="rotate(14)">
      <rect x="-5.4" y="-15" width="10.8" height="30" rx="5.4" fill={a} />
      <ellipse cx="0" cy="-15" rx="5.4" ry="2.8" fill={b} />
      <ellipse cx="0" cy="-15" rx="2.8" ry="1.4" fill={a} />
      <path d="M-5.4 -4 h10.8 M-5.4 6 h10.8" stroke={b} strokeWidth="1.2" opacity=".55" />
      <path d="M-7.4 -2 L7.4 4" stroke={c} strokeWidth="2.4" />
      <rect x="4.4" y="1.4" width="4" height="3" rx="1" fill={c} />
    </g>
  </g>),
  "y-cooler": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="10" ry="2.2" fill="rgba(0,0,0,.22)" />
    <path d="M-6.4 1.4 h12.8 L8 16.4 a2.4 2.4 0 0 1 -2.4 2 H-5.6 A2.4 2.4 0 0 1 -8 16.4 Z" fill={a} />
    <path d="M-4.4 -12.4 h8.8 q2 6.4 1.4 13.8 H-5.8 q-.6 -7.4 1.4 -13.8 Z" fill={c} opacity=".8" />
    <rect x="-3" y="-15.4" width="6" height="3.4" rx="1.6" fill={b} />
    <path d="M-5.8 -6.4 h11.6" stroke={b} strokeWidth="1.2" opacity=".6" />
    <rect x="-2" y="6.4" width="4" height="4.6" rx="1" fill={b} />
    <circle cx="0" cy="13.4" r="1.1" fill={b} />
    <path d="M4 4.4 h3.4" stroke={b} strokeWidth="1.6" strokeLinecap="round" />
  </g>),
  "y-pompom": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="13" ry="2.4" fill="rgba(0,0,0,.18)" />
    <g transform="translate(-6 2) rotate(-14)">
      {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((deg) => (<path key={deg} d="M0 0 L1.8 -11.4 h-3.6 Z" fill={deg % 80 ? a : c} transform={`rotate(${deg})`} />))}
      <rect x="-1.8" y="0" width="3.6" height="8" rx="1.6" fill={b} transform="rotate(90)" />
    </g>
    <g transform="translate(7 0) rotate(12)">
      {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((deg) => (<path key={deg} d="M0 0 L1.8 -11.4 h-3.6 Z" fill={deg % 80 ? c : a} transform={`rotate(${deg})`} />))}
      <rect x="-1.8" y="0" width="3.6" height="8" rx="1.6" fill={b} transform="rotate(90)" />
    </g>
  </g>),
  "y-firstaid": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="15.4" rx="13" ry="2.4" fill="rgba(0,0,0,.2)" />
    <path d="M-5 -9.4 a5 4.4 0 0 1 10 0" fill="none" stroke={b} strokeWidth="2.4" />
    <rect x="-13" y="-8" width="26" height="21" rx="2.6" fill={a} />
    <rect x="-13" y="-8" width="26" height="21" rx="2.6" fill="none" stroke={b} strokeWidth="1.4" opacity=".55" />
    <path d="M-13 -1.4 h26" stroke={b} strokeWidth="1.2" opacity=".4" />
    <path d="M-2.2 -4.4 h4.4 v3.4 h3.4 v4.4 H2.2 v3.4 H-2.2 V3.4 H-5.6 V-1 h3.4 Z" fill={c} transform="translate(0 1.4)" />
    <rect x="-3" y="-2.4" width="6" height="3.4" rx="1.2" fill={b} />
  </g>),
  "y-hurdle": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="15" ry="2.2" fill="rgba(0,0,0,.22)" />
    <rect x="-15" y="-9" width="30" height="5.4" rx="1.6" fill={a} />
    <path d="M-15 -6.3 h7.5 M-3.7 -6.3 h7.5 M3.7 -6.3 h7.5" stroke={b} strokeWidth="5.4" />
    <path d="M-11 -3.6 L-14 16.4 M11 -3.6 L14 16.4 M-11 -3.6 L-8 16.4 M11 -3.6 L8 16.4" stroke={c} strokeWidth="2" strokeLinecap="round" />
    <path d="M-14 16.4 h7 M7 16.4 h7" stroke={c} strokeWidth="2.2" strokeLinecap="round" />
    <path d="M-10.4 6.4 h20.8" stroke={c} strokeWidth="1.5" opacity=".7" />
  </g>),
  "y-flag": ({ a, b, c }) => (<g>
    <ellipse cx="-6" cy="18.4" rx="7" ry="1.8" fill="rgba(0,0,0,.22)" />
    <path d="M-6 -16 V18.4" stroke={c} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M-6 -16 h15.4 v11.4 H-6 Z" fill={a} />
    <path d="M-6 -10.3 h15.4 M-6 -13.1 h15.4" stroke={b} strokeWidth="1" opacity=".001" />
    <path d="M-1.9 -16 v11.4 M2.2 -16 v11.4 M6.3 -16 v11.4" stroke={b} strokeWidth="1.1" opacity=".55" />
    <path d="M-6 -13.4 h15.4 M-6 -7.9 h15.4" stroke={b} strokeWidth="1.1" opacity=".55" />
    <path d="M9.4 -10.3 l4.4 2.8 -4.4 2.8" fill={b} opacity=".35" />
  </g>),
  "y-rings": ({ a, b, c }) => (<g>
    <path d="M-7 -17 v13 M7 -17 v13" stroke={a} strokeWidth="3" strokeLinecap="round" />
    <path d="M-7 -17 v13 M7 -17 v13" stroke={b} strokeWidth="1.2" opacity=".5" />
    <rect x="-9.4" y="-17.6" width="4.8" height="3.4" rx="1" fill={b} /><rect x="4.6" y="-17.6" width="4.8" height="3.4" rx="1" fill={b} />
    <circle cx="-7" cy="3" r="6.4" fill="none" stroke={c} strokeWidth="3" />
    <circle cx="7" cy="3" r="6.4" fill="none" stroke={c} strokeWidth="3" />
    <circle cx="-7" cy="3" r="6.4" fill="none" stroke={b} strokeWidth="1" opacity=".4" />
    <circle cx="7" cy="3" r="6.4" fill="none" stroke={b} strokeWidth="1" opacity=".4" />
  </g>),
};

const OFFICE_ART2 = {
  "o-monitor": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="13" ry="2.2" fill="rgba(0,0,0,.24)" />
    <rect x="-14" y="-13" width="28" height="19" rx="2.2" fill={a} />
    <rect x="-11.6" y="-10.6" width="23.2" height="14.2" rx="1" fill={b} />
    <path d="M-9 1.4 L-4.4 -3.4 L-0.4 0.4 L4.4 -5.4 L9 -2.4" stroke={c} strokeWidth="1.7" fill="none" strokeLinecap="round" />
    <path d="M-9 -6.8 h6 M-9 -9 h9" stroke={c} strokeWidth="1.2" opacity=".6" strokeLinecap="round" />
    <path d="M0 6 v5.4 M-6 15.4 h12" stroke={a} strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="11.4" cy="4" r="1" fill={c} />
  </g>),
  "o-printer": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="15.4" rx="14" ry="2.4" fill="rgba(0,0,0,.24)" />
    <path d="M-6 -14.4 h12 v8 H-6 Z" fill={c} />
    <path d="M-3.4 -11.4 h6.8 M-3.4 -8.6 h6.8" stroke={b} strokeWidth="1" opacity=".6" />
    <rect x="-13" y="-6.4" width="26" height="12" rx="2.4" fill={a} />
    <rect x="-13" y="-6.4" width="26" height="4" rx="2" fill={b} opacity=".45" />
    <path d="M-9 5.6 h18 v7.4 a2 2 0 0 1 -2 2 h-14 a2 2 0 0 1 -2 -2 Z" fill={c} />
    <path d="M-6 8.6 h12 M-6 11.4 h8" stroke={b} strokeWidth="1.1" opacity=".65" />
    <circle cx="9.4" cy="-3.4" r="1.3" fill="#22c55e" />
    <circle cx="5.4" cy="-3.4" r="1.1" fill={b} />
  </g>),
  "o-whiteboard": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="13" ry="2" fill="rgba(0,0,0,.2)" />
    <path d="M-8 4.4 L-12 17.6 M8 4.4 L12 17.6" stroke={b} strokeWidth="2.2" strokeLinecap="round" />
    <rect x="-14" y="-15" width="28" height="20" rx="2" fill={a} />
    <rect x="-14" y="-15" width="28" height="20" rx="2" fill="none" stroke={b} strokeWidth="1.8" />
    <path d="M-10.4 -8.4 q4 -3.4 8 0 q4 3.2 8 0" stroke={c} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <path d="M-10.4 -2.4 h7 M-10.4 .8 h10" stroke={b} strokeWidth="1.2" opacity=".6" strokeLinecap="round" />
    <rect x="4.4" y="-11.4" width="5" height="5" fill="#facc15" transform="rotate(4)" />
    <rect x="-11" y="-12.4" width="4.4" height="4.4" fill="#f9a8d4" transform="rotate(-5)" />
    <rect x="6" y="-.4" width="4.4" height="4.4" fill="#86efac" transform="rotate(3)" />
    <path d="M-12 5 h24" stroke={b} strokeWidth="1.6" />
    <rect x="-3" y="3.4" width="5" height="1.8" rx=".9" fill={c} />
  </g>),
  "o-cactus": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.4" rx="10" ry="2.2" fill="rgba(0,0,0,.22)" />
    <path d="M-3.4 6.4 v-14 a3.4 3.4 0 0 1 6.8 0 v14" fill={b} />
    <path d="M-3.4 -2.4 q-5.4 0 -5.4 -4.4 v-2" fill="none" stroke={b} strokeWidth="3.4" strokeLinecap="round" />
    <path d="M3.4 1.4 q5.4 0 5.4 -4.4 v-3.4" fill="none" stroke={b} strokeWidth="3.4" strokeLinecap="round" />
    <path d="M0 -6.4 v10 M-6.4 -6.4 v1.4 M6.8 -4.4 v1.4" stroke="#dcfce7" strokeWidth="1" opacity=".7" />
    <circle cx="0" cy="-9.4" r="2.2" fill={c} />
    <circle cx="0" cy="-9.4" r=".9" fill="#fde68a" />
    <path d="M-8.4 6.4 h16.8 l-2 9.4 a3 3 0 0 1 -3 2.4 h-5.6 a3 3 0 0 1 -3 -2.4 Z" fill={a} />
    <rect x="-9.4" y="3.8" width="18.8" height="3.2" rx="1.6" fill={a} stroke="rgba(0,0,0,.15)" strokeWidth="1" />
  </g>),
  "o-fishbowl": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="12" ry="2.4" fill="rgba(0,0,0,.2)" />
    <circle cx="0" cy="3" r="13" fill={a} opacity=".45" />
    <path d="M-12.4 6.4 a13 13 0 0 0 24.8 0 Z" fill={b} opacity=".55" />
    <ellipse cx="0" cy="-9.4" rx="6.4" ry="1.8" fill={a} opacity=".8" />
    <path d="M-8 13.4 q2 -6 0 -9 M8.4 13 q-2 -5 0 -8" stroke="#16a34a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <g transform="translate(-1 4)"><path d="M-5 0 q3.4 -3.4 7 0 q-3.6 3.4 -7 0 Z" fill={c} /><path d="M2 0 l3.4 -2.4 v4.8 Z" fill={c} /><circle cx="-2.6" cy="-.6" r=".8" fill="#1c2a1e" /></g>
    <circle cx="3.4" cy="-2" r="1" fill="#ffffff" opacity=".8" /><circle cx="5.4" cy="-5" r=".7" fill="#ffffff" opacity=".7" />
    <path d="M-8.4 -4.4 a11 11 0 0 1 3 -5" stroke="#ffffff" strokeWidth="1.7" fill="none" opacity=".75" strokeLinecap="round" />
    <path d="M-6 15.4 h12" stroke={b} strokeWidth="1.6" opacity=".6" strokeLinecap="round" />
  </g>),
  "o-cabinet": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="12" ry="2.2" fill="rgba(0,0,0,.24)" />
    <rect x="-11" y="-15" width="22" height="31" rx="2" fill={a} />
    <path d="M-11 -4.6 h22 M-11 5.8 h22" stroke={b} strokeWidth="1.7" />
    <rect x="-7.4" y="-12" width="14.8" height="4.4" rx="1.2" fill={c} opacity=".4" />
    <rect x="-7.4" y="-1.6" width="14.8" height="4.4" rx="1.2" fill={c} opacity=".4" />
    <rect x="-7.4" y="8.8" width="14.8" height="4.4" rx="1.2" fill={c} opacity=".4" />
    <path d="M-2.4 -9.7 h4.8 M-2.4 .7 h4.8 M-2.4 11.1 h4.8" stroke={b} strokeWidth="1.7" strokeLinecap="round" />
    <rect x="5.4" y="-13.4" width="3.4" height="2" rx=".8" fill={c} />
    <path d="M-8 -15 v31" stroke="#ffffff" strokeWidth="1.3" opacity=".3" />
  </g>),
  "o-espresso": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="13" ry="2.4" fill="rgba(0,0,0,.24)" />
    <rect x="-11" y="-13" width="22" height="17" rx="2.6" fill={a} />
    <rect x="-11" y="-13" width="22" height="5" rx="2.6" fill={b} opacity=".5" />
    <circle cx="-6.4" cy="-10.4" r="1.4" fill={c} />
    <path d="M-8 -4.4 h9" stroke={b} strokeWidth="1.4" opacity=".7" strokeLinecap="round" />
    <rect x="-3.4" y="-3.4" width="6.8" height="3.4" rx="1" fill={b} />
    <path d="M0 0 v2.4" stroke={b} strokeWidth="2" />
    <path d="M-4.4 4.4 h8.8 v4.4 a3.4 3.4 0 0 1 -3.4 3.4 H-1 A3.4 3.4 0 0 1 -4.4 8.8 Z" fill="#f8fafc" />
    <path d="M4.4 5.4 q3.4.6 2.8 3 q-.4 2 -3.2 1.8" fill="none" stroke="#f8fafc" strokeWidth="1.6" />
    <ellipse cx="0" cy="4.4" rx="4.4" ry="1" fill="#6f4e37" />
    <path d="M8.4 -1.4 q4 -3 6.4 0 l-1.6 2.4 q-3 -2 -4.8 -.4 Z" fill={b} />
    <path d="M-9 15.4 h18" stroke={b} strokeWidth="2" strokeLinecap="round" />
    <path d="M-1.4 -16.4 q1.6 -2.4 0 -5" stroke={a} strokeWidth="1.3" fill="none" opacity=".6" strokeLinecap="round" />
  </g>),
  "o-deskfan": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="9" ry="2" fill="rgba(0,0,0,.22)" />
    <path d="M0 3.4 v8 M-5 15.4 h10" stroke={b} strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="0" cy="-5" r="10.4" fill={a} opacity=".3" />
    <circle cx="0" cy="-5" r="10.4" fill="none" stroke={b} strokeWidth="1.5" />
    <path d="M0 -5 L0 -13.4 a4.2 4.2 0 0 1 5.4 3.2 Z M0 -5 L7.4 -1 a4.2 4.2 0 0 1 -4 4.2 Z M0 -5 L-7.4 -1 a4.2 4.2 0 0 0 4 4.2 Z" fill={a} />
    <circle cx="0" cy="-5" r="2.2" fill={b} />
    <circle cx="0" cy="-5" r="7.8" fill="none" stroke={c} strokeWidth=".8" opacity=".85" />
    <circle cx="0" cy="-5" r="5.2" fill="none" stroke={c} strokeWidth=".7" opacity=".6" />
  </g>),
  "o-tallplant": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="10" ry="2.2" fill="rgba(0,0,0,.24)" />
    <path d="M0 8 C-1 -4 -6 -12 -12 -16 C-10 -7 -5 1 0 8 Z" fill={b} />
    <path d="M0 8 C0 -6 4 -14 10 -18 C11 -8 6 0 0 8 Z" fill={c} />
    <path d="M0 8 C-4 -2 -4 -10 -2 -17 C3 -9 3 -1 0 8 Z" fill={b} />
    <path d="M0 8 C2 -1 6 -6 11 -8 C9 -1 5 4 0 8 Z" fill={c} opacity=".85" />
    <path d="M0 8 C-2 -1 -6 -6 -11 -8 C-9 -1 -5 4 0 8 Z" fill={c} opacity=".7" />
    <path d="M-8.4 8 h16.8 l-2.2 8.4 a3.2 3.2 0 0 1 -3.1 2.4 h-5 A3.2 3.2 0 0 1 -6.2 16.4 Z" fill={a} />
    <rect x="-9.4" y="5.4" width="18.8" height="3.4" rx="1.7" fill={a} stroke="rgba(0,0,0,.16)" strokeWidth="1" />
  </g>),
  "o-cat": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="14.4" rx="14" ry="3" fill={c} opacity=".35" />
    <ellipse cx="0" cy="13.4" rx="14" ry="3" fill="rgba(0,0,0,.1)" />
    <path d="M-12 12.4 q-2 -8 4 -11 q4 -2 8 0 q6 -3 10 1 q4 3.4 2 10 q-10 3.4 -24 0 Z" fill={a} />
    <circle cx="9.4" cy="4.4" r="5.4" fill={a} />
    <path d="M5.4 1 l-1 -4 3.8 1.8 Z M13 0.6 l1.2 -3.8 2.8 3 Z" fill={a} stroke={b} strokeWidth=".9" />
    <path d="M6.4 4.4 h2 M11.4 4.4 h2" stroke="#1c2a1e" strokeWidth="1.1" strokeLinecap="round" />
    <path d="M-11 8.4 q-4 2 -3 5.4" stroke={a} strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M-4 3.4 h9 M-4.6 7 h10" stroke={b} strokeWidth="1.4" opacity=".5" />
    <path d="M-1 12.4 q2 1.6 4 0" stroke={b} strokeWidth="1.2" fill="none" />
  </g>),
  "o-award": ({ a, b, c }) => (<g>
    <rect x="-10" y="-14" width="20" height="26" rx="1.6" fill={a} />
    <rect x="-7.4" y="-11.4" width="14.8" height="20.8" fill="#fffdf5" />
    <path d="M-4.4 -7.4 h8.8 M-4.4 -4 h8.8 M-4.4 -0.6 h6" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="3.4" cy="5" r="2.6" fill={b} />
    <path d="M2.4 7.2 L1 10.6 L3.4 9.4 L4.6 11.4 L4.6 7" fill={c} />
    <path d="M-4.4 8.4 h4" stroke="#94a3b8" strokeWidth="1.1" strokeLinecap="round" />
    <circle cx="-8.6" cy="-12.6" r="1" fill={b} /><circle cx="8.6" cy="-12.6" r="1" fill={b} />
  </g>),
  "o-beanbag": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="15.4" rx="15" ry="2.8" fill="rgba(0,0,0,.24)" />
    <path d="M-14 13.4 q-2 -8 3 -12.4 q3 -8.6 11 -8.6 q8 0 11 8.6 q5 4.4 3 12.4 q-14 3.4 -28 0 Z" fill={a} />
    <path d="M-6 -6.4 q6 -2.4 12 0 q-1 4.4 -6 4.4 q-5 0 -6 -4.4 Z" fill={b} opacity=".4" />
    <path d="M0 -6.4 v8" stroke={b} strokeWidth="1.3" strokeDasharray="2.4 2" opacity=".6" />
    <path d="M-11 6.4 q-1 4 1 6.4 M11 6.4 q1 4 -1 6.4" stroke={b} strokeWidth="1.5" fill="none" opacity=".45" />
    <circle cx="-5" cy="-1" r="1.6" fill={c} opacity=".85" />
  </g>),
  "o-umbrella": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.4" rx="10" ry="2.2" fill="rgba(0,0,0,.24)" />
    <path d="M-7.4 1.4 h14.8 l-1.8 14 a3.4 3.4 0 0 1 -3.4 3 H-2.2 a3.4 3.4 0 0 1 -3.4 -3 Z" fill={a} />
    <path d="M-7.4 1.4 h14.8" stroke={b} strokeWidth="2" />
    <path d="M-3.4 1.4 V-8" stroke={b} strokeWidth="1.8" />
    <path d="M-9.4 -7.4 a9.4 7 0 0 1 18.8 0 q-3.2 -1.8 -6.2 0 q-3.2 -1.8 -6.4 0 q-3 -1.8 -6.2 0 Z" fill={c} transform="translate(-1.2 -1)" />
    <path d="M4.4 1.4 L7.4 -6.4" stroke={b} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M5.4 -6.4 a7 5.4 0 0 1 8.4 -1 q-1.8 3 -4.4 3.4 Z" fill={b} opacity=".8" transform="translate(-.6 -.4)" />
    <circle cx="0" cy="9" r="1.6" fill={c} />
  </g>),
  "o-dispenser": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="10" ry="2.2" fill="rgba(0,0,0,.22)" />
    <path d="M-5 -13.4 h10 q1.6 7.4.8 14 H-5.8 q-.8 -6.6.8 -14 Z" fill={a} opacity=".75" />
    <path d="M-5.4 -4.4 h10.8" stroke={b} strokeWidth="1.2" opacity=".7" />
    <rect x="-3" y="-16.4" width="6" height="3.2" rx="1.4" fill={b} />
    <path d="M-7.4 0.6 h14.8 v14.6 a2.6 2.6 0 0 1 -2.6 2.6 h-9.6 A2.6 2.6 0 0 1 -7.4 15.2 Z" fill={c} />
    <rect x="-4.4" y="4.4" width="3.4" height="4.4" rx="1" fill="#2563eb" />
    <rect x="1" y="4.4" width="3.4" height="4.4" rx="1" fill="#dc2626" />
    <path d="M-7.4 12.4 h14.8" stroke={b} strokeWidth="1.2" opacity=".5" />
    <path d="M-2.4 -11 q-1 4 0 7" stroke="#ffffff" strokeWidth="1.4" fill="none" opacity=".7" strokeLinecap="round" />
  </g>),
};

const CONSTRUCTION_ART2 = {
  "b-generator": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="14.4" rx="15" ry="2.6" fill="rgba(0,0,0,.26)" />
    <rect x="-14" y="-9" width="28" height="20" rx="2.6" fill={a} />
    <rect x="-14" y="-9" width="28" height="20" rx="2.6" fill="none" stroke={b} strokeWidth="1.6" />
    <path d="M-10 -4.4 h7 M-10 -0.6 h7 M-10 3.2 h7" stroke={b} strokeWidth="1.8" strokeLinecap="round" />
    <rect x="1.4" y="-5.4" width="9" height="10" rx="1.4" fill={b} opacity=".55" />
    <circle cx="5.9" cy="-0.4" r="2.2" fill={c} />
    <path d="M-6 -12.4 a6 4 0 0 1 12 0" fill="none" stroke={b} strokeWidth="2.2" />
    <path d="M-10 11 h20" stroke={b} strokeWidth="2" />
    <circle cx="-10.4" cy="12.4" r="1.8" fill={b} /><circle cx="10.4" cy="12.4" r="1.8" fill={b} />
  </g>),
  "b-mixer": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="15" ry="2.6" fill="rgba(0,0,0,.26)" />
    <path d="M-10 14.4 L-3 -1 M8 14.4 L2 -1 M-11 14.4 h9 M1 14.4 h9" stroke={b} strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="-6" cy="15" r="3.4" fill={b} /><circle cx="7" cy="15" r="3.4" fill={b} />
    <g transform="rotate(-18)"><path d="M-9.4 -3.4 a9.4 8.4 0 0 1 18.8 0 q0 6.4 -4 9.4 H-5.4 q-4 -3 -4 -9.4 Z" fill={a} /><ellipse cx="0" cy="-3.4" rx="9.4" ry="3.2" fill={b} /><ellipse cx="0" cy="-3.4" rx="6" ry="1.9" fill="#78716c" /><path d="M-9 2.4 h18.4" stroke={b} strokeWidth="1.4" opacity=".6" /></g>
    <path d="M9.4 -8.4 h6" stroke={b} strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="16.4" cy="-8.4" r="1.8" fill={c} />
  </g>),
  "b-planks": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="13.4" rx="16" ry="2.4" fill="rgba(0,0,0,.22)" />
    <g>
      <rect x="-15" y="6.4" width="30" height="5.4" rx="1.2" fill={a} />
      <rect x="-14" y="1" width="29" height="5.4" rx="1.2" fill={b} />
      <rect x="-15" y="-4.4" width="30" height="5.4" rx="1.2" fill={a} />
      <rect x="-13.4" y="-9.8" width="27" height="5.4" rx="1.2" fill={c} />
    </g>
    <path d="M-11 9.1 h9 M4 9.1 h8 M-8 3.7 h10 M-11 -1.7 h8 M5 -1.7 h7 M-9 -7.1 h9" stroke="rgba(69,26,3,.35)" strokeWidth="1" strokeLinecap="round" />
    <circle cx="12" cy="-7.1" r="1" fill="rgba(69,26,3,.5)" /><circle cx="-12" cy="3.7" r="1" fill="rgba(69,26,3,.5)" />
  </g>),
  "b-trowel": ({ a, b, c }) => (<g>
    <g transform="rotate(32)">
      <path d="M-13 4.4 L4 -3.4 q2.4 -1 3.4 1 q.8 1.8 -1 3 L-9.6 8.4 q-2.6 1.2 -3.8 -.6 q-.8 -1.8.4 -3.4 Z" fill={a} />
      <path d="M-10 5.4 L3 -1.4" stroke={c} strokeWidth="1.2" opacity=".8" strokeLinecap="round" />
      <path d="M4 -1.4 L8 -3.4" stroke={b} strokeWidth="2.2" strokeLinecap="round" />
      <rect x="7.4" y="-6.4" width="4" height="9" rx="2" fill={b} transform="rotate(-24)" />
    </g>
    <path d="M-12 12.4 q6 2 12 0" stroke="#a8a29e" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity=".6" />
  </g>),
  "b-wrench": ({ a, b, c }) => (<g>
    <g transform="rotate(28)">
      <path d="M-2.6 -5.4 a6 6 0 1 1 6.8 7.4 L3.4 6.4 a3.4 3.4 0 0 1 -4.8 0 L-6.8 1 a6 6 0 0 1 4.2 -6.4 Z" fill={a} />
      <path d="M2.4 -10.4 L6 -6.4 L1.4 -3.4 L-2.4 -6.8 Z" fill="#f4f6f8" opacity=".9" />
      <rect x="-1.4" y="5.4" width="4.4" height="11" rx="2.2" fill={a} transform="rotate(38)" />
      <circle cx="4.4" cy="13.4" r="1.6" fill={b} />
      <path d="M-4 -2.4 a4.4 4.4 0 0 1 2 -3.4" stroke={c} strokeWidth="1.3" fill="none" opacity=".8" strokeLinecap="round" />
    </g>
  </g>),
  "b-toolbelt": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="14.4" rx="13" ry="2.4" fill="rgba(0,0,0,.22)" />
    <path d="M-14 -6.4 q14 5.4 28 0 v4.4 q-14 5.4 -28 0 Z" fill={a} />
    <rect x="-3.4" y="-5.4" width="6.8" height="5.4" rx="1.2" fill={c} />
    <path d="M-11 0.6 l1.6 10.4 a2.6 2.6 0 0 0 2.6 2.2 h4.6 a2.6 2.6 0 0 0 2.6 -2.2 L-3.4 0.6 Z" fill={b} transform="translate(-1.4 1)" />
    <path d="M3.4 1.6 l1.4 8.4 a2.6 2.6 0 0 0 2.6 2.2 h3.8 a2.6 2.6 0 0 0 2.6 -2.2 l1 -8.4 Z" fill={b} />
    <path d="M-7.4 2.4 v6 M7.4 3.4 v5" stroke={c} strokeWidth="1.6" strokeLinecap="round" />
    <path d="M-12.4 3.4 L-15 -3.4" stroke={c} strokeWidth="2" strokeLinecap="round" />
    <circle cx="-15.4" cy="-4.4" r="1.8" fill={c} />
  </g>),
  "b-sawhorse": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="15" ry="2.2" fill="rgba(0,0,0,.22)" />
    <rect x="-16" y="-8.4" width="32" height="4.4" rx="1.6" fill={c} />
    <rect x="-13" y="-4" width="26" height="4" rx="1.2" fill={a} />
    <path d="M-10 0 L-13.4 17.6 M-4 0 L-5.4 17.6 M10 0 L13.4 17.6 M4 0 L5.4 17.6" stroke={b} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M-11.4 9.4 h22.8" stroke={b} strokeWidth="1.8" />
    <path d="M-13 -6.2 h9 M5 -6.2 h8" stroke="rgba(69,26,3,.3)" strokeWidth="1" strokeLinecap="round" />
  </g>),
  "b-pipes": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="14.4" rx="15" ry="2.4" fill="rgba(0,0,0,.22)" />
    <g>
      <circle cx="-7" cy="8.4" r="5.6" fill={a} /><circle cx="7" cy="8.4" r="5.6" fill={a} /><circle cx="0" cy="0" r="5.6" fill={a} />
      <circle cx="-7" cy="8.4" r="3.2" fill={b} /><circle cx="7" cy="8.4" r="3.2" fill={b} /><circle cx="0" cy="0" r="3.2" fill={b} />
      <circle cx="-7" cy="8.4" r="3.2" fill="none" stroke={c} strokeWidth="1" opacity=".7" /><circle cx="0" cy="0" r="3.2" fill="none" stroke={c} strokeWidth="1" opacity=".7" />
    </g>
    <path d="M-11 -8.4 q3 -2 6 0 M9 -9.4 q3 -2 5 0" stroke={c} strokeWidth="1.3" fill="none" opacity=".8" strokeLinecap="round" />
  </g>),
  "b-worklight": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.6" rx="11" ry="2.2" fill="rgba(0,0,0,.24)" />
    <path d="M0 -2 L-8 17.6 M0 -2 L8 17.6 M0 -2 V17.6" stroke={b} strokeWidth="2.2" strokeLinecap="round" />
    <path d="M-5.4 9.4 h10.8" stroke={b} strokeWidth="1.6" />
    <g transform="rotate(-8)"><rect x="-8.4" y="-14" width="16.8" height="12" rx="2.4" fill={b} /><rect x="-6" y="-11.6" width="12" height="7.4" rx="1.2" fill={a} /><circle cx="0" cy="-8" r="8" fill={a} opacity=".25" /><path d="M-6 -9.4 h12 M-3 -11.6 v7.4 M3 -11.6 v7.4" stroke={b} strokeWidth=".9" opacity=".6" /></g>
    <circle cx="0" cy="-8" r="2" fill={c} />
  </g>),
  "b-sign": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="18.4" rx="8" ry="2" fill="rgba(0,0,0,.24)" />
    <rect x="-1.6" y="-2" width="3.2" height="19" fill="#57534e" />
    <path d="M0 -15.4 L12.4 -3 L0 9.4 L-12.4 -3 Z" fill={a} />
    <path d="M0 -15.4 L12.4 -3 L0 9.4 L-12.4 -3 Z" fill="none" stroke={b} strokeWidth="1.6" />
    <path d="M-5.4 -3 L0 -8.4 L5.4 -3 L0 2.4 Z" fill="none" stroke={b} strokeWidth="1.5" />
    <path d="M0 -8.4 V2.4" stroke={b} strokeWidth="1.3" />
    <circle cx="0" cy="-13" r=".9" fill={b} /><circle cx="0" cy="7" r=".9" fill={b} />
  </g>),
  "b-gloves": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="14.4" rx="12" ry="2.4" fill="rgba(0,0,0,.22)" />
    <g transform="translate(-5.4 1) rotate(-9)">
      <path d="M-4.4 8.4 V-4.4 a2.2 2.2 0 0 1 4.4 0 V-7.4 a2.2 2.2 0 0 1 4.4 0 V-4.4 a2.2 2.2 0 0 1 4.4 0 V6.4 a6 6 0 0 1 -6 6 h-3.4 a6 6 0 0 1 -6 -6 Z" fill={a} transform="scale(.92)" />
      <rect x="-5.4" y="9.4" width="11" height="4" rx="1.4" fill={b} />
      <path d="M-3 0.4 v5 M1.4 0.4 v5" stroke={b} strokeWidth="1" opacity=".6" />
    </g>
    <g transform="translate(6.4 2.4) rotate(13) scale(.88)">
      <path d="M-4.4 8.4 V-4.4 a2.2 2.2 0 0 1 4.4 0 V-7.4 a2.2 2.2 0 0 1 4.4 0 V-4.4 a2.2 2.2 0 0 1 4.4 0 V6.4 a6 6 0 0 1 -6 6 h-3.4 a6 6 0 0 1 -6 -6 Z" fill={a} />
      <rect x="-5.4" y="9.4" width="11" height="4" rx="1.4" fill={b} />
    </g>
    <path d="M-8 -8.4 q2 -1.4 4 0" stroke={c} strokeWidth="1.2" fill="none" opacity=".8" strokeLinecap="round" />
  </g>),
  "b-thermos": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="8" ry="2" fill="rgba(0,0,0,.24)" />
    <rect x="-5.4" y="-9" width="10.8" height="23" rx="3" fill={a} />
    <rect x="-5.4" y="-9" width="10.8" height="6" fill={b} opacity=".45" />
    <path d="M-5.4 3.4 h10.8" stroke={b} strokeWidth="1.4" opacity=".7" />
    <rect x="-4" y="-14.4" width="8" height="5.4" rx="1.8" fill={c} />
    <path d="M-2.4 -6 v16" stroke="#ffffff" strokeWidth="1.5" opacity=".45" strokeLinecap="round" />
    <circle cx="0" cy="8.4" r="1.7" fill={c} />
  </g>),
  "b-dog": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="17.4" rx="13" ry="2.4" fill="rgba(0,0,0,.26)" />
    <path d="M-12 6 q-6 -2 -5 -9" stroke={a} strokeWidth="3.2" fill="none" strokeLinecap="round" />
    <rect x="-11" y="0" width="21" height="10" rx="5" fill={a} />
    <path d="M-9 1.4 h16 l1.4 7.4 a3 3 0 0 1 -3 3.4 H-6.4 A3 3 0 0 1 -9.4 8.8 Z" fill={c} />
    <path d="M-2 2.4 v8.4" stroke="#f8fafc" strokeWidth="1.8" />
    <circle cx="13" cy="-2" r="6.8" fill={a} />
    <path d="M9 -7.6 q-3 -4 -6.4 -3 q1 4 3.6 5.4 Z" fill={b} />
    <circle cx="15" cy="-3" r="1.2" fill="#1c2a1e" />
    <circle cx="19.4" cy="0.4" r="1.7" fill="#1c2a1e" />
    <path d="M-7 10 v6 M6 10 v6" stroke={a} strokeWidth="3.4" strokeLinecap="round" />
    <path d="M7 -5.4 h6" stroke={c} strokeWidth="2.2" />
  </g>),
  "b-bin": ({ a, b, c }) => (<g>
    <ellipse cx="0" cy="16.4" rx="15" ry="2.6" fill="rgba(0,0,0,.26)" />
    <path d="M-13 -4.4 h26 l-2.4 17.4 a3.4 3.4 0 0 1 -3.4 3 H-7.2 A3.4 3.4 0 0 1 -10.6 13 Z" fill={a} />
    <path d="M-13 -4.4 h26" stroke={b} strokeWidth="2.2" />
    <path d="M-9 2.4 v9 M0 2.4 v9 M9 2.4 v9" stroke={b} strokeWidth="1.5" opacity=".65" />
    <path d="M-9 -4.4 q3 -4.4 7 -3.4 q1 -3.4 5 -3 q4.4.4 6 3.4 Z" fill={c} />
    <path d="M-4 -6.4 l2 -2.4 M4 -7.4 l1.4 -2" stroke={c} strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="-9.4" cy="15.4" r="2" fill={b} /><circle cx="9.4" cy="15.4" r="2" fill={b} />
  </g>),
  "b-cranehook": ({ a, b, c }) => (<g>
    <rect x="-4.4" y="-17" width="8.8" height="9" rx="1.6" fill={a} />
    <circle cx="0" cy="-12.6" r="1.8" fill={b} />
    <path d="M0 -8 v3.4 a3.4 3.4 0 1 1 -3.4 -3.4" fill="none" stroke={a} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M-1 -3.4 L-11 6 M1 -3.4 L11 6 M0 -3.4 V6" stroke={b} strokeWidth="1.5" />
    <rect x="-13" y="6" width="26" height="8.6" rx="1" fill={c} />
    <path d="M-13 9.4 h26 M-13 12 h26" stroke={b} strokeWidth="1.1" opacity=".55" />
  </g>),
  "b-kite": ({ a, b, c }) => (<g>
    <path d="M0 -16 L9 0 L0 16 L-9 0 Z" fill={a} />
    <path d="M0 -16 L0 16 L9 0 Z" fill={b} opacity=".55" />
    <path d="M0 -16 V16 M-9 0 H9" stroke={c} strokeWidth="1.1" opacity=".85" />
    <path d="M0 16 q-4 5 0 8 q4 3 0 7" stroke={b} strokeWidth="1.2" fill="none" />
    <path d="M-1.4 21.4 l3 1.6 -3 1.6 Z M-1 27 l3 1.6 -3 1.6 Z" fill={c} />
  </g>),
  "b-bird": ({ a, b, c }) => (<g>
    <path d="M-2 -1 Q-11 -12 -19 -11 Q-12 -3 -5 2 Z" fill={a} />
    <path d="M-2 -1 Q-11 -12 -19 -11 Q-12 -3 -5 2 Z" fill={b} opacity=".4" />
    <ellipse cx="1" cy="2" rx="7" ry="3.8" fill={a} />
    <circle cx="7.6" cy="-0.4" r="2.7" fill={a} />
    <path d="M10 -0.6 L14.4 0.4 L10 1.6 Z" fill={c} />
    <circle cx="8.2" cy="-1" r="0.8" fill={c} />
    <path d="M-6 3.4 q-4 3.4 -8 3 M-4 5 q-3 2.6 -6.4 2.8" stroke={b} strokeWidth="1.3" fill="none" strokeLinecap="round" />
  </g>),
  "b-drone": ({ a, b, c }) => (<g>
    <rect x="-7" y="-3" width="14" height="8" rx="3" fill={a} />
    <rect x="-7" y="-3" width="14" height="8" rx="3" fill={b} opacity=".35" />
    <path d="M-6 -3 L-13 -8 M6 -3 L13 -8 M-6 4 L-12 8 M6 4 L12 8" stroke={b} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M-17 -9.4 h8 M5 -9.4 h8 M-16 9.4 h8 M4 9.4 h8" stroke={b} strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="0" cy="6.4" r="2.6" fill={b} /><circle cx="0" cy="6.4" r="1.3" fill="#7dd3fc" />
    <circle cx="-4" cy="0" r="1" fill={c} /><circle cx="4" cy="0" r="1" fill={c} />
  </g>),
  "b-scaffoldlamp": ({ a, b, c }) => (<g>
    <path d="M0 -18 v6" stroke={b} strokeWidth="2" strokeLinecap="round" />
    <path d="M-8 -6 a8 7 0 0 1 16 0 Z" fill={a} />
    <path d="M-8 -6 a8 7 0 0 1 16 0" fill="none" stroke={b} strokeWidth="1.4" />
    <circle cx="0" cy="0" r="4.6" fill={c} />
    <circle cx="0" cy="0" r="4.6" fill="#f59e0b" opacity=".35" />
    <path d="M-7 -4 q-1.6 6 0 11 M7 -4 q1.6 6 0 11 M-3.4 -5.4 q-1 6 0 12.4 M3.4 -5.4 q1 6 0 12.4" stroke={b} strokeWidth="1.2" fill="none" opacity=".8" />
    <path d="M-7.4 7.4 h14.8" stroke={b} strokeWidth="1.6" strokeLinecap="round" />
  </g>),
};

export const OBJECT_ART = { ...GARDEN_ART, ...CITY_ART, ...COUNTRY_ART, ...GYM_ART, ...OFFICE_ART, ...CONSTRUCTION_ART, ...GARDEN_ART2, ...CITY_ART2, ...COUNTRY_ART2, ...GYM_ART2, ...OFFICE_ART2, ...CONSTRUCTION_ART2 };

// ------------------------------------------------------------- backdrops
// Full 400×300 layered scenes, one per world, in the approved
// storybook finish: gradient skies, silhouetted depth layers, warm
// ground planes and little living details (fireflies, lit windows).
const BACKDROPS = {
  garden: ({ uid }) => (<g>
    <defs>
      <linearGradient id={`${uid}-gsky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0b1035" /><stop offset="55%" stopColor="#1e2a5a" /><stop offset="100%" stopColor="#2c3e70" />
      </linearGradient>
      <linearGradient id={`${uid}-gground`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1d4d2b" /><stop offset="100%" stopColor="#0e2f1a" />
      </linearGradient>
      <radialGradient id={`${uid}-gmoon`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fef9c3" stopOpacity=".9" /><stop offset="100%" stopColor="#fef9c3" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="300" fill={`url(#${uid}-gsky)`} />
    <circle cx="322" cy="52" r="44" fill={`url(#${uid}-gmoon)`} />
    <circle cx="322" cy="52" r="19" fill="#fefce8" />
    <circle cx="315" cy="46" r="3.4" fill="#e7e5e4" /><circle cx="330" cy="58" r="2.4" fill="#e7e5e4" />
    {[[38, 34], [86, 58], [150, 26], [210, 44], [262, 22], [356, 96], [112, 92], [238, 84], [30, 110], [368, 34]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.7 : 1.1} fill="#fef9c3" opacity={i % 2 ? ".85" : ".5"} />
    ))}
    <path d="M0 148 Q60 128 128 142 T400 138 V300 H0 Z" fill="#14351f" />
    <path d="M0 168 Q90 150 200 162 T400 158 V300 H0 Z" fill={`url(#${uid}-gground)`} />
    {/* stone arch, left */}
    <path d="M18 210 V96 a34 30 0 0 1 68 0 V210 h-17 V104 a17 15 0 0 0 -34 0 V210 Z" fill="#5b6472" />
    <path d="M18 210 V96 a34 30 0 0 1 68 0 V210 h-17 V104 a17 15 0 0 0 -34 0 V210 Z" fill="none" stroke="#39404d" strokeWidth="2.4" />
    <path d="M24 120 h56 M28 152 h48 M30 184 h44" stroke="#39404d" strokeWidth="1.6" opacity=".7" />
    <path d="M12 92 q20 -14 44 -8 M60 84 q22 -4 34 10" stroke="#2f7d32" strokeWidth="4" fill="none" strokeLinecap="round" />
    {/* climbing roses over the arch + lit stone faces (target pass) */}
    {[[20, 108], [26, 88], [40, 74], [56, 70], [72, 76], [82, 92], [30, 140], [80, 128]].map(([x, y], i) => (
      <g key={i}><circle cx={x} cy={y} r="3.6" fill={i % 2 ? "#f472b6" : "#fb7185"} /><circle cx={x} cy={y} r="1.4" fill="#fde68a" /></g>
    ))}
    <path d="M22 200 V104 a30 26 0 0 1 12 -20" stroke="#8b95a5" strokeWidth="3" fill="none" opacity=".5" strokeLinecap="round" />
    <path d="M44 226 q3 -6 8 -7 M150 252 q3 -6 8 -7 M96 208 q3 -6 8 -7 M262 232 q3 -6 8 -7" stroke="#1d5c33" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".8" />
    {/* tree, right */}
    <path d="M366 214 q-4 -60 -16 -88 q14 4 20 22 q8 -14 4 -30 q16 22 12 96 Z" fill="#12291a" />
    <circle cx="352" cy="98" r="30" fill="#173d24" /><circle cx="378" cy="116" r="24" fill="#173d24" /><circle cx="330" cy="118" r="20" fill="#1a4527" />
    {/* winding path + pond */}
    <path d="M120 300 q14 -50 44 -78 q16 -15 8 -34 l22 0 q-6 20 8 36 q28 30 34 76 Z" fill="#8a7a5c" opacity=".8" />
    <ellipse cx="330" cy="272" rx="52" ry="15" fill="#274b73" />
    <ellipse cx="330" cy="270" rx="44" ry="11" fill="#35618f" />
    <ellipse cx="322" cy="268" rx="16" ry="3" fill="#fef9c3" opacity=".35" />
    {[[150, 196], [238, 132], [96, 236], [286, 190], [196, 246], [340, 158]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="1.8" fill="#fde047" opacity=".75" />
    ))}
    {/* art overhaul: distant rooftops through the arch's world */}
    <path d="M232 148 v-26 h18 v26 M258 148 v-36 h22 v36 M288 148 v-22 h16 v22" fill="#0d1a2e" opacity=".8" />
    <rect x="240" y="130" width="4" height="5" fill="#fbbf24" opacity=".8" /><rect x="268" y="120" width="4" height="5" fill="#fbbf24" opacity=".7" /><rect x="294" y="132" width="4" height="5" fill="#fde68a" opacity=".8" />
    {/* string lights swagged across the arch, warm bulbs + glow */}
    <path d="M22 78 Q120 118 218 84 M196 66 Q290 104 372 74" stroke="#0a0f1e" strokeWidth="1.3" fill="none" opacity=".8" />
    {[[52, 88], [92, 96], [132, 97], [172, 90], [228, 82], [266, 90], [306, 92], [342, 83]].map(([x, y], i) => (
      <g key={i}><circle cx={x} cy={y} r="6.4" fill="#fbbf24" opacity=".16" /><circle cx={x} cy={y} r="2" fill="#fde68a" /><circle cx={x} cy={y - 3.4} r=".9" fill="#0a0f1e" /></g>
    ))}
    {/* hanging flower basket beside the arch */}
    <path d="M298 96 l10 -16 M314 96 l-6 -16" stroke="#0a0f1e" strokeWidth="1.4" />
    <path d="M290 96 h36 l-5 12 a6 5 0 0 1 -5.6 3.6 h-14.8 A6 5 0 0 1 295 108 Z" fill="#713f12" />
    <circle cx="296" cy="93" r="5" fill="#db2777" /><circle cx="308" cy="89" r="6" fill="#e879f9" /><circle cx="320" cy="93" r="5" fill="#f472b6" /><circle cx="302" cy="96" r="4" fill="#fda4af" /><circle cx="315" cy="97" r="4" fill="#c026d3" />
    <path d="M296 108 q-2 8 -5 11 M318 108 q2 8 5 11" stroke="#166534" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    {/* koi + ripples in the pond, lantern-light streak */}
    <ellipse cx="330" cy="270" rx="30" ry="7.4" fill="none" stroke="#7dd3fc" strokeWidth="1" opacity=".35" />
    <ellipse cx="312" cy="275" rx="16" ry="4" fill="none" stroke="#7dd3fc" strokeWidth=".9" opacity=".3" />
    <path d="M318 271 q5 -3 9 0 q-4 3.4 -9 0 Z" fill="#f97316" opacity=".9" />
    <path d="M342 266 q4 -2.4 8 0 q-3.4 2.8 -8 0 Z" fill="#fdba74" opacity=".85" />
    <path d="M306 278 q4 -2.2 7 0 q-3 2.4 -7 0 Z" fill="#f8fafc" opacity=".7" />
    <path d="M352 258 v14 M358 260 v10" stroke="#fde68a" strokeWidth="2.2" opacity=".28" strokeLinecap="round" />
    {/* layered foreground flower beds — deep shade with lit tips */}
    <g>
      <path d="M0 300 v-34 q14 -10 26 0 q10 -14 24 -6 q12 -8 22 2 v38 Z" fill="#0a2413" />
      <path d="M400 300 v-30 q-12 -12 -24 -4 q-10 -12 -24 -4 q-10 -6 -18 4 v34 Z" fill="#0a2413" />
      {[[16, 262, "#db2777"], [38, 254, "#e879f9"], [62, 262, "#f59e0b"], [344, 258, "#38bdf8"], [368, 252, "#f472b6"], [388, 262, "#facc15"]].map(([x, y, fill], i) => (
        <g key={i}><path d={`M${x} 300 v-${300 - y - 12}`} stroke="#0f3520" strokeWidth="2.4" /><circle cx={x} cy={y} r="4.6" fill={fill} opacity=".92" /><circle cx={x} cy={y} r="1.8" fill="#fef9c3" /></g>
      ))}
      {[[96, 282], [128, 288], [268, 286], [298, 282]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.2" fill="#fde047" opacity=".5" />
      ))}
    </g>
  </g>),
  city: ({ uid }) => (<g>
    <defs>
      <linearGradient id={`${uid}-csky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2b1055" /><stop offset="52%" stopColor="#7c4a9e" /><stop offset="82%" stopColor="#e0653a" /><stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
      <linearGradient id={`${uid}-cstreet`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4a3a5e" /><stop offset="100%" stopColor="#241a33" />
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill={`url(#${uid}-csky)`} />
    <circle cx="66" cy="56" r="17" fill="#fde68a" opacity=".9" />
    {/* skyline, two depths */}
    <path d="M0 150 V84 h34 v40 h22 V64 h40 v60 h26 V92 h30 v58 Z" fill="#3a2560" opacity=".85" />
    <path d="M248 150 V74 h36 v48 h24 V96 h34 v30 h28 v24 Z" fill="#3a2560" opacity=".85" />
    {[[12, 96], [26, 110], [66, 76], [80, 92], [272, 88], [318, 106], [352, 116], [132, 104], [238, 96]].map(([x, y], i) => (
      <rect key={i} x={x} y={y} width="6" height="8" fill="#fbbf24" opacity=".85" />
    ))}
    {/* café storefront */}
    <rect x="138" y="96" width="124" height="96" fill="#5b2a3a" />
    <rect x="138" y="96" width="124" height="96" fill="none" stroke="#33141f" strokeWidth="2.4" />
    <rect x="150" y="112" width="44" height="42" fill="#fcd34d" opacity=".92" />
    <rect x="206" y="112" width="44" height="42" fill="#fcd34d" opacity=".92" />
    <path d="M150 112 h44 M206 112 h44 M172 112 v42 M228 112 v42" stroke="#5b2a3a" strokeWidth="2.4" />
    <path d="M132 96 h136 l-8 16 H140 Z" fill="#b91c1c" />
    <path d="M132 96 h17 l-1.4 16 h-17.2 Z M166 96 h17 l-.6 16 h-17.2 Z M200 96 h17 l.2 16 h-17.2 Z M234 96 h17 l1 16 h-17.2 Z" fill="#f8fafc" opacity=".92" />
    <rect x="188" y="162" width="24" height="30" fill="#33141f" />
    <circle cx="207" cy="178" r="1.8" fill="#fbbf24" />
    <rect x="146" y="70" width="108" height="17" rx="4" fill="#1f1030" />
    <text x="200" y="82.4" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#fcd34d" letterSpacing="2">CAFÉ LUMIÈRE</text>
    {/* street */}
    <path d="M0 192 H400 V300 H0 Z" fill={`url(#${uid}-cstreet)`} />
    <path d="M0 192 H400 v7 H0 Z" fill="#6b5a7d" />
    <path d="M20 252 h44 M110 252 h44 M200 252 h44 M290 252 h44" stroke="#f8fafc" strokeWidth="3" strokeDasharray="10 8" opacity=".35" />
    <circle cx="52" cy="182" r="16" fill="#fbbf24" opacity=".16" /><circle cx="348" cy="182" r="16" fill="#fbbf24" opacity=".16" />
    {/* art overhaul: string lights over the street, wet-stone light
        streaks, foreground planters in silhouette */}
    <path d="M6 108 Q120 148 236 116 M170 104 Q290 140 394 100" stroke="#160a24" strokeWidth="1.3" fill="none" opacity=".85" />
    {[[36, 116], [76, 126], [118, 128], [160, 124], [204, 132], [246, 128], [292, 122], [338, 112], [372, 104]].map(([x, y], i) => (
      <g key={i}><circle cx={x} cy={y} r="6" fill="#fcd34d" opacity=".17" /><circle cx={x} cy={y} r="1.9" fill="#fef3c7" /></g>
    ))}
    <path d="M168 196 v44 M200 196 v58 M232 196 v44" stroke="#fcd34d" strokeWidth="5" opacity=".1" strokeLinecap="round" />
    <path d="M52 210 v34 M348 210 v34" stroke="#fda4af" strokeWidth="4" opacity=".1" strokeLinecap="round" />
    <circle cx="330" cy="42" r="13" fill="#fef9c3" /><circle cx="330" cy="42" r="24" fill="#fef9c3" opacity=".18" />
    <g>
      <path d="M0 300 v-26 h64 v26 Z" fill="#170d26" />
      <path d="M336 300 v-26 h64 v26 Z" fill="#170d26" />
      {[[14, 268, "#f472b6"], [32, 262, "#e879f9"], [48, 268, "#facc15"], [352, 266, "#fb923c"], [368, 260, "#f472b6"], [384, 267, "#38bdf8"]].map(([x, y, fill], i) => (
        <g key={i}><circle cx={x} cy={y + 4} r="5.4" fill="#123524" /><circle cx={x} cy={y} r="3.2" fill={fill} opacity=".95" /></g>
      ))}
    </g>
  </g>),
  country: ({ uid }) => (<g>
    <defs>
      <linearGradient id={`${uid}-fsky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#38bdf8" /><stop offset="70%" stopColor="#bae6fd" /><stop offset="100%" stopColor="#fef9c3" />
      </linearGradient>
      <linearGradient id={`${uid}-ffield`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#65a30d" /><stop offset="100%" stopColor="#3f6212" />
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill={`url(#${uid}-fsky)`} />
    <circle cx="52" cy="44" r="19" fill="#fde047" />
    <circle cx="52" cy="44" r="26" fill="#fde047" opacity=".3" />
    <g fill="#ffffff" opacity=".92">
      <ellipse cx="150" cy="42" rx="26" ry="9" /><ellipse cx="170" cy="36" rx="18" ry="8" />
      <ellipse cx="306" cy="60" rx="22" ry="8" /><ellipse cx="322" cy="54" rx="14" ry="7" />
    </g>
    <path d="M0 168 Q100 140 210 156 T400 148 V300 H0 Z" fill="#84cc16" />
    <path d="M0 196 Q110 172 230 186 T400 182 V300 H0 Z" fill={`url(#${uid}-ffield)`} />
    <path d="M0 196 Q110 172 230 186 T400 182" fill="none" stroke="#a3e635" strokeWidth="2" opacity=".6" />
    {/* farmhouse porch, left */}
    <rect x="8" y="96" width="104" height="88" fill="#fef3c7" />
    <path d="M0 100 L60 66 L120 100 Z" fill="#b45309" />
    <rect x="22" y="118" width="26" height="34" fill="#7dd3fc" stroke="#92400e" strokeWidth="2" />
    <rect x="66" y="116" width="24" height="68" fill="#92400e" />
    <circle cx="84" cy="152" r="2" fill="#fbbf24" />
    <path d="M2 152 h116 l6 12 H-4 Z" fill="#a16207" />
    <rect x="12" y="164" width="5" height="22" fill="#78350f" /><rect x="102" y="164" width="5" height="22" fill="#78350f" />
    {/* red barn, right */}
    <rect x="288" y="106" width="100" height="78" fill="#b91c1c" />
    <path d="M280 108 L338 74 L396 108 Z" fill="#7f1d1d" />
    <path d="M318 184 v-44 a20 16 0 0 1 40 0 V184 Z" fill="#7f1d1d" />
    <path d="M318 140 l40 44 M358 140 l-40 44" stroke="#f8fafc" strokeWidth="3" />
    <rect x="328" y="88" width="20" height="18" fill="#fef3c7" stroke="#7f1d1d" strokeWidth="2" />
    {/* fence + path */}
    <path d="M0 214 h400" stroke="#a16207" strokeWidth="3.4" />
    <path d="M0 226 h400" stroke="#92400e" strokeWidth="3" />
    {[26, 86, 146, 206, 266, 326, 382].map((x) => (<rect key={x} x={x} y="204" width="5" height="30" fill="#78350f" />))}
    <path d="M168 300 q6 -40 26 -62 q10 -11 6 -24 l20 0 q-2 14 8 26 q18 22 22 60 Z" fill="#c2a878" opacity=".85" />
    {/* tree */}
    <path d="M238 190 q2 -34 -6 -52 l7 0 q10 20 8 52 Z" fill="#78350f" />
    <circle cx="234" cy="118" r="24" fill="#3f6212" /><circle cx="256" cy="128" r="19" fill="#4d7c0f" /><circle cx="216" cy="130" r="16" fill="#4d7c0f" />
    <circle cx="226" cy="112" r="2.6" fill="#dc2626" /><circle cx="244" cy="124" r="2.6" fill="#dc2626" /><circle cx="232" cy="134" r="2.4" fill="#dc2626" />
    {/* art overhaul: sun rays, birds, warm window glow, crop rows and
        a foreground of grass + wildflowers */}
    <path d="M52 44 L-10 190 M52 44 L60 200 M52 44 L150 176" stroke="#fef9c3" strokeWidth="9" opacity=".12" strokeLinecap="round" />
    <path d="M196 30 q4 -4 8 0 q4 -4 8 0 M238 44 q3 -3 6 0 q3 -3 6 0" stroke="#334155" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".7" />
    <rect x="22" y="118" width="26" height="34" fill="#fde68a" opacity=".55" />
    <rect x="328" y="88" width="20" height="18" fill="#fde68a" opacity=".5" />
    <ellipse cx="60" cy="152" rx="30" ry="9" fill="#fbbf24" opacity=".14" />
    <path d="M120 300 q30 -44 44 -84 M220 300 q-16 -48 -34 -84 M310 300 q26 -42 30 -80" stroke="#365314" strokeWidth="2.2" fill="none" opacity=".5" />
    <g>
      {[[8, 288], [26, 292], [48, 286], [356, 290], [376, 286], [394, 292], [140, 294], [252, 294]].map(([x, y], i) => (
        <path key={i} d={`M${x} 300 q-2 -9 -5 -13 M${x} 300 q0 -10 2 -14 M${x} 300 q2 -8 6 -12`} stroke="#2f520d" strokeWidth="2" fill="none" strokeLinecap="round" />
      ))}
      {[[18, 282, "#f472b6"], [64, 288, "#facc15"], [338, 284, "#f8fafc"], [366, 290, "#e879f9"], [120, 290, "#fb923c"], [282, 290, "#f472b6"]].map(([x, y, fill], i) => (
        <g key={i}><circle cx={x} cy={y} r="3.4" fill={fill} /><circle cx={x} cy={y} r="1.2" fill="#fef9c3" /></g>
      ))}
    </g>
  </g>),
  gym: ({ uid }) => (<g>
    <defs>
      <linearGradient id={`${uid}-ywall`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#dbeafe" /><stop offset="100%" stopColor="#bfdbfe" />
      </linearGradient>
      <linearGradient id={`${uid}-yfloor`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#d97706" /><stop offset="100%" stopColor="#92400e" />
      </linearGradient>
    </defs>
    <rect width="400" height="176" fill={`url(#${uid}-ywall)`} />
    <rect x="0" y="150" width="400" height="26" fill="#1e3a8a" />
    {[36, 116, 196, 276].map((x) => (<g key={x}><rect x={x} y="18" width="64" height="44" fill="#eff6ff" stroke="#93c5fd" strokeWidth="2" /><path d={`M${x + 32} 18 v44 M${x} 40 h64`} stroke="#93c5fd" strokeWidth="1.4" /></g>))}
    {/* hanging banners */}
    {[[64, "#dc2626"], [168, "#2563eb"], [272, "#059669"]].map(([x, fill], i) => (
      <g key={i}><path d={`M${x} 66 h52 v44 l-13 10 -13 -10 Z`} fill={fill} transform="translate(-26 0)" /><text x={x} y="96" textAnchor="middle" fontSize="11" fontWeight="900" fill="#f8fafc">GO</text></g>
    ))}
    {/* hoops */}
    {[[26, 1], [374, -1]].map(([x, dir], i) => (
      <g key={i} transform={`translate(${x} 108) scale(${dir} 1)`}>
        <rect x="-4" y="-26" width="26" height="19" fill="#f8fafc" stroke="#f97316" strokeWidth="2" />
        <rect x="3" y="-19" width="12" height="9" fill="none" stroke="#f97316" strokeWidth="1.6" />
        <path d="M4 -7 h13" stroke="#dc2626" strokeWidth="2.6" />
        <path d="M5 -6.6 L8 4 M16 -6.6 L13 4 M8 4 h5" stroke="#f8fafc" strokeWidth="1.2" />
        <path d="M-4 -16 h-14" stroke="#475569" strokeWidth="3.4" />
      </g>
    ))}
    {/* court floor */}
    <rect x="0" y="176" width="400" height="124" fill={`url(#${uid}-yfloor)`} />
    <path d="M0 200 h400 M0 238 h400 M0 276 h400" stroke="#b45309" strokeWidth="2" opacity=".65" />
    <path d="M0 176 L400 176" stroke="#f8fafc" strokeWidth="2.4" />
    <circle cx="200" cy="240" r="34" fill="none" stroke="#f8fafc" strokeWidth="2.6" opacity=".9" />
    <path d="M0 190 a86 60 0 0 1 60 44 M400 190 a86 60 0 0 0 -60 44" fill="none" stroke="#f8fafc" strokeWidth="2.6" opacity=".9" />
    <path d="M196 176 h8 v128 h-8 Z" fill="#f8fafc" opacity=".5" />
    {/* bleachers */}
    <path d="M0 300 v-26 l52 -12 v38 Z M400 300 v-26 l-52 -12 v38 Z" fill="#334155" opacity=".35" />
    {/* art overhaul: ceiling lights with glow, window light beams,
        glossy court reflections */}
    {[[68], [200], [332]].map(([x], i) => (
      <g key={i}><path d={`M${x} 0 v8`} stroke="#475569" strokeWidth="2.4" /><rect x={x - 17} y="8" width="34" height="7" rx="3.4" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.2" /><circle cx={x} cy="20" r="15" fill="#fef9c3" opacity=".22" /></g>
    ))}
    <path d="M36 62 L96 176 M100 62 L170 176 M300 62 L230 176 M364 62 L304 176" stroke="#ffffff" strokeWidth="13" opacity=".13" strokeLinecap="round" />
    <path d="M60 236 q60 10 130 2 M215 262 q70 8 125 -2" stroke="#fde68a" strokeWidth="6" fill="none" opacity=".16" strokeLinecap="round" />
    <ellipse cx="200" cy="240" rx="90" ry="40" fill="#ffffff" opacity=".06" />
    {/* foreground bleacher rail silhouettes */}
    <path d="M0 300 v-12 h118 v12 Z M282 300 v-12 h118 v12 Z" fill="#1e293b" opacity=".5" />
    <path d="M0 290 h118 M282 290 h118" stroke="#0f172a" strokeWidth="2.4" opacity=".6" />
  </g>),
  office: ({ uid }) => (<g>
    <defs>
      <linearGradient id={`${uid}-owall`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fef9ec" /><stop offset="100%" stopColor="#f3e5cf" />
      </linearGradient>
      <linearGradient id={`${uid}-odesk`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#b45309" /><stop offset="100%" stopColor="#78350f" />
      </linearGradient>
      <linearGradient id={`${uid}-owin`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7dd3fc" /><stop offset="100%" stopColor="#e0f2fe" />
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill={`url(#${uid}-owall)`} />
    {/* big window with city view */}
    <rect x="118" y="26" width="164" height="128" rx="6" fill={`url(#${uid}-owin)`} stroke="#92400e" strokeWidth="4" />
    <path d="M200 26 v128 M118 90 h164" stroke="#92400e" strokeWidth="3" />
    <path d="M126 154 v-34 h18 v34 M150 154 v-52 h22 v52 M230 154 v-44 h20 v44 M254 154 v-28 h20 v28" fill="#0369a1" opacity=".55" />
    <circle cx="252" cy="48" r="11" fill="#fde047" />
    {[[134, 128], [160, 112], [238, 122], [262, 138], [182, 132]].map(([x, y], i) => (<rect key={i} x={x} y={y} width="4.6" height="6" fill="#fef9c3" />))}
    {/* wall art + shelf */}
    <rect x="24" y="42" width="62" height="46" rx="3" fill="#f8fafc" stroke="#b45309" strokeWidth="2.4" />
    <path d="M30 78 q10 -16 20 -6 q6 -10 14 -4 q8 5 16 -2 v16 H30 Z" fill="#22c55e" opacity=".75" />
    <circle cx="72" cy="54" r="5" fill="#f59e0b" />
    <rect x="306" y="64" width="76" height="5" fill="#92400e" />
    <rect x="312" y="40" width="7" height="24" fill="#dc2626" /><rect x="321" y="44" width="6" height="20" fill="#2563eb" /><rect x="329" y="38" width="7" height="26" fill="#059669" />
    <rect x="348" y="48" width="16" height="16" rx="2" fill="#f59e0b" />
    <rect x="306" y="118" width="76" height="5" fill="#92400e" />
    <ellipse cx="344" cy="104" rx="13" ry="10" fill="#0f766e" /><rect x="336" y="106" width="16" height="12" fill="#b45309" />
    {/* desk */}
    <path d="M0 208 H400 V300 H0 Z" fill={`url(#${uid}-odesk)`} />
    <path d="M0 208 H400 v6 H0 Z" fill="#d97706" />
    <ellipse cx="200" cy="262" rx="150" ry="17" fill="#991b1b" opacity=".28" />
    <path d="M28 226 h344 M28 252 h344 M28 278 h344" stroke="#92400e" strokeWidth="2" opacity=".5" />
    {/* pendant lamps */}
    {[[86], [314]].map(([x], i) => (<g key={i}><path d={`M${x} 0 v26`} stroke="#57534e" strokeWidth="2.4" /><path d={`M${x - 13} 40 a13 11 0 0 1 26 0 Z`} fill="#f59e0b" /><circle cx={x} cy="42" r="4" fill="#fef9c3" /><circle cx={x} cy="44" r="17" fill="#fcd34d" opacity=".2" /><ellipse cx={x} cy="216" rx="30" ry="7" fill="#fcd34d" opacity=".13" /></g>))}
    {/* art overhaul: window light shaft, framed photos, foreground
        plant leaves framing the desk */}
    <path d="M126 154 L60 300 M274 154 L340 300" stroke="#fef3c7" strokeWidth="17" opacity=".1" strokeLinecap="round" />
    <g><rect x="24" y="104" width="26" height="32" rx="2" fill="#f8fafc" stroke="#92400e" strokeWidth="2" /><circle cx="37" cy="114" r="4.4" fill="#f59e0b" /><path d="M27 132 q5 -7 10 -2 q4 -5 10 0 v4 H27 Z" fill="#38bdf8" opacity=".8" /></g>
    <g><rect x="350" y="140" width="30" height="24" rx="2" fill="#fff7ed" stroke="#92400e" strokeWidth="2" /><path d="M354 158 q6 -8 11 -3 q5 -6 11 -1 v6 h-22 Z" fill="#22c55e" opacity=".75" /></g>
    <g fill="#14532d" opacity=".88">
      <path d="M-6 300 q4 -34 22 -44 q2 26 -8 44 Z" />
      <path d="M14 300 q10 -26 28 -30 q-2 22 -16 30 Z" opacity=".75" />
      <path d="M406 300 q-4 -34 -22 -44 q-2 26 8 44 Z" />
      <path d="M386 300 q-10 -26 -28 -30 q2 22 16 30 Z" opacity=".75" />
    </g>
  </g>),
  construction: ({ uid }) => (<g>
    <defs>
      <linearGradient id={`${uid}-bsky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7dd3fc" /><stop offset="75%" stopColor="#e0f2fe" /><stop offset="100%" stopColor="#fef3c7" />
      </linearGradient>
      <linearGradient id={`${uid}-bground`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#c2a878" /><stop offset="100%" stopColor="#92794f" />
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill={`url(#${uid}-bsky)`} />
    <circle cx="356" cy="40" r="16" fill="#fde047" /><circle cx="356" cy="40" r="23" fill="#fde047" opacity=".3" />
    <g fill="#ffffff" opacity=".92"><ellipse cx="92" cy="38" rx="24" ry="8" /><ellipse cx="110" cy="32" rx="15" ry="7" /><ellipse cx="238" cy="58" rx="19" ry="7" /></g>
    {/* crane silhouette */}
    <path d="M330 214 V44 h8 v170 Z M262 44 h150 v7 H262 Z M282 44 l-14 22 M338 51 v26" stroke="#475569" strokeWidth="4" fill="none" />
    <rect x="330" y="77" width="16" height="12" fill="#475569" />
    <path d="M338 89 v18" stroke="#475569" strokeWidth="2" />
    <path d="M330 107 h16 l-3 10 h-10 Z" fill="#78716c" />
    {/* ground */}
    <path d="M0 208 H400 V300 H0 Z" fill={`url(#${uid}-bground)`} />
    <path d="M0 208 H400 v5 H0 Z" fill="#e7cf9f" />
    {/* framed house */}
    <g stroke="#b45309" strokeWidth="5" strokeLinecap="square">
      <path d="M96 210 V96 M136 210 V96 M176 210 V96 M216 210 V96 M256 210 V96 M296 210 V96" />
      <path d="M88 100 h216 M88 148 h216 M88 208 h216" strokeWidth="6" />
      <path d="M88 100 L196 44 L304 100" strokeWidth="6" />
      <path d="M122 83 L196 44 L270 83 M150 66 L196 44 L242 66" strokeWidth="3.6" />
      <path d="M96 148 l40 -48 M256 100 l40 48 M136 208 l40 -60 M216 148 l40 60" strokeWidth="3" opacity=".8" />
    </g>
    <rect x="152" y="150" width="34" height="58" fill="#7dd3fc" opacity=".45" />
    <rect x="226" y="104" width="30" height="40" fill="#7dd3fc" opacity=".45" />
    {/* material piles + barriers */}
    <path d="M14 232 l20 -14 20 14 Z" fill="#a8a29e" /><path d="M40 236 l16 -11 16 11 Z" fill="#d6d3d1" />
    <g><rect x="316" y="226" width="70" height="9" fill="#f97316" /><rect x="322" y="217" width="58" height="9" fill="#f8fafc" /><rect x="330" y="235" width="6" height="18" fill="#57534e" /><rect x="366" y="235" width="6" height="18" fill="#57534e" /></g>
    <path d="M8 262 h384" stroke="#78350f" strokeWidth="2.4" strokeDasharray="14 8" opacity=".5" />
    {/* art overhaul: distant finished houses, sun glow, foreground
        dirt mounds + grass, safety fence line */}
    <path d="M0 208 v-24 h26 v24 M34 208 v-32 h30 v32 M372 208 v-26 h28 v26" fill="#7c6a4f" opacity=".55" />
    <path d="M-4 186 L13 172 L30 186 M30 178 L49 164 L68 178 M368 184 L386 170 L404 184" stroke="#5d4c36" strokeWidth="3" fill="none" opacity=".55" />
    <rect x="44" y="184" width="5" height="6" fill="#fde68a" opacity=".7" /><rect x="382" y="190" width="5" height="6" fill="#fde68a" opacity=".7" />
    <circle cx="356" cy="40" r="34" fill="#fde047" opacity=".14" />
    <g>
      <path d="M0 300 v-14 q26 -12 48 0 v14 Z M352 300 v-14 q26 -12 48 0 v14 Z" fill="#6d5836" />
      <path d="M0 300 v-8 q60 -8 120 0 v8 Z M280 300 v-8 q60 -8 120 0 v8 Z" fill="#7a6238" opacity=".8" />
      {[[30, 284], [66, 288], [330, 286], [368, 288], [150, 292], [238, 292]].map(([x, y], i) => (
        <path key={i} d={`M${x} 300 q-1 -8 -4 -11 M${x} 300 q1 -9 4 -12`} stroke="#4d7c0f" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      ))}
      <path d="M0 272 h400" stroke="#ea580c" strokeWidth="2" strokeDasharray="16 10" opacity=".55" />
    </g>
  </g>),
};

// -------------------------------------------------------------- renderer
export default function SpotScene({ themeId, placements, side = "original", differences = [], foundIds = null, hintId = null, uid = "s", onTap = null }) {
  const theme = themeById(themeId);
  const objectById = new Map(theme.objects.map((obj) => [obj.id, obj]));
  const found = foundIds instanceof Set ? foundIds : new Set(foundIds || []);
  const ordered = [...placements].sort((a, b) => a.y - b.y);
  const Backdrop = BACKDROPS[theme.backdrop] || BACKDROPS.garden;
  // Painted worlds (spotPainted.js) render from a painted backdrop +
  // painted sprites; every other world keeps the vector renderer.
  const painted = paintedSetFor(theme.id);

  const handleClick = (event) => {
    if (!onTap) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    onTap((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
  };

  return (
    <svg viewBox="0 0 400 300" className="block h-auto w-full" role="img" aria-label={`${theme.name} scene`} onClick={handleClick}>
      {painted ? (
        <image href={painted.backdrop} x="0" y="0" width="400" height="300" preserveAspectRatio="none" />
      ) : (
        <Backdrop uid={`${uid}-${theme.id}`} />
      )}
      {painted && <RecolorFilters set={painted} uid={uid} />}
      {painted && (
        <defs>
          <radialGradient id={`${uid}-cshadow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity=".34" />
            <stop offset="70%" stopColor="#000000" stopOpacity=".16" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>
      )}
      {ordered.map((placement) => {
        const obj = objectById.get(placement.objectId);
        if (!obj) return null;
        const paletteIndex = placement.palette % obj.palettes.length;
        const sprite = paintedSpriteFor(painted, placement.objectId);
        if (painted && sprite) {
          // A painted sprite fills the same 48×48 object box the
          // vector art draws in, seated on its base (xMidYMax), so
          // the placement transform — position, scale, flip — and
          // every engine anchor behave exactly as before. The
          // placement's palette picks the object's per-object
          // recolor spec (spotPainted.js), applied as an SVG filter.
          const recolor = paintedRecolorFor(painted, placement.objectId, paletteIndex);
          // Grounding: a soft contact shadow under every grounded
          // placement (airborne slots — open sky, high windows —
          // get none). The shadow is a pure function of the
          // placement, drawn inside the placement's own transform
          // exactly like the vector art's baked-in ground ellipses:
          // it moves, resizes and flips with the object, is never
          // touched by the recolor filter, and so can never become
          // a difference the key doesn't know about.
          const grounded = !(theme.airSlots || []).includes(placement.slotIndex);
          return (
            <g key={placement.key} transform={`translate(${placement.x} ${placement.y}) scale(${placement.flip ? -placement.scale : placement.scale} ${placement.scale})`}>
              {grounded && <ellipse cx="0" cy="19.6" rx="15.5" ry="3.4" fill={`url(#${uid}-cshadow)`} />}
              <image
                href={sprite}
                x="-24"
                y="-28"
                width="48"
                height="48"
                preserveAspectRatio="xMidYMax meet"
                filter={recolor ? `url(#${uid}-rc-${placement.objectId}-${paletteIndex})` : undefined}
              />
            </g>
          );
        }
        const Art = OBJECT_ART[placement.objectId];
        if (!Art) return null;
        const palette = obj.palettes[paletteIndex];
        const [a, b, c] = palette;
        return (
          <g key={placement.key} transform={`translate(${placement.x} ${placement.y}) scale(${placement.flip ? -placement.scale : placement.scale} ${placement.scale})`}>
            <Art a={a} b={b} c={c} />
          </g>
        );
      })}
      {/* cinematic finish (art overhaul): a warm light wash from the
          scene's heart and a soft vignette, so every world reads as
          one lit painting instead of shapes on a flat field */}
      <defs>
        <radialGradient id={`${uid}-vig`} cx="50%" cy="42%" r="75%">
          <stop offset="58%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#070512" stopOpacity=".34" />
        </radialGradient>
        <radialGradient id={`${uid}-warm`} cx="50%" cy="38%" r="55%">
          <stop offset="0%" stopColor="#ffdf9e" stopOpacity=".13" />
          <stop offset="100%" stopColor="#ffdf9e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${uid}-warm)`} pointerEvents="none" />
      <rect width="400" height="300" fill={`url(#${uid}-vig)`} pointerEvents="none" />
      {differences.filter((diff) => found.has(diff.id)).map((diff) => {
        const anchor = side === "variant" ? diff.varAnchor : diff.origAnchor;
        return (
          <g key={`found-${diff.id}`} pointerEvents="none">
            <circle cx={anchor.x} cy={anchor.y} r={anchor.r} fill="none" stroke="#22c55e" strokeWidth="3.4" />
            <circle cx={anchor.x} cy={anchor.y} r={anchor.r} fill="rgba(34,197,94,.14)" />
            <circle cx={anchor.x} cy={anchor.y} r={anchor.r * 0.32} fill="none" stroke="#bbf7d0" strokeWidth="1.6" opacity=".85" />
          </g>
        );
      })}
      {hintId && differences.filter((diff) => diff.id === hintId && !found.has(diff.id)).map((diff) => {
        const anchor = side === "variant" ? diff.varAnchor : diff.origAnchor;
        return (
          <g key={`hint-${diff.id}`} pointerEvents="none">
            <circle cx={anchor.x} cy={anchor.y} r={anchor.r + 4} fill="none" stroke="#facc15" strokeWidth="3" strokeDasharray="7 6">
              <animate attributeName="r" values={`${anchor.r + 2};${anchor.r + 10};${anchor.r + 2}`} dur="0.9s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;.45;1" dur="0.9s" repeatCount="indefinite" />
            </circle>
          </g>
        );
      })}
    </svg>
  );
}
