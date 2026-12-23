// spotPainted.test.mjs — Sharp Eyes painted-art sets. All six
// worlds are painted (owner verdict Dec 22, 2026: "Roll it — paint
// all six worlds"). This suite pins, per world: every object the
// engine can place resolves to a real painted sprite file that
// exists, is a WebP, and carries an alpha channel (a sprite
// without alpha is a rectangle, not a sprite); built puzzles
// across seeds and levels never reach for an object the set
// doesn't cover; every object carries per-object recolor specs;
// and the whole six-world payload stays inside its pinned budget
// (measured 4.74 MB at the rollout, budget set with headroom).
// Run: node tests/spotPainted.test.mjs

import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { PAINTED_SETS, paintedSetFor, paintedSpriteFor, paintedRecolorFor } from "../src/lib/spotPainted.js";
import { SPOT_THEMES, themeById } from "../src/lib/spotScenes.js";
import { buildSpotPuzzle } from "../src/lib/spotDiff.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicFile = (href) => join(root, "public", href.replace(/^\//, ""));

// A WebP declares alpha three ways: the VP8X feature flags (bit
// 0x10), an ALPH chunk (lossy with alpha), or the VP8L header's
// alpha-used bit (lossless). Walk the RIFF chunks and accept any.
function webpHasAlpha(path) {
  const buf = readFileSync(path);
  assert.equal(buf.subarray(0, 4).toString(), "RIFF", `${path} is not RIFF`);
  assert.equal(buf.subarray(8, 12).toString(), "WEBP", `${path} is not WebP`);
  let offset = 12;
  while (offset + 8 <= buf.length) {
    const fourcc = buf.subarray(offset, offset + 4).toString();
    const size = buf.readUInt32LE(offset + 4);
    const data = offset + 8;
    if (fourcc === "VP8X" && size >= 1 && (buf[data] & 0x10)) return true;
    if (fourcc === "ALPH") return true;
    if (fourcc === "VP8L" && size >= 5) {
      const header = buf.readUInt32LE(data + 1);
      if ((header >>> 28) & 1) return true;
    }
    offset = data + size + (size % 2);
  }
  return false;
}

// ------------------------------------------------------------ scope
{
  // Every shipped theme is painted — the vector scene renderer is
  // retired for these worlds, so a theme without a set is a bug,
  // not a fallback.
  assert.deepEqual(
    Object.keys(PAINTED_SETS).sort(),
    SPOT_THEMES.map((theme) => theme.id).sort(),
    "every Sharp Eyes theme has a painted set",
  );
  for (const theme of SPOT_THEMES) {
    assert.ok(paintedSetFor(theme.id), `${theme.id} resolves a painted set`);
  }
}

// ------------------------------------- per-world manifest vs files
// Per-world caps: the garden proof shipped at ~1.23 MB after its
// backdrop trim; the five rollout worlds measured 678–800 KB each.
const PER_WORLD_CAP = {
  garden: 1_600_000,
  city: 1_100_000,
  country: 1_100_000,
  gym: 1_100_000,
  office: 1_100_000,
  construction: 1_100_000,
};
// Total budget: measured 4.74 MB for all six worlds at the
// rollout; pinned with ~20% headroom for future sprite swaps.
const TOTAL_BUDGET = 5_700_000;
let grandTotal = 0;
for (const theme of SPOT_THEMES) {
  const set = paintedSetFor(theme.id);
  let worldBytes = 0;
  const backdropPath = publicFile(set.backdrop);
  assert.equal(existsSync(backdropPath), true, `${theme.id} painted backdrop file exists`);
  worldBytes += statSync(backdropPath).size;

  assert.equal(
    Object.keys(set.sprites).length,
    theme.objects.length,
    `${theme.id}: a sprite entry for every object`,
  );
  for (const obj of theme.objects) {
    const href = paintedSpriteFor(set, obj.id);
    assert.ok(href, `${theme.id}/${obj.id} resolves to a painted sprite`);
    const path = publicFile(href);
    assert.equal(existsSync(path), true, `${theme.id}/${obj.id} sprite file exists (${href})`);
    const size = statSync(path).size;
    assert.ok(size > 4000 && size < 150000, `${theme.id}/${obj.id} sprite size sane (${size})`);
    assert.equal(webpHasAlpha(path), true, `${theme.id}/${obj.id} sprite carries an alpha channel`);
    worldBytes += size;
  }
  assert.ok(
    worldBytes < PER_WORLD_CAP[theme.id],
    `${theme.id} painted payload too heavy: ${worldBytes}`,
  );
  grandTotal += worldBytes;
}
assert.ok(grandTotal < TOTAL_BUDGET, `six-world painted payload over budget: ${grandTotal}`);

