import assert from "node:assert/strict";
import { STUDIO_DRILLS, studioBySlug, studioBySkill } from "../src/lib/studioCatalog.js";
import { makeRound } from "../src/lib/studioEngine.js";

assert.ok(STUDIO_DRILLS.length >= 100, `expected 100+ drills, got ${STUDIO_DRILLS.length}`);
assert.equal(new Set(STUDIO_DRILLS.map((drill) => drill.slug)).size, STUDIO_DRILLS.length);

const groups = studioBySkill();
for (const skill of ["focus", "speed", "memory", "math", "logic", "words"]) {
  assert.ok((groups[skill] || []).length >= 12, `${skill} should have a full lab`);
}

assert.ok(studioBySlug("rose-ink"));
assert.equal(studioBySlug("missing"), null);

const stroop = makeRound("stroop");
assert.ok(stroop.options.length >= 2);
assert.ok(stroop.options.some((option) => option.value === stroop.answer));

const math = makeRound("math");
assert.equal(typeof math.answer, "number");

const sequence = makeRound("sequence", { level: 3 });
assert.ok(Array.isArray(sequence.answer));
assert.ok(sequence.answer.length >= 3);

console.log(`studio catalog tests passed (${STUDIO_DRILLS.length} drills)`);
