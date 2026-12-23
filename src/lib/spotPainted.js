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
// ALL SIX worlds are painted (owner verdict Dec 22, 2026: "Roll
// it — paint all six worlds", judging the Her Garden proof
// against the approved target rendering). Worlds without an entry
// here would keep the vector renderer; tests/spotPainted.test.mjs
// fails if any shipped theme lacks a set, if any sprite file goes
// missing, or if the painted payload outgrows its pinned budget.
// The pipeline is documented in scripts/key-spot-sprites.py;
// source sheets live in art-src/spot-sheets/ and three
// hand-regenerated singles in art-src/spot-singles/.
//
// Sizing: rollout-world sprites are keyed at 256px on the long
// side and every backdrop ships at 1024×768 q80 — the eye-check
// on validation composites and backdrop crops showed no visible
// loss at display size versus the proof's original 320px /
// 1200×900, and the garden backdrop took the same 1024 trim.
// Garden sprites stay at the proof's 320px, as approved. Measured
// payload, all six worlds: 4.90 MB (garden 1,229 KB, city 734 KB,
// country 834 KB, gym 695 KB, office 739 KB, construction 782 KB).
// The Dec 22 floater fix added ten painted flyer sprites (city
// drone + seagull, country butterfly + kite, gym rings, construction
// crane hook load + kite + crow + survey drone + scaffold lamp),
// each chroma-keyed and composite-validated like the rest; the gym
// rings were regenerated as a single after the sheet key dropped
// one of the pair.
//
// Three sprites were regenerated as singles after the sheet pass:
// their sheet colors sat too close to the magenta key and keyed
// out semi-transparent (alpha audit + composite check). c-bag is
// now an orange bag (blue/yellow colorways ride its hue specs),
// o-beanbag is now red (violet/blue ride its specs) and
// y-yogamat is now teal (violet/pink ride its specs).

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

const CITY_IDS = [
  "c-coffee", "c-croissant", "c-chair", "c-table", "c-bicycle",
  "c-lamp", "c-pigeon", "c-bag", "c-balloon", "c-news",
  "c-traffic", "c-flowerbox", "c-scooter", "c-cat", "c-sign",
  "c-menu", "c-macaron", "c-planter", "c-bench", "c-mailbox",
  "c-hydrant", "c-taxi", "c-guitar", "c-dog", "c-cart",
  "c-stringlights", "c-kite", "c-neon", "c-crate", "c-her",
  "c-drone", "c-seagull",
];

const CITY_RECOLOR = {
  "c-coffee": [{ tint: [1.06, 0.78, 0.82] }, { tint: [0.74, 0.84, 1.08] }], // white cup → rose / blue tint
  "c-croissant": [{ hue: -8, sat: 1.35 }, { hue: 22, sat: 1.1 }], // golden → deep-baked / amber
  "c-chair": [{ hue: 185 }, { hue: 45 }], // teal chair → red / blue
  "c-table": [{ tint: [1.08, 0.86, 0.55] }, { tint: [0.82, 0.74, 1.06] }], // silver → gold / violet steel
  "c-bicycle": [{ hue: 215 }, { hue: 125 }], // red bike → blue / green
  "c-lamp": [{ hue: 185 }, { hue: 305 }], // amber glow → cyan / rose glow
  "c-pigeon": [{ hue: 30, sat: 1.3 }, { hue: -25, sat: 1.25 }], // grey → warm / russet neck
  "c-drone": [{ hue: 200 }, { hue: -30, sat: 1.2 }], // grey-orange delivery drone → blue-grey / warm red-grey
  "c-seagull": [{ hue: 200, sat: 0.7 }, { hue: 35, sat: 1.2 }], // white gull → cool white / cream
  "c-bag": [{ hue: 190 }, { hue: 25, sat: 1.1 }], // orange bag → blue / yellow
  "c-balloon": [{ hue: 265 }, { hue: 195 }], // red → violet / cyan
  "c-news": [{ tint: [1.05, 0.94, 0.72] }, { tint: [0.82, 0.9, 1.08] }], // newsprint → cream / blue-white
  "c-traffic": [{ tint: [1.05, 0.85, 0.6] }, { tint: [0.75, 0.85, 1.1] }], // housing → warm / cool cast
  "c-flowerbox": [{ hue: 290 }, { hue: 45 }], // red blooms → pink / orange
  "c-scooter": [{ hue: -165 }, { hue: 60 }], // rose scooter → teal / amber
  "c-cat": [{ hue: 35, sat: 1.6 }, { tint: [0.5, 0.5, 0.55] }], // grey cat → ginger / black
  "c-sign": [{ hue: 140 }, { hue: -100 }], // blue sign → red / green
  "c-menu": [{ tint: [0.6, 0.85, 0.8] }, { tint: [1.05, 0.6, 0.65] }], // walnut board → teal / burgundy cast
  "c-macaron": [{ hue: 110 }, { hue: 230 }], // pastel stack → mint-led / violet-led
  "c-planter": [{ hue: 35, sat: 1.25 }, { hue: -35, sat: 1.1 }], // slate box → brown / teal
  "c-bench": [{ hue: 145 }, { hue: 190 }], // brown wood → teal / blue stain
  "c-mailbox": [{ hue: 220 }, { hue: 120 }], // red box → blue / green
  "c-hydrant": [{ hue: 35 }, { hue: 215 }], // red → amber / blue
  "c-taxi": [{ hue: -25, sat: 1.25 }, { hue: 165 }], // yellow cab → orange / sky blue
  "c-guitar": [{ hue: -18, sat: 1.35 }, { hue: 185 }], // warm wood → red-brown / blue
  "c-dog": [{ hue: 25, sat: 1.55 }, { sat: 0.45 }], // cream dog → brown / grey-white
  "c-cart": [{ hue: 215 }, { hue: 40 }], // red cart → blue / amber
  "c-stringlights": [{ hue: 185 }, { hue: 305 }], // warm bulbs → cyan / rose
  "c-kite": [{ hue: 230 }, { hue: 110 }], // red-gold kite → violet-blue / green-pink
  "c-neon": [{ hue: -125 }, { hue: 95 }], // pink neon → cyan / yellow
  "c-crate": [{ hue: 150 }, { hue: 250 }], // wood crate → teal / violet stain
  "c-her": [{ hue: 35 }, { hue: -35 }], // she stays green: lime / deep emerald
};