// ------------------------------------------------------- recolor path
{
  // Every object in every world carries per-object recolor specs:
  // palette 0 is the painting as made, palettes 1 and 2 are real,
  // mutually different filter specs — a recolor difference must
  // always be visible, and no object may fall back to a shared
  // global rotation.
  for (const theme of SPOT_THEMES) {
    const set = paintedSetFor(theme.id);
    for (const obj of theme.objects) {
      const specs = set.recolor[obj.id];
      assert.ok(Array.isArray(specs), `${theme.id}/${obj.id} has recolor specs`);
      assert.equal(specs.length, obj.palettes.length, `${theme.id}/${obj.id} one spec per palette`);
      assert.equal(specs[0], null, `${theme.id}/${obj.id} palette 0 renders as painted`);
      for (const spec of specs.slice(1)) {
        assert.ok(spec && typeof spec === "object", `${theme.id}/${obj.id} palettes 1+ carry a filter spec`);
        assert.ok(
          spec.hue || spec.sat || spec.tint,
          `${theme.id}/${obj.id} recolor spec changes something (hue, sat or tint)`,
        );
        if (spec.tint) assert.equal(spec.tint.length, 3, `${theme.id}/${obj.id} tint is an RGB triple`);
      }
      assert.notDeepEqual(specs[1], specs[2], `${theme.id}/${obj.id} palettes 1 and 2 differ`);
      assert.equal(
        paintedRecolorFor(set, obj.id, 0),
        null,
        `${theme.id}/${obj.id} palette 0 resolves to no filter`,
      );
      assert.deepEqual(
        paintedRecolorFor(set, obj.id, 1),
        specs[1],
        `${theme.id}/${obj.id} palette 1 resolves to its spec`,
      );
    }
  }
  assert.equal(paintedRecolorFor(null, "g-her", 1), null, "no set, no recolor");
}

// ------------------------------------------- puzzles stay resolvable
{
  for (const theme of SPOT_THEMES) {
    const set = paintedSetFor(theme.id);
    const exercised = new Set();
    for (const level of [1, 3, 5, 7, 10, 15, 23, 30]) {
      for (let seed = 1; seed <= 40; seed += 1) {
        const puzzle = buildSpotPuzzle({ themeId: theme.id, seed: seed * 977 + level, level });
        for (const list of [puzzle.placements, puzzle.variantPlacements]) {
          for (const placement of list) {
            exercised.add(placement.objectId);
            const href = paintedSpriteFor(set, placement.objectId);
            assert.ok(href, `${theme.id} level ${level} seed ${seed}: ${placement.objectId} has a sprite`);
            assert.equal(
              existsSync(publicFile(href)),
              true,
              `${theme.id} level ${level} seed ${seed}: ${placement.objectId} sprite file exists`,
            );
          }
        }
      }
    }
    assert.equal(exercised.size, theme.objects.length, `${theme.id}: seeded draws exercise the whole library`);
  }
}

// ---------------------------------------------------- renderer wiring
{
  const scene = readFileSync(join(root, "src/components/lumina/SpotScene.jsx"), "utf8");
  assert.match(scene, /paintedSetFor/, "SpotScene consults the painted manifest");
  assert.match(scene, /painted\.backdrop/, "SpotScene renders the painted backdrop");
  assert.match(scene, /paintedSpriteFor/, "SpotScene resolves placements to sprites");
  // Grounding: painted placements sit in a soft contact shadow
  // drawn from the placement itself (identical across the
  // original/variant pair), skipped for airborne slots.
  assert.match(scene, /cshadow/, "SpotScene defines the painted contact-shadow gradient");
  assert.match(scene, /airSlots/, "SpotScene keeps airborne slots shadow-free");
}
