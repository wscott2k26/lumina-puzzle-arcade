// spotPainted.test.mjs — Sharp Eyes painted-art sets. Her Garden is
// the proof world for the painted pipeline: this suite pins that
// every object the engine can place in the garden resolves to a
// real painted sprite file that exists, is a WebP, and carries an
// alpha channel (a sprite without alpha is a rectangle, not a
// sprite), that built puzzles across seeds and levels never reach
// for an object the set doesn't cover, and that the painted scope
// stays exactly one world until the pipeline is proven.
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
  assert.deepEqual(Object.keys(PAINTED_SETS), ["garden"], "painted scope is Her Garden only");
  for (const theme of SPOT_THEMES) {
    if (theme.id === "garden") continue;
    assert.equal(paintedSetFor(theme.id), null, `${theme.id} must stay vector for now`);
  }
}

// ------------------------------------------------- manifest vs files
const garden = themeById("garden");
const set = paintedSetFor("garden");
assert.ok(set, "garden has a painted set");
let totalBytes = 0;
{
  const backdropPath = publicFile(set.backdrop);
  assert.equal(existsSync(backdropPath), true, "painted backdrop file exists");
  totalBytes += statSync(backdropPath).size;

  assert.equal(
    Object.keys(set.sprites).length,
    garden.objects.length,
    "a sprite entry for every garden object",
  );
  for (const obj of garden.objects) {
    const href = paintedSpriteFor(set, obj.id);
    assert.ok(href, `${obj.id} resolves to a painted sprite`);
    const path = publicFile(href);
    assert.equal(existsSync(path), true, `${obj.id} sprite file exists (${href})`);
    const size = statSync(path).size;
    assert.ok(size > 4000 && size < 150000, `${obj.id} sprite size sane (${size})`);
    assert.equal(webpHasAlpha(path), true, `${obj.id} sprite carries an alpha channel`);
    totalBytes += size;
  }
  // The bundle-weight budget this proof is judged on: one painted
  // world must stay near ~1.4 MB all-in (backdrop + 30 sprites).
  assert.ok(totalBytes < 1_600_000, `garden painted payload too heavy: ${totalBytes}`);
}

// ------------------------------------------------------- recolor path
{
  // Every object carries per-object recolor specs: palette 0 is the
  // painting as made, palettes 1 and 2 are real, mutually different
  // filter specs — a recolor difference must always be visible, and
  // no object may fall back to a shared global rotation.
  for (const obj of garden.objects) {
    const specs = set.recolor[obj.id];
    assert.ok(Array.isArray(specs), `${obj.id} has recolor specs`);
    assert.equal(specs.length, obj.palettes.length, `${obj.id} one spec per palette`);
    assert.equal(specs[0], null, `${obj.id} palette 0 renders as painted`);
    for (const spec of specs.slice(1)) {
      assert.ok(spec && typeof spec === "object", `${obj.id} palettes 1+ carry a filter spec`);
      assert.ok(
        spec.hue || spec.sat || spec.tint,
        `${obj.id} recolor spec changes something (hue, sat or tint)`,
      );
      if (spec.tint) assert.equal(spec.tint.length, 3, `${obj.id} tint is an RGB triple`);
    }
    assert.notDeepEqual(specs[1], specs[2], `${obj.id} palettes 1 and 2 differ`);
    assert.equal(
      paintedRecolorFor(set, obj.id, 0),
      null,
      `${obj.id} palette 0 resolves to no filter`,
    );
    assert.deepEqual(
      paintedRecolorFor(set, obj.id, 1),
      specs[1],
      `${obj.id} palette 1 resolves to its spec`,
    );
  }
  assert.equal(paintedRecolorFor(null, "g-her", 1), null, "no set, no recolor");
}

// ------------------------------------------- puzzles stay resolvable
{
  const exercised = new Set();
  for (const level of [1, 3, 5, 7, 10, 15, 23, 30]) {
    for (let seed = 1; seed <= 40; seed += 1) {
      const puzzle = buildSpotPuzzle({ themeId: "garden", seed: seed * 977 + level, level });
      for (const list of [puzzle.placements, puzzle.variantPlacements]) {
        for (const placement of list) {
          exercised.add(placement.objectId);
          const href = paintedSpriteFor(set, placement.objectId);
          assert.ok(href, `level ${level} seed ${seed}: ${placement.objectId} has a sprite`);
          assert.equal(
            existsSync(publicFile(href)),
            true,
            `level ${level} seed ${seed}: ${placement.objectId} sprite file exists`,
          );
        }
      }
    }
  }
  assert.equal(exercised.size, garden.objects.length, "seeded draws exercise the whole garden library");
}

// ---------------------------------------------------- renderer wiring
{
  const scene = readFileSync(join(root, "src/components/lumina/SpotScene.jsx"), "utf8");
  assert.match(scene, /paintedSetFor/, "SpotScene consults the painted manifest");
  assert.match(scene, /painted\.backdrop/, "SpotScene renders the painted backdrop");
  assert.match(scene, /paintedSpriteFor/, "SpotScene resolves placements to sprites");
}