const COUNTRY_IDS = [
  "f-rockingchair", "f-milkcan", "f-haybale", "f-pitchfork", "f-apples",
  "f-chicken", "f-dog", "f-sunflower", "f-eggs", "f-masonjar",
  "f-wateringcan", "f-tractor", "f-cow", "f-scarecrow", "f-boot",
  "f-beehive", "f-windmill", "f-pumpkins", "f-corn", "f-goat",
  "f-pig", "f-mailbox", "f-clothesline", "f-bird", "f-bee",
  "f-pump", "f-lantern", "f-wagon", "f-pie", "f-her",
  "f-butterfly", "f-kite",
];

const COUNTRY_RECOLOR = {
  "f-rockingchair": [{ hue: 150 }, { hue: -25, sat: 1.2 }], // brown wood → teal / red stain
  "f-milkcan": [{ tint: [0.72, 0.84, 1.1] }, { tint: [1.08, 0.74, 0.72] }], // steel → blue / red tint
  "f-haybale": [{ hue: -14, sat: 1.25 }, { hue: 16, sat: 1.1 }], // gold → deep amber / pale gold
  "f-pitchfork": [{ tint: [0.85, 0.9, 1.08] }, { tint: [1.08, 0.95, 0.8] }], // steel → blue / warm steel
  "f-apples": [{ hue: 100, sat: 1.1 }, { hue: 320, sat: 1.15 }], // red apples → green / pink
  "f-chicken": [{ hue: 35, sat: 1.5 }, { sat: 0.5 }], // white hen → golden / grey
  "f-dog": [{ sat: 0.45 }, { tint: [1.18, 1.15, 1.08] }], // brown dog → grey / cream-white
  "f-sunflower": [{ hue: -18, sat: 1.2 }, { hue: 12, sat: 1.25 }], // gold bloom → orange / bright yellow
  "f-eggs": [{ hue: 160 }, { hue: 265 }], // wicker basket → teal / violet stain
  "f-masonjar": [{ hue: -25, sat: 1.2 }, { hue: 40, sat: 1.1 }], // honey → deep amber / pale gold
  "f-wateringcan": [{ hue: 90 }, { hue: -130 }], // green can → blue / red
  "f-tractor": [{ hue: 120 }, { hue: 215 }], // red tractor → green / blue
  "f-cow": [{ hue: 30, sat: 1.35 }, { hue: -15, sat: 1.3 }], // patched cow → tan / pink
  "f-scarecrow": [{ hue: -30, sat: 1.15 }, { hue: 55, sat: 1.1 }], // plaid → russet / harvest gold
  "f-boot": [{ hue: 105 }, { hue: -35, sat: 1.2 }], // brown boot → green / burgundy
  "f-beehive": [{ tint: [1.12, 1.1, 1.05] }, { hue: 330, sat: 1.3 }], // gold wood → whitewashed / pink
  "f-windmill": [{ tint: [1.08, 0.88, 0.62] }, { tint: [0.78, 0.86, 1.05] }], // silver → bronze / slate
  "f-pumpkins": [{ hue: 14, sat: 1.15 }, { hue: -22, sat: 1.2 }], // orange → amber / red
  "f-corn": [{ hue: -14, sat: 1.2 }, { hue: 20, sat: 1.25 }], // gold corn → deep / green-gold
  "f-goat": [{ sat: 0.5 }, { hue: 30, sat: 1.3 }], // white goat → grey / cream
  "f-pig": [{ hue: -18, sat: 1.2 }, { hue: 18, sat: 1.1 }], // pink pig → deep rose / peach
  "f-mailbox": [{ hue: 215, sat: 0.4 }, { hue: 225 }], // red box → slate / blue
  "f-clothesline": [{ hue: 60 }, { hue: 180 }], // laundry → alternate colorways
  "f-bird": [{ hue: 215 }, { hue: 35 }], // cardinal → bluebird / orange
  "f-bee": [{ hue: -25 }, { hue: 35 }], // amber bee stays a bee: russet / golden
  "f-butterfly": [{ hue: 265 }, { hue: 200 }], // monarch orange → violet / blue morpho
  "f-kite": [{ hue: 230 }, { hue: 110 }], // red-gold farm kite → violet / green
  "f-pump": [{ hue: 215 }, { hue: 165 }], // red pump → blue / teal
  "f-lantern": [{ tint: [0.55, 0.55, 0.58] }, { tint: [1.05, 0.82, 0.55] }], // red lantern → black / bronze
  "f-wagon": [{ hue: 30, sat: 0.8 }, { hue: 115 }], // red wagon → brown / green
  "f-pie": [{ hue: -30, sat: 1.15 }, { hue: 35, sat: 1.1 }], // berry pie → deep red / spiced amber
  "f-her": [{ hue: 35 }, { hue: -35 }], // she stays green: lime / deep emerald
};

