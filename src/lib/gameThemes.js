export const GAME_THEMES = {
  focus: {
    skill: "Focus",
    world: "world-focus",
    from: "#e11d48",
    to: "#fb7185",
    glow: "rgba(244, 63, 94, .55)",
  },
  speed: {
    skill: "Speed",
    world: "world-speed",
    from: "#d97706",
    to: "#fbbf24",
    glow: "rgba(251, 191, 36, .52)",
  },
  memory: {
    skill: "Memory",
    world: "world-memory",
    from: "#6d28d9",
    to: "#c4b5fd",
    glow: "rgba(167, 139, 250, .52)",
  },
  tiles: {
    skill: "Memory",
    world: "world-tiles",
    from: "#0f766e",
    to: "#2dd4bf",
    glow: "rgba(45, 212, 191, .5)",
  },
  math: {
    skill: "Math",
    world: "world-math",
    from: "#0284c7",
    to: "#22d3ee",
    glow: "rgba(3, 191, 252, .52)",
  },
  word: {
    skill: "Words",
    world: "world-word",
    from: "#ea580c",
    to: "#fdba74",
    glow: "rgba(251, 146, 60, .52)",
  },
  block: {
    skill: "Logic",
    world: "world-block",
    from: "#024fc0",
    to: "#60a5fa",
    glow: "rgba(2, 79, 192, .55)",
  },
  "2048": {
    skill: "Logic",
    world: "world-merge",
    from: "#b45309",
    to: "#f59e0b",
    glow: "rgba(245, 158, 11, .5)",
  },
  eyes: {
    skill: "Observation",
    world: "world-eyes",
    from: "#a21caf",
    to: "#f0abfc",
    glow: "rgba(217, 70, 239, .5)",
  },
  quiz: {
    skill: "Knowledge",
    world: "world-quiz",
    from: "#15803d",
    to: "#86efac",
    glow: "rgba(74, 222, 128, .48)",
  },
};

export const SKILL_THEMES = {
  memory: { from: "#7c3aed", to: "#c4b5fd" },
  focus: { from: "#e11d48", to: "#fb7185" },
  speed: { from: "#d97706", to: "#fbbf24" },
  math: { from: "#0284c7", to: "#22d3ee" },
  logic: { from: "#024fc0", to: "#60a5fa" },
  words: { from: "#ea580c", to: "#fdba74" },
  observation: { from: "#a21caf", to: "#f0abfc" },
};

export function gameTheme(key) {
  return GAME_THEMES[key] || GAME_THEMES.focus;
}

// Skill Lab parent games (v3.2.1, Storm And Me Standard §2): every
// distinct game gets its OWN palette and glyph — never one color and
// one avatar copied across a whole category. Pairs are unique per
// game; icons are lucide names mapped in StudioLab / StudioPlay.
export const STUDIO_GAME_THEMES = {
  stroop: { from: "#e11d48", to: "#fb7185", glow: "rgba(244, 63, 94, .55)", icon: "palette" },
  "match-color": { from: "#db2777", to: "#f9a8d4", glow: "rgba(244, 114, 182, .5)", icon: "swatch" },
  "odd-one": { from: "#4f46e5", to: "#a5b4fc", glow: "rgba(129, 140, 248, .5)", icon: "shapes" },
  direction: { from: "#0284c7", to: "#22d3ee", glow: "rgba(34, 211, 238, .5)", icon: "compass" },
  count: { from: "#65a30d", to: "#a3e635", glow: "rgba(163, 230, 53, .48)", icon: "hash" },
  "go-nogo": { from: "#059669", to: "#6ee7b7", glow: "rgba(52, 211, 153, .5)", icon: "hand" },
  "wait-tap": { from: "#d97706", to: "#fbbf24", glow: "rgba(251, 191, 36, .52)", icon: "timer" },
  sequence: { from: "#7c3aed", to: "#c4b5fd", glow: "rgba(167, 139, 250, .52)", icon: "list-ordered" },
  "pair-flash": { from: "#9333ea", to: "#d8b4fe", glow: "rgba(192, 132, 252, .5)", icon: "zap" },
  nback: { from: "#2563eb", to: "#93c5fd", glow: "rgba(96, 165, 250, .5)", icon: "history" },
  math: { from: "#0369a1", to: "#38bdf8", glow: "rgba(56, 189, 248, .5)", icon: "calculator" },
  compare: { from: "#0f766e", to: "#5eead4", glow: "rgba(45, 212, 191, .5)", icon: "scale" },
  "even-odd": { from: "#ea580c", to: "#fdba74", glow: "rgba(251, 146, 60, .52)", icon: "binary" },
  pattern: { from: "#ca8a04", to: "#fde047", glow: "rgba(250, 204, 21, .45)", icon: "puzzle" },
  category: { from: "#0891b2", to: "#67e8f9", glow: "rgba(103, 232, 249, .48)", icon: "layers" },
  "true-false": { from: "#991b1b", to: "#f87171", glow: "rgba(248, 113, 113, .5)", icon: "split" },
  "missing-letter": { from: "#9a3412", to: "#fb923c", glow: "rgba(251, 146, 60, .5)", icon: "type" },
  scramble: { from: "#a21caf", to: "#f0abfc", glow: "rgba(232, 121, 249, .5)", icon: "shuffle" },
  rhyme: { from: "#16a34a", to: "#4ade80", glow: "rgba(74, 222, 128, .48)", icon: "music" },
};

export function studioGameTheme(type) {
  return STUDIO_GAME_THEMES[type] || STUDIO_GAME_THEMES.stroop;
}
