const COLORS = [
  { k: "red", hex: "#fb7185", label: "Red" },
  { k: "blue", hex: "#38bdf8", label: "Blue" },
  { k: "green", hex: "#34d399", label: "Green" },
  { k: "amber", hex: "#fbbf24", label: "Amber" },
  { k: "violet", hex: "#c4b5fd", label: "Violet" },
];

const SHAPES = ["▲", "●", "■", "◆", "★", "✚"];
const LETTERS = "ABCDEFGHJKLMNPRSTUVWXYZ".split("");
const WORDS = [
  ["brain", "mind organ"],
  ["light", "not dark"],
  ["spark", "tiny fire"],
  ["calm", "not stormy"],
  ["focus", "sharp attention"],
  ["logic", "clean reasoning"],
  ["memory", "what you keep"],
  ["speed", "how fast"],
  ["orbit", "path around"],
  ["pulse", "steady beat"],
  ["glow", "soft shine"],
  ["quest", "a search"],
  ["river", "moving water"],
  ["cloud", "sky cotton"],
  ["stone", "hard earth"],
  ["music", "organized sound"],
  ["plant", "green grower"],
  ["night", "after sunset"],
  ["ocean", "vast water"],
  ["dream", "sleep story"],
  ["harbor", "safe port"],
  ["meadow", "grass field"],
  ["candle", "wax light"],
  ["voyage", "long journey"],
  ["timber", "cut wood"],
  ["velvet", "soft cloth"],
  ["cinder", "burnt piece"],
  ["marble", "polished stone"],
  ["saffron", "golden spice"],
  ["willow", "drooping tree"],
];
const RHYMES = [
  ["light", ["night", "stone", "brain"]],
  ["spark", ["dark", "plant", "focus"]],
  ["glow", ["flow", "quest", "cloud"]],
  ["calm", ["palm", "speed", "orbit"]],
  ["star", ["far", "river", "logic"]],
  ["cat", ["hat", "dog", "sun"]],
  ["tree", ["bee", "rock", "fish"]],
  ["moon", ["spoon", "cake", "bird"]],
  ["rain", ["train", "leaf", "snow"]],
  ["book", ["look", "pen", "cup"]],
  ["sun", ["fun", "car", "tree"]],
  ["bell", ["shell", "goat", "pig"]],
  ["cake", ["lake", "bird", "shoe"]],
  ["boat", ["coat", "pen", "sun"]],
  ["king", ["ring", "cup", "leaf"]],
  ["frog", ["dog", "cat", "fish"]],
  ["mouse", ["house", "tree", "cake"]],
  ["bear", ["chair", "sun", "book"]],
  ["fox", ["box", "hen", "pig"]],
  ["snow", ["glow", "cat", "pen"]],
  ["train", ["rain", "boat", "leaf"]],
  ["blue", ["glue", "red", "cat"]],
  ["day", ["play", "moon", "fish"]],
  ["key", ["bee", "rock", "sun"]],
  ["pie", ["sky", "cake", "dog"]],
];
const HOMOPHONES = [
  ["sea", ["see", "set", "say"]],
  ["pair", ["pear", "peer", "pour"]],
  ["right", ["write", "rite", "ride"]],
  ["know", ["no", "now", "new"]],
  ["sun", ["son", "sin", "soon"]],
  ["to", ["two", "top", "ton"]],
  ["there", ["their", "three", "then"]],
  ["hear", ["here", "heat", "heart"]],
  ["flower", ["flour", "floor", "flow"]],
  ["bare", ["bear", "barn", "bark"]],
  ["cell", ["sell", "bell", "call"]],
  ["dear", ["deer", "door", "deal"]],
  ["fair", ["fare", "fail", "far"]],
  ["hair", ["hare", "hard", "half"]],
  ["hole", ["whole", "hold", "home"]],
  ["hour", ["our", "house", "honest"]],
  ["knight", ["night", "kite", "kind"]],
  ["mail", ["male", "mall", "meal"]],
  ["meat", ["meet", "meal", "mean"]],
  ["one", ["won", "own", "once"]],
  ["peace", ["piece", "place", "please"]],
  ["plain", ["plane", "plan", "plate"]],
  ["road", ["rode", "read", "roof"]],
  ["sail", ["sale", "seal", "soil"]],
  ["tail", ["tale", "tall", "tell"]],
];
const CATEGORIES = [
  { label: "Animals", yes: ["tiger", "otter", "eagle"], no: ["table", "river", "cloud"] },
  { label: "Colors", yes: ["crimson", "azure", "amber"], no: ["circle", "piano", "storm"] },
  { label: "Tools", yes: ["hammer", "wrench", "pliers"], no: ["violin", "orchid", "comet"] },
  { label: "Fruits", yes: ["apple", "banana", "grape"], no: ["carrot", "potato", "onion"] },
  { label: "Vegetables", yes: ["carrot", "broccoli", "pea"], no: ["apple", "grape", "peach"] },
  { label: "Birds", yes: ["eagle", "penguin", "owl"], no: ["bat", "bee", "frog"] },
  { label: "Insects", yes: ["ant", "beetle", "moth"], no: ["spider", "worm", "snail"] },
  { label: "Metals", yes: ["iron", "copper", "gold"], no: ["wood", "glass", "plastic"] },
  { label: "Planets", yes: ["Mars", "Venus", "Jupiter"], no: ["Moon", "Sun", "Comet"] },
  { label: "Sports", yes: ["tennis", "golf", "boxing"], no: ["piano", "painting", "cooking"] },
  { label: "Vehicles", yes: ["bus", "train", "ferry"], no: ["horse", "skis", "kite"] },
  { label: "Furniture", yes: ["table", "chair", "sofa"], no: ["spoon", "plate", "towel"] },
  { label: "Clothing", yes: ["hat", "coat", "gloves"], no: ["umbrella", "backpack", "sandwich"] },
  { label: "Drinks", yes: ["tea", "coffee", "juice"], no: ["soup", "yogurt", "bread"] },
  { label: "Weather", yes: ["rain", "snow", "fog"], no: ["earthquake", "tide", "eclipse"] },
  { label: "Body parts", yes: ["elbow", "ankle", "wrist"], no: ["glove", "hat", "shoe"] },
  { label: "Musical instruments", yes: ["piano", "flute", "drum"], no: ["radio", "speaker", "microphone"] },
  { label: "Sea animals", yes: ["shark", "octopus", "seal"], no: ["penguin", "seagull", "frog"] },
  { label: "Farm animals", yes: ["cow", "pig", "sheep"], no: ["wolf", "deer", "fox"] },
  { label: "Trees", yes: ["oak", "pine", "maple"], no: ["rose", "tulip", "grass"] },
  { label: "Flowers", yes: ["rose", "tulip", "daisy"], no: ["oak", "fern", "moss"] },
  { label: "More colors", yes: ["violet", "turquoise", "magenta"], no: ["triangle", "loud", "soft"] },
  { label: "Shapes", yes: ["circle", "square", "triangle"], no: ["apple", "river", "song"] },
  { label: "Jobs", yes: ["doctor", "teacher", "farmer"], no: ["holiday", "weekend", "ladder"] },
  { label: "Countries", yes: ["Canada", "Japan", "Brazil"], no: ["Paris", "Pacific", "Everest"] },
];
const COMPOUNDS = ["sunlight", "notebook", "rainbow", "moonlight", "sunflower", "butterfly", "starfish", "pineapple", "blackberry", "daydream", "footprint", "snowflake"];
const SIMPLE = ["light", "book", "rain", "moon", "table", "cloud"];
const OPPOSITES = [
  ["hot", "cold", "warm", "fire"],
  ["up", "down", "over", "high"],
  ["dark", "light", "night", "black"],
  ["fast", "slow", "quick", "rush"],
  ["big", "small", "wide", "huge"],
  ["happy", "sad", "glad", "proud"],
  ["early", "late", "soon", "first"],
  ["rich", "poor", "wealthy", "grand"],
  ["brave", "cowardly", "bold", "daring"],
  ["loud", "quiet", "noisy", "bright"],
  ["wet", "dry", "damp", "soaked"],
  ["full", "empty", "packed", "whole"],
  ["near", "far", "close", "next"],
  ["young", "old", "new", "fresh"],
  ["strong", "weak", "tough", "firm"],
  ["true", "false", "real", "sure"],
  ["open", "closed", "ajar", "wide"],
  ["deep", "shallow", "steep", "high"],
  ["wide", "narrow", "broad", "vast"],
  ["rough", "smooth", "coarse", "bumpy"],
  ["heavy", "light", "dense", "solid"],
  ["clean", "dirty", "tidy", "neat"],
  ["easy", "hard", "simple", "plain"],
  ["bright", "dim", "vivid", "clear"],
  ["ancient", "modern", "antique", "old"],
];
const SYNONYMS = [
  ["calm", "quiet", "storm", "rapid"],
  ["smart", "clever", "dull", "heavy"],
  ["happy", "glad", "sad", "loud"],
  ["big", "large", "tiny", "slow"],
  ["fast", "quick", "slow", "steady"],
  ["begin", "start", "end", "stop"],
  ["end", "finish", "start", "pause"],
  ["brave", "bold", "shy", "calm"],
  ["angry", "mad", "glad", "calm"],
  ["funny", "amusing", "boring", "strange"],
  ["quiet", "silent", "loud", "busy"],
  ["rich", "wealthy", "poor", "plain"],
  ["strong", "mighty", "weak", "frail"],
  ["tiny", "small", "huge", "wide"],
  ["glad", "happy", "sorry", "proud"],
  ["cold", "chilly", "warm", "mild"],
  ["difficult", "hard", "easy", "simple"],
  ["rapid", "swift", "slow", "late"],
  ["bright", "shining", "dull", "dark"],
  ["kind", "gentle", "cruel", "rude"],
  ["famous", "well-known", "unknown", "hidden"],
  ["center", "middle", "edge", "corner"],
  ["error", "mistake", "success", "answer"],
  ["gift", "present", "box", "card"],
  ["idea", "thought", "action", "result"],
];