const GYM_IDS = [
  "y-basketball", "y-trophy", "y-whistle", "y-bottle", "y-sneaker",
  "y-dumbbell", "y-jumprope", "y-cone", "y-medal", "y-foamfinger",
  "y-volleyball", "y-stopwatch", "y-banner", "y-kettlebell", "y-clipboard",
  "y-scoreboard", "y-bench", "y-towels", "y-duffel", "y-fan",
  "y-racket", "y-soccer", "y-glove", "y-yogamat", "y-cooler",
  "y-pompom", "y-firstaid", "y-hurdle", "y-flag", "y-her",
  "y-rings",
];

const GYM_RECOLOR = {
  "y-basketball": [{ hue: -22 }, { hue: 200 }], // orange ball → red / blue
  "y-trophy": [{ tint: [0.9, 0.94, 1.06] }, { tint: [1.08, 0.78, 0.5] }], // gold cup → silver / bronze
  "y-whistle": [{ tint: [1.1, 0.62, 0.6] }, { tint: [1.1, 0.88, 0.5] }], // silver → red / gold tint
  "y-bottle": [{ hue: -80 }, { hue: 130 }], // blue bottle → green / rose
  "y-sneaker": [{ hue: 215 }, { hue: 125 }], // red trim → blue / green
  "y-dumbbell": [{ tint: [0.95, 0.55, 0.5] }, { tint: [0.55, 0.68, 1.05] }], // iron → red / blue cast
  "y-jumprope": [{ hue: -160 }, { hue: 80 }], // pink rope → teal / yellow
  "y-cone": [{ hue: 22 }, { hue: 105 }], // orange cone → yellow / green
  "y-medal": [{ tint: [0.88, 0.93, 1.06] }, { tint: [1.09, 0.8, 0.52] }], // gold medal → silver / bronze
  "y-foamfinger": [{ hue: 215 }, { hue: 125 }], // red finger → blue / green
  "y-volleyball": [{ hue: 150 }, { hue: -60 }], // panel colors rotate
  "y-stopwatch": [{ tint: [1.09, 0.87, 0.5] }, { tint: [0.7, 0.92, 1.05] }], // silver → gold / cyan steel
  "y-banner": [{ hue: 215 }, { hue: 130 }], // red pennant → blue / green
  "y-kettlebell": [{ tint: [1.02, 0.58, 0.52] }, { tint: [0.58, 0.7, 1.06] }], // iron → red / blue cast
  "y-clipboard": [{ hue: 200, sat: 1.1 }, { hue: 330, sat: 1.2 }], // tan board → blue / pink
  "y-scoreboard": [{ hue: 180 }, { hue: -25 }], // LED dots → cyan-blue / amber
  "y-rings": [{ tint: [0.82, 0.86, 0.95] }, { hue: 25, sat: 1.2 }], // pale wood rings → steel-strap grey / deeper wood
  "y-bench": [{ hue: 190 }, { hue: -28, sat: 1.2 }], // wood bench → blue / red stain
  "y-towels": [{ hue: 120 }, { hue: 240 }], // towel stack colors rotate
  "y-duffel": [{ hue: 215 }, { hue: 125 }], // red bag → blue / green
  "y-fan": [{ tint: [1.08, 0.78, 0.85] }, { tint: [1.09, 0.88, 0.52] }], // silver fan → pink / gold tint
  "y-racket": [{ hue: 215 }, { hue: 125 }], // red racket → blue / green
  "y-soccer": [{ tint: [0.8, 0.88, 1.08] }, { tint: [1.06, 0.98, 0.78] }], // ball → cool white / warm cream
  "y-glove": [{ hue: -15, sat: 1.25 }, { hue: 22, sat: 1.1 }], // brown glove → deep red-brown / tan
  "y-yogamat": [{ hue: 95 }, { hue: 155 }], // teal mat → violet / pink
  "y-cooler": [{ hue: -140 }, { hue: -85 }], // blue lid → red / green
  "y-pompom": [{ hue: 200 }, { hue: 55 }], // pink-gold poms → blue-white / yellow-red
  "y-firstaid": [{ tint: [1.06, 0.8, 0.78] }, { hue: 215 }], // white kit → warm blush / blue-cross
  "y-hurdle": [{ hue: -25, sat: 1.2 }, { hue: 200, sat: 1.1 }], // stripes → red-led / blue-led
  "y-flag": [{ hue: 120 }, { hue: 240 }], // checkered flag colors rotate
  "y-her": [{ hue: 35 }, { hue: -35 }], // she stays green: lime / deep emerald
};

