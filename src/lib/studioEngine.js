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
];
const RHYMES = [
  ["light", ["night", "stone", "brain"]],
  ["spark", ["dark", "plant", "focus"]],
  ["glow", ["flow", "quest", "cloud"]],
  ["calm", ["palm", "speed", "orbit"]],
  ["star", ["far", "river", "logic"]],
];
const CATEGORIES = [
  { label: "Animals", yes: ["tiger", "otter", "eagle"], no: ["table", "river", "cloud"] },
  { label: "Colors", yes: ["crimson", "azure", "amber"], no: ["circle", "piano", "storm"] },
  { label: "Tools", yes: ["hammer", "wrench", "pliers"], no: ["violin", "orchid", "comet"] },
];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function shuffle(list) {
  return [...list].sort(() => Math.random() - 0.5);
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
    { label: "↑", value: "down", answerLabel: "opposite down" },
    { label: "→", value: "left", answerLabel: "opposite left" },
    { label: "↓", value: "up", answerLabel: "opposite up" },
    { label: "←", value: "right", answerLabel: "opposite right" },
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

function mathPrompt() {
  const a = 2 + Math.floor(Math.random() * 12);
  const b = 2 + Math.floor(Math.random() * 10);
  const kind = pick(["+", "−", "×"]);
  const answer = kind === "+" ? a + b : kind === "−" ? Math.max(a, b) - Math.min(a, b) : a * b;
  const left = kind === "−" ? Math.max(a, b) : a;
  const right = kind === "−" ? Math.min(a, b) : b;
  const options = new Set([answer]);
  while (options.size < 4) options.add(Math.max(0, answer + (Math.floor(Math.random() * 9) - 4 || 1)));
  return {
    prompt: `${left} ${kind} ${right}`,
    hint: "Solve it",
    options: shuffle([...options]).map((value) => ({ label: String(value), value })),
    answer,
  };
}

function compare() {
  const a = 10 + Math.floor(Math.random() * 90);
  let b = 10 + Math.floor(Math.random() * 90);
  if (b === a) b += 3;
  return {
    prompt: "Which is larger?",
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

function category() {
  const pack = pick(CATEGORIES);
  const yes = pick(pack.yes);
  const no = pick(pack.no);
  const options = shuffle([yes, no, pick(pack.yes.filter((item) => item !== yes)), pick(pack.no.filter((item) => item !== no))]);
  const answer = options.find((label) => pack.yes.includes(label)) || yes;
  return {
    prompt: pack.label,
    hint: "Which belongs?",
    options: options.map((label) => ({ label, value: label })),
    answer,
  };
}

function scrambleWord() {
  const [word, clue] = pick(WORDS);
  const options = shuffle([word, ...shuffle(WORDS.filter(([item]) => item !== word)).slice(0, 3).map(([item]) => item)]);
  return {
    prompt: scramble(word),
    hint: clue,
    options: options.map((label) => ({ label: label.toUpperCase(), value: label })),
    answer: word,
  };
}

function rhyme() {
  const [word, options] = pick(RHYMES);
  return {
    prompt: word.toUpperCase(),
    hint: "Which rhymes?",
    options: shuffle(options).map((label) => ({ label, value: label })),
    answer: options[0],
  };
}

function missingLetter() {
  const [word] = pick(WORDS);
  const index = Math.floor(Math.random() * word.length);
  const letter = word[index];
  const prompt = `${word.slice(0, index).toUpperCase()}_${word.slice(index + 1).toUpperCase()}`;
  const extras = shuffle(LETTERS.filter((item) => item !== letter.toUpperCase())).slice(0, 3);
  return {
    prompt,
    hint: "Missing letter",
    options: shuffle([letter.toUpperCase(), ...extras]).map((label) => ({ label, value: label })),
    answer: letter.toUpperCase(),
  };
}

function pairFlash() {
  const shown = shuffle(SHAPES).slice(0, 3);
  const answer = pick(shown);
  const foil = pick(SHAPES.filter((item) => !shown.includes(item)));
  return {
    flash: shown.join("  "),
    prompt: "Which was in the flash?",
    hint: "Hold it in mind",
    options: shuffle([answer, foil, pick(shown.filter((item) => item !== answer)), pick(SHAPES.filter((item) => item !== answer && item !== foil))]).map((label) => ({ label, value: label })),
    answer,
  };
}

function nback(history) {
  const letter = pick(LETTERS);
  const last = history.at(-1);
  const useRepeat = last && Math.random() < 0.45;
  const current = useRepeat ? last : letter;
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

export function makeRound(type, { history = [], level = 1 } = {}) {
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
      return countPrompt();
    case "math":
      return mathPrompt();
    case "compare":
      return compare();
    case "even-odd":
      return evenOdd();
    case "pattern":
      return pattern();
    case "true-false":
      return trueFalse();
    case "category":
      return category();
    case "scramble":
      return scrambleWord();
    case "rhyme":
      return rhyme();
    case "missing-letter":
      return missingLetter();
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
