// spotDiff.test.mjs — Sharp Eyes (spot-the-difference): the answer
// key is the applied difference list, so it must be exactly right —
// verified here by independently re-deriving the differences from
// the two placement lists, never by trusting the key itself. Also
// covers difficulty mapping, tap mapping, themed worlds, flow
// rotation, and the no-repeat ledger across simulated sessions.
// Run: node tests/spotDiff.test.mjs

import assert from "node:assert/strict";
import { buildSpotPuzzle, checkSpotTap, flowThemeId, spotParams, spotScore, placedCountFor } from "../src/lib/spotDiff.js";
import { SPOT_THEMES, themeById } from "../src/lib/spotScenes.js";
import { GAME_META, SKILL_META, buildFallbackChallenges, deriveSkillScores, validateChallenges } from "../src/lib/playerProgress.js";
import { GAME_BANDS, SKILL_OF_GAME, successFraction } from "../src/lib/adaptive.js";

// ------------------------------------------------------- themed worlds
{
  assert.equal(SPOT_THEMES.length, 6, "six themed worlds ship");
  const ids = SPOT_THEMES.map((t) => t.id);
  assert.deepEqual(ids, ["garden", "city", "country", "gym", "office", "construction"]);
  // Library sizes: 30 per world at the overhaul; the Dec 22 floater
  // fix added painted flyer objects where a world's sky was short
  // of honest flyers (city +2, country +2, gym +1, construction +5).
  const OBJECT_COUNTS = { garden: 30, city: 32, country: 32, gym: 31, office: 30, construction: 35 };
  for (const theme of SPOT_THEMES) {
    assert.equal(theme.slots.length, 30, `${theme.id} has 30 slots`);
    assert.equal(theme.objects.length, OBJECT_COUNTS[theme.id], `${theme.id} has ${OBJECT_COUNTS[theme.id]} objects`);
    assert.ok(theme.objects.filter((o) => o.flippable).length >= 10, `${theme.id} has >= 10 flippable objects`);
    for (const obj of theme.objects) {
      assert.equal(obj.palettes.length, 3, `${obj.id} has 3 palettes (recolor always possible)`);
      for (const palette of obj.palettes) assert.equal(palette.length, 3, `${obj.id} palette is a triple`);
    }
    for (const [x, y] of theme.slots) {
      assert.ok(x >= 20 && x <= 380 && y >= 30 && y <= 285, `${theme.id} slot inside the scene`);
    }
  }
  // Flow rotation visits every world, then repeats.
  const visited = new Set();
  for (let plays = 0; plays < 6; plays += 1) visited.add(flowThemeId(1, plays));
  assert.equal(visited.size, 6, "flow rotation tours all six worlds");
  assert.equal(flowThemeId(1, 6), flowThemeId(1, 0), "flow rotation wraps");
  assert.notEqual(flowThemeId(2, 0), flowThemeId(1, 0), "leveling up also advances the tour");
}

// ------------------------------------------- difficulty mapping
{
  const expected = new Map([[1, 5], [2, 5], [3, 6], [5, 8], [7, 9], [10, 11], [15, 15], [21, 20], [50, 20]]);
  for (const [level, count] of expected) {
    assert.equal(spotParams(level).count, count, `level ${level} hides ${count} differences`);
  }
  let prev = 0;
  for (let level = 1; level <= 50; level += 1) {
    const { count } = spotParams(level);
    assert.ok(count >= prev, "difference count never decreases with level");
    prev = count;
  }
  assert.deepEqual(spotParams(1).types, ["remove", "add"], "level 1: only the easiest types");
  assert.ok(!spotParams(2).types.includes("move"), "moves locked before level 3");
  assert.ok(spotParams(3).types.includes("move"), "moves unlock at level 3");
  assert.ok(!spotParams(4).types.includes("resize"), "resizes locked before level 5");
  assert.ok(spotParams(5).types.includes("resize"), "resizes unlock at level 5");
  assert.ok(!spotParams(6).types.includes("recolor"), "recolors locked before level 7");
  assert.ok(spotParams(7).types.includes("recolor"), "recolors unlock at level 7");
  assert.ok(!spotParams(9).types.includes("flip"), "flips locked before level 10");
  assert.ok(spotParams(10).types.includes("flip"), "flips unlock at level 10");
  for (const theme of SPOT_THEMES) {
    let prevPlaced = 0;
    for (const level of [1, 5, 9, 15, 25]) {
      const placed = placedCountFor(theme, level);
      assert.ok(placed >= prevPlaced, "scenes get busier with level");
      assert.ok(placed <= theme.objects.length - 2, "room is always left for additions");
      prevPlaced = placed;
    }
  }
}