const OFFICE_IDS = [
  "o-laptop", "o-mug", "o-lamp", "o-plant", "o-books",
  "o-phone", "o-briefcase", "o-clock", "o-calendar", "o-pencils",
  "o-chair", "o-globe", "o-stapler", "o-chart", "o-plane",
  "o-monitor", "o-printer", "o-whiteboard", "o-cactus", "o-fishbowl",
  "o-cabinet", "o-espresso", "o-deskfan", "o-tallplant", "o-cat",
  "o-award", "o-beanbag", "o-umbrella", "o-dispenser", "o-her",
];

const OFFICE_RECOLOR = {
  "o-laptop": [{ tint: [1.07, 0.8, 0.82] }, { tint: [0.78, 1.0, 0.88] }], // silver → rose / mint tint
  "o-mug": [{ hue: 215 }, { hue: 125 }], // red mug → blue / green
  "o-lamp": [{ hue: -28, sat: 1.15 }, { hue: 190 }], // yellow lamp → orange / blue
  "o-plant": [{ hue: 160, sat: 0.9 }, { hue: -25, sat: 1.2 }], // terracotta → teal / red pot
  "o-books": [{ hue: 120 }, { hue: 240 }], // cover colors rotate
  "o-phone": [{ tint: [1.05, 0.62, 0.66] }, { tint: [0.6, 0.9, 0.85] }], // black phone → burgundy / teal cast
  "o-briefcase": [{ sat: 0.45 }, { hue: -25, sat: 1.25 }], // brown leather → charcoal / burgundy
  "o-clock": [{ tint: [1.06, 0.95, 0.76] }, { tint: [0.82, 0.9, 1.08] }], // white clock → cream / blue-white
  "o-calendar": [{ hue: 215 }, { hue: 45 }], // red header → blue / mustard
  "o-pencils": [{ hue: 130 }, { hue: 250 }], // cup and pencil colors rotate
  "o-chair": [{ tint: [1.06, 0.66, 0.7] }, { tint: [0.66, 0.78, 1.08] }], // grey chair → burgundy / blue cast
  "o-globe": [{ hue: -30, sat: 1.15 }, { hue: 35, sat: 1.1 }], // earth → deep teal / golden
  "o-stapler": [{ hue: 215 }, { hue: 125 }], // red stapler → blue / green
  "o-chart": [{ hue: 140 }, { hue: -100 }], // bars → red-violet / green-amber
  "o-plane": [{ tint: [1.07, 0.97, 0.78] }, { tint: [0.8, 0.88, 1.09] }], // white plane → cream / blue
  "o-monitor": [{ tint: [1.08, 0.78, 0.84] }, { tint: [0.76, 1.0, 0.87] }], // black frame → rose / mint cast
  "o-printer": [{ tint: [0.62, 0.62, 0.66] }, { tint: [1.07, 0.82, 0.86] }], // grey printer → dark / pink
  "o-whiteboard": [{ hue: 160 }, { hue: -80 }], // marker squiggles rotate
  "o-cactus": [{ hue: -30, sat: 1.1 }, { hue: 35, sat: 1.05 }], // pot and bloom shift warm either way
  "o-fishbowl": [{ hue: -60 }, { hue: 25 }], // orange fish → pink / yellow
  "o-cabinet": [{ tint: [1.07, 0.86, 0.6] }, { tint: [0.72, 0.78, 0.9] }], // grey cabinet → bronze / slate
  "o-espresso": [{ tint: [0.7, 0.66, 0.62] }, { tint: [0.72, 0.95, 0.9] }], // machine → dark / teal cast
  "o-deskfan": [{ hue: 130 }, { hue: -150 }], // blue fan → pink / gold
  "o-tallplant": [{ hue: 25, sat: 1.1 }, { hue: 230, sat: 0.9 }], // burgundy pot → terracotta / navy
  "o-cat": [{ sat: 0.5 }, { tint: [1.16, 1.13, 1.06] }], // ginger cat → grey / pale cream
  "o-award": [{ tint: [0.78, 0.8, 0.88] }, { tint: [1.05, 0.7, 0.66] }], // gold frame → silver-dark / burgundy cast
  "o-beanbag": [{ hue: 265 }, { hue: 215 }], // red beanbag → violet / blue
  "o-umbrella": [{ hue: 215 }, { hue: 40 }], // red umbrella → blue / amber
  "o-dispenser": [{ hue: 155 }, { hue: -75 }], // blue bottle → red / green
  "o-her": [{ hue: 35 }, { hue: -35 }], // she stays green: lime / deep emerald
};

