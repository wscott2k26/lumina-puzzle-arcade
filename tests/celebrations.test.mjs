import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CONFETTI_BASE,
  DANCE_BASE,
  MILESTONE_GRANTS,
  PRAISE_BASE,
  PRAISE_EXTRA,
  availableConfetti,
  availableDances,
  availablePraise,
  getUnlockedIds,
  grantUnlocksFor,
  pickNoRepeat,
} from "../src/lib/celebrations.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");

// --- The variety engine: never the same twice in a row --------------
for (const pool of [CONFETTI_BASE, DANCE_BASE, PRAISE_BASE, ["a", "b"]]) {
  for (const r of [0, 0.25, 0.5, 0.75, 0.999]) {
    const next = pickNoRepeat(pool, pool[0], () => r);
    assert.notEqual(next, pool[0], "pickNoRepeat excludes the last-used element");
    assert.ok(pool.includes(next), "pickNoRepeat stays inside the pool");
  }
}
assert.equal(pickNoRepeat(["only"], "only"), "only", "a one-element pool returns its element");
assert.equal(pickNoRepeat([], "x"), null, "an empty pool returns null");

// Long-run simulation: 500 consecutive draws, no back-to-back repeat.
for (const pool of [CONFETTI_BASE, DANCE_BASE, PRAISE_BASE]) {
  let last = null;
  for (let i = 0; i < 500; i += 1) {
    const next = pickNoRepeat(pool, last);
    assert.notEqual(next, last, `no repeat in ${pool[0]} pool at draw ${i}`);
    last = next;
  }
}

// --- Pools grow only through milestone unlocks -----------------------
assert.deepEqual(availableConfetti([]), CONFETTI_BASE, "base confetti pool is the four launch styles");
assert.ok(!availableConfetti([]).includes("star-shower"), "star-shower starts locked");
assert.ok(availableConfetti(["confetti:star-shower"]).includes("star-shower"), "streak-7 unlock adds star-shower");
assert.ok(!availableConfetti(["confetti:star-shower"]).includes("aurora"), "aurora stays locked until streak-30");
assert.ok(availableConfetti(["confetti:star-shower", "confetti:aurora"]).includes("aurora"));
assert.deepEqual(availableDances([]), DANCE_BASE, "base dance pool is the three launch moves");
assert.ok(availableDances(["dance:wiggle"]).includes("wiggle"), "level-5 unlock adds the wiggle");
assert.ok(!availableDances([]).includes("victory"), "victory leap starts locked");
assert.equal(availablePraise([]).length, PRAISE_BASE.length, "praise pool starts at the base lines");
assert.equal(availablePraise(["praise:extra"]).length, PRAISE_BASE.length + PRAISE_EXTRA.length, "praise:extra grows the praise pool");

// --- Milestone grants: right elements, granted once ------------------
assert.deepEqual(MILESTONE_GRANTS["streak-7"], ["confetti:star-shower"]);
assert.ok(MILESTONE_GRANTS["streak-30"].includes("confetti:aurora"));
assert.ok(MILESTONE_GRANTS["streak-100"].includes("dance:victory"));
assert.ok(MILESTONE_GRANTS["level-up"].includes("dance:wiggle"));

const before = getUnlockedIds();
const fresh = grantUnlocksFor("streak-7");
assert.deepEqual(fresh, ["confetti:star-shower"], "first streak-7 grant is news");
assert.ok(getUnlockedIds().includes("confetti:star-shower"), "the unlock persists in the pool state");
assert.equal(getUnlockedIds().length, before.length + 1, "exactly one unlock was added");
assert.deepEqual(grantUnlocksFor("streak-7"), [], "granting twice grants nothing the second time");
assert.deepEqual(grantUnlocksFor("achievement"), [], "plain achievements grant no elements");

// --- The beeps are dead ----------------------------------------------
const feedback = read("src/lib/gameFeedback.js");
assert.ok(!/createOscillator|OscillatorNode|AudioContext/.test(feedback), "gameFeedback contains no oscillator synthesis");
assert.match(feedback, /celebrationAudio/, "gameFeedback plays real recordings via celebrationAudio");

// --- Every referenced sound file exists and is credited -------------
const soundFiles = [
  "pop-1.mp3", "pop-2.mp3", "pop-3.mp3",
  "glock-c.mp3", "glock-d.mp3", "glock-e.mp3", "glock-g.mp3",
  "chime-chord.mp3", "bell-milestone.mp3",
  "cheer-clear-a.mp3", "cheer-clear-b.mp3", "cheer-triumph.mp3",
  "praise-hurray.mp3", "tok-fail.mp3",
];
const credits = read("public/sounds/CREDITS.md");
for (const file of soundFiles) {
  assert.ok(existsSync(join(root, "public/sounds", file)), `${file} exists in public/sounds`);
  assert.ok(credits.includes(file), `${file} is credited in CREDITS.md`);
}
for (const scene of ["ambience-rain.mp3", "ambience-garden.mp3", "ambience-ocean.mp3", "ambience-dawn.mp3"]) {
  assert.ok(existsSync(join(root, "public/sounds", scene)), `${scene} still exists`);
}
assert.match(credits, /SpliceSound/, "the new rain recording is credited");
assert.match(credits, /Borgory/, "the cricket-forward garden recording is credited");
assert.match(credits, /BBC Sound Effects[\s\S]*?Excluded/, "the library survey records the BBC exclusion");

// --- Wiring: every game surface fires its tier -----------------------
for (const [path, marker] of [
  ["src/pages/Quiz.jsx", "celebrateClear"],
  ["src/pages/MemoryMatch.jsx", "celebrateClear"],
  ["src/pages/Game2048.jsx", "celebrateClear"],
  ["src/pages/ColorFocus.jsx", "celebrateClear"],
  ["src/pages/MathSprint.jsx", "celebrateClear"],
  ["src/pages/WordSpark.jsx", "celebrateClear"],
  ["src/pages/QuickTap.jsx", "celebrateClear"],
  ["src/pages/TileCalm.jsx", "celebrateClear"],
  ["src/pages/StudioPlay.jsx", "celebrateClear"],
  ["src/hooks/useQuiz.js", "celebrateSpark"],
  ["src/hooks/useMemory.js", "celebrateSpark"],
  ["src/hooks/useBlockFlow.js", "celebrateClear"],
  ["src/hooks/use2048.js", "celebrateSpark"],
  ["src/context/PlayerContext.jsx", "celebrateTriumph"],
  ["src/context/PlayerContext.jsx", "celebrateMilestone"],
  ["src/App.jsx", "CelebrationOverlay"],
]) {
  assert.ok(read(path).includes(marker), `${path} wires ${marker}`);
}

console.log("celebrations.test.mjs: all assertions passed");
