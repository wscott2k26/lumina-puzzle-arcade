import assert from "node:assert/strict";
import {
  STUDIO_DRILLS,
  STUDIO_GAMES,
  studioBySlug,
  studioGameById,
  studioGamesBySkill,
  studioNextVariant,
} from "../src/lib/studioCatalog.js";
import { STUDIO_GAME_THEMES } from "../src/lib/gameThemes.js";
import { makeRound } from "../src/lib/studioEngine.js";

// v3.2.1 — the suites assert the STANDARD, not the padding (Storm
// And Me Standard §2 + §8.8). The catalog's top level is 19 distinct
// games; the 108 drills are their labeled levels, never "108 games".
assert.equal(STUDIO_GAMES.length, 19, `expected 19 distinct games, got ${STUDIO_GAMES.length}`);
assert.equal(new Set(STUDIO_GAMES.map((game) => game.id)).size, STUDIO_GAMES.length, "game ids must be unique");
assert.equal(STUDIO_DRILLS.length, 108, `expected 108 levels, got ${STUDIO_DRILLS.length}`);
assert.equal(new Set(STUDIO_DRILLS.map((drill) => drill.slug)).size, STUDIO_DRILLS.length);
assert.equal(new Set(STUDIO_DRILLS.map((drill) => drill.title)).size, STUDIO_DRILLS.length);

// Every level belongs to a real parent game and carries its ladder
// position; ladders are contiguous from 1 within each (game, skill).
const ladders = new Map();
for (const drill of STUDIO_DRILLS) {
  assert.ok(studioGameById(drill.gameId), `${drill.slug} has no parent game`);
  assert.equal(drill.gameId, drill.type, `${drill.slug} gameId must be its engine`);
  assert.ok(Number.isInteger(drill.level) && drill.level >= 1, `${drill.slug} needs a level`);
  assert.equal(drill.gameTitle, studioGameById(drill.gameId).title);
  const key = `${drill.gameId}:${drill.skill}`;
  if (!ladders.has(key)) ladders.set(key, []);
  ladders.get(key).push(drill.level);
}
for (const [key, levels] of ladders) {
  const sorted = [...levels].sort((a, b) => a - b);
  assert.deepEqual(sorted, sorted.map((_, i) => i + 1), `${key} ladder must run 1..n`);
}

// Distinct art per game (Standard §2): every game has its own theme,
// no two games share a palette pair, and no two share a glyph.
const pairs = new Set();
const icons = new Set();
for (const game of STUDIO_GAMES) {
  const theme = STUDIO_GAME_THEMES[game.id];
  assert.ok(theme, `${game.id} has no theme in STUDIO_GAME_THEMES`);
  assert.ok(theme.from && theme.to && theme.from !== theme.to, `${game.id} theme needs a gradient`);
  const pair = `${theme.from}|${theme.to}`;
  assert.ok(!pairs.has(pair), `${game.id} reuses another game's palette ${pair}`);
  pairs.add(pair);
  assert.ok(theme.icon, `${game.id} has no glyph`);
  assert.ok(!icons.has(theme.icon), `${game.id} reuses another game's glyph ${theme.icon}`);
  icons.add(theme.icon);
}

// The Lab groups by skill into parent games whose levels sum back
// to the full level count — nothing lost, nothing double-counted.
const groups = studioGamesBySkill();
let variantTotal = 0;
for (const skill of ["focus", "speed", "memory", "math", "logic", "words"]) {
  assert.ok((groups[skill] || []).length >= 2, `${skill} should offer multiple distinct games`);
  for (const { game, variants } of groups[skill]) {
    assert.ok(game && variants.length >= 1, `${skill} group is malformed`);
    assert.ok(variants.every((drill) => drill.gameId === game.id && drill.skill === skill));
    variantTotal += variants.length;
  }
}
assert.equal(variantTotal, STUDIO_DRILLS.length, "grouped levels must cover the whole catalog exactly once");

// Level ladders advance: Rose Ink (Stroop Clash L1) climbs to Color
// Trap (L2); the last Stroop level has no next.
assert.equal(studioNextVariant(studioBySlug("rose-ink"))?.slug, "color-trap");
assert.equal(studioNextVariant(studioBySlug("word-mirage")), null);

assert.ok(studioBySlug("rose-ink"));
assert.equal(studioBySlug("missing"), null);

function assertRound(round, type) {
  if (type === "wait-tap" || type === "go-nogo") return;
  assert.ok(round);
  if (type === "sequence") {
    assert.ok(Array.isArray(round.answer));
    return;
  }
  const values = round.options.map((option) => option.value);
  assert.ok(round.options.length >= 2, `${type} needs choices`);
  assert.ok(round.options.some((option) => option.value === round.answer), `${type} answer missing from options`);
  if (type !== "odd-one") {
    assert.equal(new Set(values.map(String)).size, values.length, `${type} duplicate options`);
  }
}

for (const drill of STUDIO_DRILLS) {
  assertRound(makeRound(drill.type, { slug: drill.slug, history: ["A"], level: 2 }), drill.type);
}

const stroop = makeRound("stroop");
assert.ok(stroop.options.length >= 2);
assert.ok(stroop.options.some((option) => option.value === stroop.answer));

const math = makeRound("math");
assert.equal(typeof math.answer, "number");

const sequence = makeRound("sequence", { level: 3 });
assert.ok(Array.isArray(sequence.answer));
assert.ok(sequence.answer.length >= 3);

const category = makeRound("category", { slug: "category-word" });
const yesCount = category.options.filter((option) => option.value === category.answer).length;
assert.equal(yesCount, 1);

const pair = makeRound("pair-flash");
assert.equal(pair.options.filter((option) => option.value === pair.answer).length, 1);
assert.equal(new Set(pair.options.map((option) => option.value)).size, pair.options.length);

const vowels = makeRound("count", { slug: "vowel-count" });
assert.match(String(vowels.prompt), /[A-Z]+/);
assert.equal(typeof vowels.answer, "number");

const nbackWarm = makeRound("nback", { history: [] });
assert.equal(nbackWarm.warmup, true);
const nbackPlay = makeRound("nback", { history: ["B"] });
assert.equal(nbackPlay.options.length, 2);

console.log(`studio catalog tests passed (${STUDIO_GAMES.length} games, ${STUDIO_DRILLS.length} levels)`);
