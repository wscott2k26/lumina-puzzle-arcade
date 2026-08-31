import assert from "node:assert/strict";
import { STUDIO_DRILLS, studioBySlug, studioBySkill } from "../src/lib/studioCatalog.js";
import { makeRound } from "../src/lib/studioEngine.js";

assert.ok(STUDIO_DRILLS.length >= 100, `expected 100+ drills, got ${STUDIO_DRILLS.length}`);
assert.equal(new Set(STUDIO_DRILLS.map((drill) => drill.slug)).size, STUDIO_DRILLS.length);
assert.equal(new Set(STUDIO_DRILLS.map((drill) => drill.title)).size, STUDIO_DRILLS.length);

const groups = studioBySkill();
for (const skill of ["focus", "speed", "memory", "math", "logic", "words"]) {
  assert.ok((groups[skill] || []).length >= 12, `${skill} should have a full lab`);
}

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

console.log(`studio catalog tests passed (${STUDIO_DRILLS.length} drills)`);