// ------------------------------ key exactness, derived independently
function deriveDiffs(puzzle) {
  const orig = new Map(puzzle.placements.map((p) => [p.key, p]));
  const variant = new Map(puzzle.variantPlacements.map((p) => [p.key, p]));
  const derived = [];
  for (const [key, o] of orig) {
    const v = variant.get(key);
    if (!v) { derived.push(`remove:${key}`); continue; }
    if (o.x !== v.x || o.y !== v.y) derived.push(`move:${key}`);
    if (o.scale !== v.scale) derived.push(`resize:${key}`);
    if (o.palette !== v.palette) derived.push(`recolor:${key}`);
    if (o.flip !== v.flip) derived.push(`flip:${key}`);
  }
  for (const key of variant.keys()) if (!orig.has(key)) derived.push(`add:${key}`);
  return derived.sort();
}

{
  for (const level of [1, 3, 5, 7, 10, 15, 21, 35]) {
    const params = spotParams(level);
    for (const theme of SPOT_THEMES) {
      for (let seed = 1; seed <= 10; seed += 1) {
        const puzzle = buildSpotPuzzle({ themeId: theme.id, seed: seed * 131 + level * 7, level });
        assert.equal(puzzle.count, params.count, `${theme.id} L${level}: exactly K differences`);
        assert.equal(puzzle.differences.length, params.count);
        const keyList = puzzle.differences.map((d) => `${d.type}:${d.key}`).sort();
        assert.deepEqual(deriveDiffs(puzzle), keyList, `${theme.id} L${level} seed${seed}: key matches an independent diff of the two scenes`);
        for (const diff of puzzle.differences) {
          assert.ok(params.types.includes(diff.type), `type ${diff.type} is unlocked at level ${level}`);
        }
        // Determinism: same seed rebuilds the identical puzzle.
        const rebuilt = buildSpotPuzzle({ themeId: theme.id, seed: seed * 131 + level * 7, level });
        assert.equal(rebuilt.fingerprint, puzzle.fingerprint, "same seed → same puzzle");
      }
    }
  }
}

// ------------------------------------------ composition honesty rules
{
  // Airborne slots only ever hold flyers (no bicycles in the sky),
  // in the original AND in the variant (adds obey the rule too),
  // and Her never appears twice in one scene.
  for (const theme of SPOT_THEMES) {
    const airSet = new Set(theme.airSlots);
    const flyerSet = new Set(theme.flyers);
    for (let seed = 1; seed <= 40; seed += 1) {
      for (const level of [1, 8, 16, 24]) {
        const puzzle = buildSpotPuzzle({ themeId: theme.id, seed: seed * 57 + level, level });
        for (const list of [puzzle.placements, puzzle.variantPlacements]) {
          const hers = list.filter((p) => p.objectId.endsWith("-her"));
          assert.ok(hers.length <= 1, `${theme.id}: Her appears at most once`);
          for (const placement of list) {
            if (airSet.has(placement.slotIndex)) {
              assert.ok(flyerSet.has(placement.objectId), `${theme.id}: ${placement.objectId} in an airborne slot is a flyer`);
            }
          }
          const slotsUsed = list.map((p) => p.slotIndex);
          assert.equal(new Set(slotsUsed).size, slotsUsed.length, `${theme.id}: no two objects share a slot`);
        }
      }
    }
  }
}