const CONSTRUCTION_IDS = [
  "b-hardhat", "b-hammer", "b-saw", "b-toolbox", "b-ladder",
  "b-paint", "b-drill", "b-level", "b-cone", "b-blueprint",
  "b-wheelbarrow", "b-bricks", "b-tape", "b-nails", "b-shovel",
  "b-generator", "b-mixer", "b-planks", "b-trowel", "b-wrench",
  "b-toolbelt", "b-sawhorse", "b-pipes", "b-worklight", "b-sign",
  "b-gloves", "b-thermos", "b-dog", "b-bin", "b-her",
  "b-cranehook", "b-kite", "b-bird", "b-drone", "b-scaffoldlamp",
];

const CONSTRUCTION_RECOLOR = {
  "b-hardhat": [{ tint: [1.15, 1.13, 1.09] }, { hue: -28, sat: 1.2 }], // yellow hat → white / orange
  "b-hammer": [{ tint: [0.85, 0.9, 1.08] }, { tint: [1.08, 0.95, 0.8] }], // steel → blue / warm steel
  "b-saw": [{ tint: [0.86, 0.9, 1.07] }, { tint: [1.07, 0.94, 0.76] }], // steel → blue / warm steel
  "b-toolbox": [{ hue: 215 }, { hue: 125 }], // red box → blue / green
  "b-ladder": [{ tint: [1.1, 0.92, 0.55] }, { tint: [1.1, 0.78, 0.5] }], // aluminium → yellow / orange tint
  "b-paint": [{ hue: 150 }, { hue: -80 }], // blue paint → red / green
  "b-drill": [{ hue: 100 }, { hue: 190 }], // orange drill → green / blue
  "b-level": [{ hue: -25, sat: 1.15 }, { hue: 185 }], // yellow level → amber / blue
  "b-cone": [{ hue: 22 }, { hue: -25, sat: 1.15 }], // orange cone → yellow / red
  "b-blueprint": [{ hue: -25, sat: 1.2 }, { hue: 30 }], // blue roll → deep blue / teal-blue
  "b-cranehook": [{ tint: [0.85, 0.9, 1.08] }, { tint: [1.08, 0.95, 0.8] }], // steel hook block → blue steel / warm steel
  "b-kite": [{ hue: -140 }, { hue: 60 }], // orange-blue site kite → red-led / green-led
  "b-bird": [{ hue: 30, sat: 1.3 }, { hue: 210, sat: 0.8 }], // black crow → warm brown-black / blue-black sheen
  "b-drone": [{ hue: 215 }, { hue: -30, sat: 1.2 }], // charcoal survey drone → blue / red cast
  "b-scaffoldlamp": [{ tint: [0.75, 0.85, 1.1] }, { tint: [1.1, 0.8, 0.72] }], // green cage lamp → blue cast / red cast, glow stays warm
  "b-wheelbarrow": [{ hue: -130 }, { hue: 90 }], // green barrow → red / blue
  "b-bricks": [{ hue: -18, sat: 1.2 }, { hue: 25, sat: 1.05 }], // bricks → deep red / tan-brown
  "b-tape": [{ hue: -45, sat: 1.2 }, { hue: 75 }], // yellow tape → orange-red / green
  "b-nails": [{ hue: 35, sat: 1.15 }, { hue: 205, sat: 1.05 }], // nail box → amber / blue-grey
  "b-shovel": [{ tint: [0.86, 0.9, 1.07] }, { tint: [1.07, 0.94, 0.76] }], // steel → blue / warm steel
  "b-generator": [{ hue: -15, sat: 0.5 }, { tint: [1.06, 0.84, 0.58] }], // red generator → charcoal / bronze
  "b-mixer": [{ hue: 190 }, { hue: 25, sat: 1.15 }], // orange mixer → blue / yellow
  "b-planks": [{ hue: -12, sat: 1.25 }, { hue: 14, sat: 1.1 }], // pale wood → rich brown / gold
  "b-trowel": [{ tint: [0.86, 0.9, 1.07] }, { tint: [1.07, 0.94, 0.76] }], // steel → blue / warm steel
  "b-wrench": [{ tint: [0.88, 0.9, 1.05] }, { tint: [1.06, 0.98, 0.86] }], // silver → cool / warm steel
  "b-toolbelt": [{ sat: 0.5 }, { hue: -18, sat: 1.2 }], // brown belt → charcoal / deep red-brown
  "b-sawhorse": [{ sat: 0.45 }, { hue: 12, sat: 1.25 }], // wood → grey / amber
  "b-pipes": [{ tint: [1.13, 1.12, 1.1] }, { tint: [1.09, 0.72, 0.45] }], // grey PVC → white / orange
  "b-worklight": [{ hue: 185 }, { tint: [1.12, 1.1, 1.05] }], // yellow light → blue / white
  "b-sign": [{ hue: 22 }, { hue: -25, sat: 1.15 }], // orange sign → yellow / red
  "b-gloves": [{ hue: -30, sat: 1.3 }, { hue: 200, sat: 1.1 }], // tan gloves → red-brown / blue-grey
  "b-thermos": [{ hue: -175 }, { hue: 45 }], // teal thermos → red / blue
  "b-dog": [{ sat: 0.45 }, { tint: [1.16, 1.13, 1.06] }], // brown dog → grey / cream-white
  "b-bin": [{ sat: 0.45 }, { hue: -90 }], // blue bin → slate / green
  "b-her": [{ hue: 35 }, { hue: -35 }], // she stays green: lime / deep emerald
};

function buildSet(world, ids, recolor) {
  return {
    backdrop: `/spot/${world}/backdrop.webp`,
    sprites: Object.fromEntries(
      ids.map((objectId) => [objectId, `/spot/${world}/sprites/${objectId}.webp`]),
    ),
    recolor: Object.fromEntries(
      ids.map((objectId) => [
        objectId,
        [null, ...recolor[objectId]],
      ]),
    ),
  };
}

export const PAINTED_SETS = {
  garden: buildSet("garden", GARDEN_IDS, GARDEN_RECOLOR),
  city: buildSet("city", CITY_IDS, CITY_RECOLOR),
  country: buildSet("country", COUNTRY_IDS, COUNTRY_RECOLOR),
  gym: buildSet("gym", GYM_IDS, GYM_RECOLOR),
  office: buildSet("office", OFFICE_IDS, OFFICE_RECOLOR),
  construction: buildSet("construction", CONSTRUCTION_IDS, CONSTRUCTION_RECOLOR),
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
