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