// --------------------------------- slot classification, pinned hard
{
  // The floater fix (Dec 22): the composition test above trusts
  // theme.flyers — but a WRONG flyers list is exactly how grounded
  // objects shipped in the sky (construction's "flyers" were a hard
  // hat and a tape measure; country's was the scarecrow). So the
  // classification is pinned here against an independent,
  // hand-written expectation, and the sweep below checks placements
  // against THIS list, never the theme's own.
  const EXPECTED_FLYERS = {
    garden: ["g-bee", "g-birdhouse", "g-butterfly", "g-dragonfly", "g-jar", "g-lantern", "g-owl", "g-windchime"],
    city: ["c-balloon", "c-drone", "c-kite", "c-pigeon", "c-seagull", "c-stringlights"],
    country: ["f-bee", "f-bird", "f-butterfly", "f-kite"],
    gym: ["y-banner", "y-medal", "y-rings", "y-scoreboard", "y-whistle"],
    office: ["o-award", "o-calendar", "o-chart", "o-clock", "o-plane"],
    construction: ["b-bird", "b-cranehook", "b-drone", "b-kite", "b-scaffoldlamp"],
  };
  for (const theme of SPOT_THEMES) {
    const expected = EXPECTED_FLYERS[theme.id];
    assert.deepEqual([...theme.flyers].sort(), [...expected].sort(), `${theme.id}: flyers list is the curated classification`);
    const objectIds = new Set(theme.objects.map((o) => o.id));
    for (const id of theme.flyers) assert.ok(objectIds.has(id), `${theme.id}: flyer ${id} exists in the library`);
    assert.ok(theme.flyers.length >= theme.airSlots.length, `${theme.id}: enough flyers to fill every air slot`);
    for (const i of theme.airSlots) assert.ok(i >= 0 && i < theme.slots.length, `${theme.id}: air slot ${i} is a real slot`);
  }
  // Wide sweep: no grounded object in an air slot in either panel,
  // and no difference anchor ever leaves its slot's band — a move
  // cannot shove a grounded object up into the sky band, and an
  // airborne object cannot sink into the ground band.
  for (const theme of SPOT_THEMES) {
    const airSet = new Set(theme.airSlots);
    const flyerSet = new Set(EXPECTED_FLYERS[theme.id]);
    const airBottom = Math.max(...theme.airSlots.map((i) => theme.slots[i][1]));
    const groundTop = Math.min(...theme.slots.map((s, i) => (airSet.has(i) ? Infinity : s[1])));
    for (const level of [1, 3, 5, 7, 10, 15, 23, 30, 50]) {
      for (let seed = 1; seed <= 60; seed += 1) {
        const puzzle = buildSpotPuzzle({ themeId: theme.id, seed: seed * 977 + level * 131, level });
        for (const list of [puzzle.placements, puzzle.variantPlacements]) {
          for (const p of list) {
            if (airSet.has(p.slotIndex)) {
              assert.ok(flyerSet.has(p.objectId), `${theme.id} L${level} seed${seed}: grounded ${p.objectId} in air slot ${p.slotIndex}`);
            }
          }
        }
        const origByKey = new Map(puzzle.placements.map((p) => [p.key, p]));
        const variantByKey = new Map(puzzle.variantPlacements.map((p) => [p.key, p]));
        for (const diff of puzzle.differences) {
          const placed = diff.type === "add" ? variantByKey.get(diff.key) : origByKey.get(diff.key);
          assert.ok(placed, `${theme.id}: difference ${diff.id} resolves to a placement`);
          if (airSet.has(placed.slotIndex)) {
            assert.ok(diff.varAnchor.y <= airBottom + 42 + 1e-9, `${theme.id} L${level} seed${seed}: ${diff.type} anchor sank out of the air band`);
          } else {
            const floor = Math.max(groundTop - 8, placed.y - 16);
            assert.ok(diff.varAnchor.y >= floor - 1e-9, `${theme.id} L${level} seed${seed}: ${diff.type} on grounded ${diff.objectId} floated to y=${diff.varAnchor.y} (floor ${floor})`);
          }
        }
      }
    }
  }
}

// ------------------------------------------------------------ tap mapping
{
  const puzzle = buildSpotPuzzle({ themeId: "garden", seed: 4242, level: 12 });
  for (const diff of puzzle.differences) {
    const hitOriginal = checkSpotTap(puzzle, "original", diff.origAnchor.x / 400, diff.origAnchor.y / 300, new Set());
    assert.ok(hitOriginal, `tap on original finds ${diff.type}`);
    const hitVariant = checkSpotTap(puzzle, "variant", diff.varAnchor.x / 400, diff.varAnchor.y / 300, new Set());
    assert.ok(hitVariant, `tap on variant finds ${diff.type}`);
    const already = checkSpotTap(puzzle, "original", diff.origAnchor.x / 400, diff.origAnchor.y / 300, new Set([diff.id]));
    assert.notEqual(already?.id, diff.id, "found differences stop matching");
  }
  // Score stays inside the legal daily band.
  assert.equal(spotScore({ count: 5 }), 500);
  assert.equal(spotScore({ count: 20 }), 2000);
  assert.ok(spotScore({ count: 5, misses: 40, hintsUsed: 3 }) >= 100, "score floor holds");
  assert.ok(spotScore({ count: 12, misses: 2, hintsUsed: 1 }) === 1200 - 30 - 40);
}