// Exported for tests and for the no-repeat ledger's bank sizes.
export const STUDIO_BANKS = { WORDS, RHYMES, HOMOPHONES, OPPOSITES, SYNONYMS, CATEGORIES, COMPOUNDS };

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// No-repeat ledger for bank content: when a ledger context is passed,
// picks avoid everything in the bank's seen set (until the bank is
// exhausted, when the full bank becomes available again) and report
// each served item back so the caller can persist it.
function bankPick(list, bankId, keyOf, ctx) {
  if (!ctx) return pick(list);
  const seen = ctx.seen?.[bankId];
  let pool = list;
  if (seen && seen.size) {
    const fresh = list.filter((item) => !seen.has(keyOf(item)));
    if (fresh.length) pool = fresh;
  }
  const item = pick(pool);
  ctx.serve?.(bankId, keyOf(item));
  return item;
}

function shuffle(list) {
  return [...list].sort(() => Math.random() - 0.5);
}

function uniqueByValue(options) {
  const seen = new Set();
  return options.filter((option) => {
    const key = String(option.value);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function scramble(word) {
  let mixed = word;
  for (let i = 0; i < 8 && mixed === word; i += 1) mixed = shuffle(word.split("")).join("");
  return mixed.toUpperCase();
}

function colorExcept(key) {
  return pick(COLORS.filter((color) => color.k !== key));
}

function stroop() {
  const ink = pick(COLORS);
  const word = Math.random() < 0.7 ? colorExcept(ink.k) : ink;
  return {
    prompt: word.label.toUpperCase(),
    promptClass: ink.k,
    promptColor: ink.hex,
    hint: "Tap the ink color",
    options: shuffle([ink, ...shuffle(COLORS.filter((color) => color.k !== ink.k)).slice(0, 3)]).map((color) => ({ label: color.label, value: color.k, color: color.hex })),
    answer: ink.k,
  };
}

function matchColor() {
  const target = pick(COLORS);
  return {
    prompt: target.label.toUpperCase(),
    hint: "Tap that color",
    options: shuffle([target, ...shuffle(COLORS.filter((color) => color.k !== target.k)).slice(0, 3)]).map((color) => ({ label: color.label, value: color.k, color: color.hex })),
    answer: target.k,
  };
}

function oddOne() {
  const shape = pick(SHAPES);
  const odd = pick(SHAPES.filter((item) => item !== shape));
  const options = shuffle([shape, shape, shape, odd]).map((label, index) => ({ label, value: String(index), raw: label }));
  const answer = String(options.findIndex((option) => option.raw === odd));
  return { prompt: "Which does not belong?", hint: "Find the odd tile", options, answer };
}

function direction() {
  const arrows = [
    { label: "↑", value: "down" },
    { label: "→", value: "left" },
    { label: "↓", value: "up" },
    { label: "←", value: "right" },
  ];
  const item = pick(arrows);
  return {
    prompt: item.label,
    hint: "Tap the opposite direction",
    options: [
      { label: "Up", value: "up" },
      { label: "Right", value: "right" },
      { label: "Down", value: "down" },
      { label: "Left", value: "left" },
    ],
    answer: item.value,
  };
}

function countPrompt() {
  const count = 2 + Math.floor(Math.random() * 6);
  const glyph = pick(["●", "✦", "■"]);
  return {
    prompt: Array.from({ length: count }, () => glyph).join(" "),
    hint: "How many?",
    options: shuffle([count, count + 1, Math.max(1, count - 1), count + 2]).map((value) => ({ label: String(value), value })),
    answer: count,
  };
}

function vowelCount(ctx) {
  const [word] = bankPick(WORDS, "studio:words", ([w]) => w, ctx);
  const count = [...word.toLowerCase()].filter((ch) => "aeiou".includes(ch)).length;
  const options = new Set([count]);
  while (options.size < 4) options.add(Math.max(0, count + (options.size === 1 ? 1 : options.size === 2 ? -1 : 2)));
  return {
    prompt: word.toUpperCase(),
    hint: "How many vowels?",
    options: shuffle([...options]).map((value) => ({ label: String(value), value })),
    answer: count,
  };
}

function mathPrompt() {
  const a = 2 + Math.floor(Math.random() * 12);
  const b = 2 + Math.floor(Math.random() * 10);
  const kind = pick(["+", "−", "×"]);
  const answer = kind === "+" ? a + b : kind === "−" ? Math.max(a, b) - Math.min(a, b) : a * b;
  const left = kind === "−" ? Math.max(a, b) : a;
  const right = kind === "−" ? Math.min(a, b) : b;
  const options = new Set([answer]);
  while (options.size < 4) {
    const delta = Math.floor(Math.random() * 9) - 4;
    options.add(answer + (delta === 0 ? 1 : delta));
  }
  return {
    prompt: `${left} ${kind} ${right}`,
    hint: "Solve it",
    options: shuffle([...options]).map((value) => ({ label: String(value), value })),
    answer,
  };
}

function compare(slug) {
  const a = 10 + Math.floor(Math.random() * 90);
  let b = 10 + Math.floor(Math.random() * 90);
  if (b === a) b += 3;
  if (slug === "estimate") {
    const target = 20 + Math.floor(Math.random() * 70);
    const close = target + (Math.random() < 0.5 ? 2 : -2);
    const far = target + (Math.random() < 0.5 ? 11 : -11);
    return {
      prompt: `Closer to ${target}?`,
      hint: "Tap the closer estimate",
      options: shuffle([close, far]).map((value) => ({ label: String(value), value })),
      answer: close,
    };
  }
  return {
    prompt: slug === "balance-scale" ? "Which side is heavier?" : "Which is larger?",
    hint: "Tap the bigger number",
    options: shuffle([a, b]).map((value) => ({ label: String(value), value })),
    answer: Math.max(a, b),
  };
}

function evenOdd() {
  const n = 4 + Math.floor(Math.random() * 40);
  return {
    prompt: String(n),
    hint: "Even or odd?",
    options: [
      { label: "Even", value: "even" },
      { label: "Odd", value: "odd" },
    ],
    answer: n % 2 === 0 ? "even" : "odd",
  };
}

function pattern() {
  const start = 2 + Math.floor(Math.random() * 8);
  const step = 2 + Math.floor(Math.random() * 4);
  const seq = [start, start + step, start + step * 2, start + step * 3];
  const answer = start + step * 4;
  const options = new Set([answer, answer + step, answer - step, answer + 1]);
  return {
    prompt: `${seq.join("  ·  ")}  ·  ?`,
    hint: "What comes next?",
    options: shuffle([...options]).map((value) => ({ label: String(value), value })),
    answer,
  };
}

function trueFalse() {
  const a = 3 + Math.floor(Math.random() * 9);
  const b = 3 + Math.floor(Math.random() * 9);
  const truth = a + b;
  const shown = Math.random() < 0.5 ? truth : truth + pick([-2, -1, 1, 2]);
  return {
    prompt: `${a} + ${b} = ${shown}`,
    hint: "True or false?",
    options: [
      { label: "True", value: "true" },
      { label: "False", value: "false" },
    ],
    answer: shown === truth ? "true" : "false",
  };
}

function category(slug, ctx) {
  if (slug === "compound") {
    const yes = bankPick(COMPOUNDS, "studio:compounds", (w) => w, ctx);
    const nos = shuffle(SIMPLE.filter((item) => item !== yes)).slice(0, 3);
    return {
      prompt: "Compound word",
      hint: "Which is a compound word?",
      options: shuffle([yes, ...nos]).map((label) => ({ label, value: label })),
      answer: yes,
    };
  }
  if (slug === "opposites") {
    const [word, answer, ...foils] = bankPick(OPPOSITES, "studio:opposites", ([w]) => w, ctx);
    return {
      prompt: word.toUpperCase(),
      hint: "Tap the opposite",
      options: shuffle([answer, ...foils]).map((label) => ({ label, value: label })),
      answer,
    };
  }
  if (slug === "synonym-hit") {
    const [word, answer, ...foils] = bankPick(SYNONYMS, "studio:synonyms", ([w]) => w, ctx);
    return {
      prompt: word.toUpperCase(),
      hint: "Tap the closest synonym",
      options: shuffle([answer, ...foils]).map((label) => ({ label, value: label })),
      answer,
    };
  }
  const pack = bankPick(CATEGORIES, "studio:categories", (p) => p.label, ctx);
  const yes = pick(pack.yes);
  const nos = shuffle(pack.no).slice(0, 3);
  return {
    prompt: pack.label,
    hint: slug === "word-sort" ? "Which belongs in this set?" : "Which belongs?",
    options: shuffle([yes, ...nos]).map((label) => ({ label, value: label })),
    answer: yes,
  };
}

function scrambleWord(ctx) {
  const [word, clue] = bankPick(WORDS, "studio:words", ([w]) => w, ctx);
  const options = shuffle([word, ...shuffle(WORDS.filter(([item]) => item !== word)).slice(0, 3).map(([item]) => item)]);
  return {
    prompt: scramble(word),
    hint: clue,
    options: options.map((label) => ({ label: label.toUpperCase(), value: label })),
    answer: word,
  };
}

function rhyme(slug, ctx) {
  if (slug === "homophone") {
    const [word, options] = bankPick(HOMOPHONES, "studio:homophones", ([w]) => w, ctx);
    return {
      prompt: word.toUpperCase(),
      hint: "Same sound, different spelling",
      options: shuffle(options).map((label) => ({ label, value: label })),
      answer: options[0],
    };
  }
  const [word, options] = bankPick(RHYMES, "studio:rhymes", ([w]) => w, ctx);
  return {
    prompt: word.toUpperCase(),
    hint: "Which rhymes?",
    options: shuffle(options).map((label) => ({ label, value: label })),
    answer: options[0],
  };
}

function missingLetter(slug, ctx) {
  const [word] = bankPick(WORDS, "studio:words", ([w]) => w, ctx);
  let index = Math.floor(Math.random() * word.length);
  if (slug === "first-letter" || slug === "prefix-lab") index = 0;
  if (slug === "suffix-lab" || slug === "plural-form") index = word.length - 1;
  const letter = word[index];
  const prompt = `${word.slice(0, index).toUpperCase()}_${word.slice(index + 1).toUpperCase()}`;
  const extras = shuffle(LETTERS.filter((item) => item !== letter.toUpperCase())).slice(0, 3);
  return {
    prompt,
    hint: slug === "first-letter" ? "Restore the first letter" : slug === "suffix-lab" ? "Restore the last letter" : "Missing letter",
    options: shuffle([letter.toUpperCase(), ...extras]).map((label) => ({ label, value: label })),
    answer: letter.toUpperCase(),
  };
}

function pairFlash() {
  const shown = shuffle(SHAPES).slice(0, 3);
  const answer = shown[0];
  const foils = SHAPES.filter((item) => !shown.includes(item)).slice(0, 3);
  return {
    flash: shown.join("  "),
    prompt: "Which was in the flash?",
    hint: "Hold it in mind",
    options: uniqueByValue(shuffle([answer, ...foils]).map((label) => ({ label, value: label }))),
    answer,
  };
}

function nback(history) {
  const letter = pick(LETTERS);
  const last = history.at(-1);
  const useRepeat = last && Math.random() < 0.45;
  const current = useRepeat ? last : letter === last ? pick(LETTERS.filter((item) => item !== last)) : letter;
  return {
    prompt: current,
    hint: history.length ? "Same as last?" : "Remember this",
    options: history.length
      ? [
          { label: "Same", value: "same" },
          { label: "New", value: "new" },
        ]
      : [{ label: "Got it", value: "new" }],
    answer: history.length && current === last ? "same" : "new",
    nextHistory: current,
    warmup: !history.length,
  };
}

function sequence(level) {
  const length = Math.min(6, 3 + Math.floor(level / 2));
  const path = Array.from({ length }, () => Math.floor(Math.random() * 4));
  return {
    sequence: path,
    prompt: "Replay the glow",
    hint: "Watch, then tap in order",
    options: [
      { label: "1", value: 0 },
      { label: "2", value: 1 },
      { label: "3", value: 2 },
      { label: "4", value: 3 },
    ],
    answer: path,
  };
}

export function makeRound(type, { history = [], level = 1, slug = "", bankSeen = null, onBankServe = null } = {}) {
  const ctx = onBankServe ? { seen: bankSeen || {}, serve: onBankServe } : null;
  switch (type) {
    case "stroop":
      return stroop();
    case "match-color":
      return matchColor();
    case "odd-one":
      return oddOne();
    case "direction":
      return direction();
    case "count":
      return slug === "vowel-count" ? vowelCount(ctx) : countPrompt();
    case "math":
      return mathPrompt();
    case "compare":
      return compare(slug);
    case "even-odd":
      return evenOdd();
    case "pattern":
      return pattern();
    case "true-false":
      return trueFalse();
    case "category":
      return category(slug, ctx);
    case "scramble":
      return scrambleWord(ctx);
    case "rhyme":
      return rhyme(slug, ctx);
    case "missing-letter":
      return missingLetter(slug, ctx);
    case "pair-flash":
      return pairFlash();
    case "nback":
      return nback(history);
    case "sequence":
      return sequence(level);
    case "wait-tap":
    case "go-nogo":
      return { prompt: "Ready", hint: type === "go-nogo" ? "Green go · red freeze" : "Wait for the flash", options: [], answer: "go" };
    default:
      return matchColor();
  }
}
