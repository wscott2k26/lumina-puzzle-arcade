// spotPainted.js — painted-art sets for Sharp Eyes worlds.
//
// The vector renderer draws flat pictograms; the owner's eye
// rejected that twice ("no difference after the overhaul"). Painted
// worlds swap the renderer's art source, nothing else: a full-bleed
// painted backdrop replaces the vector backdrop, and every object
// placement renders a painted sprite (generated in the approved
// target style, chroma-keyed by scripts/key-spot-sprites.py) inside
// the SAME placement transform — so placements, differences,
// anchors and fingerprints are untouched, and a sprite is purely
// how an object looks.
//
// Recolor: every placement carries a palette index, and in the
// vector worlds that index picks a hand-chosen colorway. A single
// global hue rotation is NOT the painted equivalent — it turns the
// green sprout mascot pink and the amber bee purple, which reads
// as fake. So each object carries its own recolor specs below:
// palette 0 is always the painting as made (null), palettes 1 and
// 2 are per-object filter specs ({hue} degrees, optional {sat}
// multiplier, or a {tint} channel scale for metals and glass,
// where hue rotation alone is nearly invisible) chosen so the
// object stays plausible in all three colorways while a recolor
// difference stays plainly visible.
//
// Worlds without an entry here keep the vector renderer. Her Garden
// is the proof world; the pipeline that produced it is documented in
// scripts/key-spot-sprites.py and art-src/spot-sheets/.

const GARDEN_IDS = [
  "g-lantern", "g-jar", "g-rosepot", "g-wateringcan", "g-butterfly",
  "g-owl", "g-teacup", "g-book", "g-candle", "g-snail",
  "g-mushroom", "g-birdhouse", "g-cat", "g-teapot", "g-starflower",
  "g-her", "g-fountain", "g-bench", "g-topiary", "g-birdbath",
  "g-sundial", "g-frog", "g-hedgehog", "g-trellis", "g-globe",
  "g-bee", "g-dragonfly", "g-windchime", "g-barrel", "g-moonflower",
];

// Per-object recolor specs, [palette1, palette2] (palette 0 = null,
// the painting as made). Chosen per object from its painted hues.
const GARDEN_RECOLOR = {
  "g-lantern": [{ hue: 185 }, { hue: 305 }], // amber glow → cyan / rose glow
  "g-jar": [{ hue: 160 }, { hue: 280 }], // firefly glow → teal / violet
  "g-rosepot": [{ hue: 45 }, { hue: 290 }], // red roses → orange / pink
  "g-wateringcan": [{ hue: 120 }, { hue: 290 }], // blue can → green / classic red
  "g-butterfly": [{ hue: 85 }, { hue: 205 }], // monarch → green / blue morpho
  "g-owl": [{ hue: 40 }, { hue: 190 }], // brown owl → olive / slate grey
  "g-teacup": [{ hue: 120 }, { hue: 240 }], // blue pattern → green / red pattern
  "g-book": [{ hue: 130 }, { hue: 260 }], // blue book → green / red
  "g-candle": [{ hue: 205, sat: 1.7 }, { hue: 330, sat: 1.7 }], // cream glass → blue / rose tint
  "g-snail": [{ hue: 60 }, { hue: 160 }],
  "g-mushroom": [{ hue: 260 }, { hue: 45 }], // red cap → violet / amber
  "g-birdhouse": [{ hue: 150 }, { hue: 300 }],
  "g-cat": [{ hue: 210 }, { hue: 40 }], // ginger → grey-blue / golden
  "g-teapot": [{ hue: 140 }, { hue: 260 }], // teal pot → violet / rose
  "g-starflower": [{ hue: 300 }, { hue: 190 }], // yellow stars → pink / violet
  "g-her": [{ hue: 35 }, { hue: -35 }], // she stays green: lime / deep emerald
  "g-fountain": [{ hue: 35, sat: 1.5 }, { hue: 300, sat: 1.4 }], // stone → sandstone / rose stone
  "g-bench": [{ hue: 160 }, { hue: 290 }], // plaid blanket → teal / rose
  "g-topiary": [{ hue: 45 }, { hue: -40 }], // foliage → yellow-green / deep teal-green
  "g-birdbath": [{ hue: 45, sat: 1.5 }, { hue: 320, sat: 1.4 }],
  "g-sundial": [{ hue: 40, sat: 1.5 }, { hue: 300, sat: 1.4 }],
  "g-frog": [{ hue: 55 }, { hue: 170 }], // green frog → yellow-green / teal
  "g-hedgehog": [{ hue: 30 }, { hue: 200 }],
  "g-trellis": [{ hue: 45 }, { hue: 290 }], // roses follow the rosepot
  "g-globe": [{ hue: 120 }, { hue: 240 }], // teal glass → violet / rose glass
  "g-bee": [{ hue: -25 }, { hue: 35 }], // amber bee stays a bee: russet / golden
  "g-dragonfly": [{ hue: 90 }, { hue: 200 }], // teal → violet / rose
  "g-windchime": [{ tint: [1.05, 0.82, 0.45] }, { tint: [0.62, 0.8, 1.1] }], // silver → gold / blue steel
  "g-barrel": [{ hue: 45 }, { hue: 290 }],
  "g-moonflower": [{ hue: 300, sat: 1.5 }, { hue: 190, sat: 1.5 }], // white blooms → pink / blue tint
};

export const PAINTED_SETS = {
  garden: {
    backdrop: "/spot/garden/backdrop.webp",
    sprites: Object.fromEntries(
      GARDEN_IDS.map((objectId) => [objectId, `/spot/garden/sprites/${objectId}.webp`]),
    ),
    recolor: Object.fromEntries(
      GARDEN_IDS.map((objectId) => [
        objectId,
        [null, ...GARDEN_RECOLOR[objectId]],
      ]),
    ),
  },
};

export function paintedSetFor(themeId) {
  return PAINTED_SETS[themeId] || null;
}

export function paintedSpriteFor(set, objectId) {
  return set ? set.sprites[objectId] || null : null;
}

// The recolor filter spec for one placement, or null when the
// placement renders the painting as made.
export function paintedRecolorFor(set, objectId, paletteIndex) {
  if (!set) return null;
  const specs = set.recolor[objectId];
  if (!specs) return null;
  return specs[paletteIndex % specs.length] || null;
}