// ------------------------------------------- ledger no-repeat, sessions
{
  for (const theme of SPOT_THEMES) {
    const seen = new Set();
    for (let session = 0; session < 60; session += 1) {
      const puzzle = buildSpotPuzzle({
        themeId: theme.id,
        seed: 9000 + session * 17,
        level: 4 + (session % 14),
        seenFingerprints: seen,
      });
      assert.ok(!seen.has(puzzle.fingerprint), `${theme.id}: puzzle repeated in session ${session}`);
      seen.add(puzzle.fingerprint);
    }
    assert.equal(seen.size, 60, `${theme.id}: 60 sessions, 60 distinct puzzles`);
  }
  // Raw space: 2,000 independent draws are effectively all distinct.
  const draws = new Set();
  for (let i = 0; i < 2000; i += 1) {
    const theme = SPOT_THEMES[i % SPOT_THEMES.length];
    const puzzle = buildSpotPuzzle({ themeId: theme.id, seed: 500000 + i * 31, level: 1 + (i % 24) });
    draws.add(puzzle.fingerprint);
  }
  assert.ok(draws.size >= 1990, `2,000 draws → ${draws.size} distinct puzzles (>= 1990)`);
}

// ------------------------------------------------------- app integration
{
  assert.equal(GAME_META.eyes.name, "Sharp Eyes");
  assert.equal(GAME_META.eyes.path, "/eyes");
  assert.ok(SKILL_META.some((s) => s.key === "observation"), "observation is a tracked skill");
  assert.equal(SKILL_OF_GAME.eyes, "observation");
  assert.deepEqual(GAME_BANDS.eyes, { min: 300, max: 2000 });
  assert.equal(successFraction("eyes", { accuracy: 80 }), 0.8, "eyes rating consumes accuracy");
  const scores = deriveSkillScores({ stats: { eyes: { plays: 9, best: 1800, accuracy: 90 } } });
  assert.ok(scores.observation > 50, `observation skill derives from eyes stats (${scores.observation})`);
  // Fallback decks can include Sharp Eyes and still validate: with
  // every other skill trained up, observation is the weakest skill
  // and its game leads the deck.
  const trainedPlayer = {
    xp: 4000,
    stats: {
      block: { plays: 20, best: 1400 },
      "2048": { plays: 20, best: 4000, maxTile: 2048 },
      memory: { plays: 20, bestMoves: 12 },
      quiz: { plays: 20, best: 800 },
      focus: { plays: 20, best: 1500, accuracy: 100 },
      speed: { plays: 20, best: 1200, bestMs: 300 },
      math: { plays: 20, best: 1600, accuracy: 100 },
      word: { plays: 20, best: 1400, accuracy: 100 },
      tiles: { plays: 20, best: 1800, level: 9 },
      eyes: { plays: 0, best: 0, accuracy: 0 },
    },
  };
  let sawEyesDeck = false;
  for (let day = 1; day <= 31 && !sawEyesDeck; day += 1) {
    const date = `2027-05-${String(day).padStart(2, "0")}`;
    const deck = buildFallbackChallenges(date, trainedPlayer);
    assert.ok(validateChallenges(deck, date), `fallback deck validates on ${date}`);
    if (deck.some((c) => c.game === "eyes")) sawEyesDeck = true;
  }
  assert.ok(sawEyesDeck, "Sharp Eyes appears in fallback daily decks");
  const eyesDeck = [
    { game: "eyes", metric: "score", target: 1200, title: "Sharp Eyes", subtitle: "Find them all." },
    { game: "quiz", metric: "score", target: 500, title: "Q", subtitle: "s" },
    { game: "focus", metric: "score", target: 600, title: "F", subtitle: "s" },
    { game: "math", metric: "score", target: 700, title: "M", subtitle: "s" },
    { game: "word", metric: "score", target: 600, title: "W", subtitle: "s" },
  ];
  assert.ok(validateChallenges(eyesDeck, "2027-05-01"), "a deck containing eyes validates");
  assert.equal(themeById("nope").id, "garden", "unknown theme falls back to the garden");
}

console.log("spotDiff: all assertions passed");
