// spotDiff.js — Sharp Eyes engine. A puzzle is composed, never
// guessed: the engine places objects into a themed scene, renders
// the placement list twice (original + variant), and applies
// exactly K differences to the variant. The answer key IS the list
// of applied differences, so it is correct by construction — the
// same way professional spot-the-difference puzzles are built.
//
// Difficulty (spotParams): differences climb 5 → 20 with level, and
// subtler difference types unlock as the player grows — added and
// removed objects first (easiest to spot), then moves, then resizes,
// then recolors, then flips (hardest). Scenes also get busier:
// more placed objects at higher levels. Every served puzzle is
// fingerprinted (theme + placements + difference set) into the
// no-repeat ledger, so a combination never repeats until the space
// is honestly exhausted — see the volume note in spotScenes.js.

import { mulberry32, shuffleSeeded, fingerprint } from "./adaptive.js";
import { SPOT_THEMES, themeById } from "./spotScenes.js";

export const SPOT_WIDTH = 400;
export const SPOT_HEIGHT = 300;

// Difference types in unlock order (easiest to spot first).
export const DIFF_TYPES = ["remove", "add", "move", "resize", "recolor", "flip"];
const TYPE_UNLOCK_LEVEL = { remove: 1, add: 1, move: 3, resize: 5, recolor: 7, flip: 10 };

export function spotParams(level) {
  const L = Math.max(1, Math.min(50, Math.floor(Number(level) || 1)));
  const count = Math.min(20, 5 + Math.floor((L - 1) * 0.75));
  const types = DIFF_TYPES.filter((type) => L >= TYPE_UNLOCK_LEVEL[type]);
  return { level: L, count, types };
}

// How many objects fill the scene at this level (busier when higher,
// always leaving free slots and spare objects for "add" differences).
// Art overhaul: scenes open fuller (16 pieces at level 1) and keep
// filling to 26 — dense, lived-in compositions at every level, while
// the cap still leaves free slots for "add" differences.
export function placedCountFor(theme, level) {
  const cap = Math.min(theme.slots.length, theme.objects.length) - 4;
  return Math.max(14, Math.min(cap, 16 + Math.floor((Math.max(1, level) - 1) / 2)));
}

// "Go with the flow": worlds rotate with progression — the world is
// chosen by level + lifetime plays, so a returning player keeps
// travelling instead of replaying the same garden forever.
export function flowThemeId(level, plays) {
  const idx = (((Math.max(1, level) - 1) + Math.max(0, plays)) % SPOT_THEMES.length + SPOT_THEMES.length) % SPOT_THEMES.length;
  return SPOT_THEMES[idx].id;
}

const clampToScene = (value, min, max) => Math.min(max, Math.max(min, value));

export function buildSpotPuzzle({ themeId, seed = 1, level = 1, seenFingerprints = null, maxAttempts = 40 } = {}) {
  const theme = themeById(themeId);
  const params = spotParams(level);
  const seen = seenFingerprints instanceof Set ? seenFingerprints : new Set(seenFingerprints || []);
  const objectById = new Map(theme.objects.map((obj) => [obj.id, obj]));
  let puzzle = null;

  // Slot bands for the move rule (floater fix, Dec 22): the lowest
  // air slot and the highest grounded slot split the scene into a
  // sky band and a ground band. A move may shuffle an object inside
  // its own band but never across the line — see the move branch.
  const airSlotYs = (theme.airSlots || []).map((i) => theme.slots[i][1]);
  const groundSlotYs = theme.slots
    .map(([, y], i) => ((theme.airSlots || []).includes(i) ? null : y))
    .filter((y) => y !== null);
  const airBandBottom = airSlotYs.length ? Math.max(...airSlotYs) : 0;
  const groundBandTop = groundSlotYs.length ? Math.min(...groundSlotYs) : SPOT_HEIGHT;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const rng = mulberry32((Number(seed) ^ Math.imul(attempt + 1, 2654435761)) >>> 0);
    const placedCount = placedCountFor(theme, params.level);
    const slotPool = theme.slots.map(([x, y, s], slotIndex) => ({ slotIndex, x, y, s }));
    const chosenSlots = shuffleSeeded(rng, slotPool).slice(0, placedCount);
    // Composition rule: airborne slots (open sky, high windows,
    // rooftops) only ever receive objects that read honestly up
    // there — flyers, hangers and perchers from the theme's flyer
    // list. A bicycle in the sky would break the scene's spell.
    const airSet = new Set(theme.airSlots || []);
    const flyerSet = new Set(theme.flyers || []);
    const airSlots = chosenSlots.filter((slot) => airSet.has(slot.slotIndex));
    const groundSlots = chosenSlots.filter((slot) => !airSet.has(slot.slotIndex));
    const chosenObjects = shuffleSeeded(rng, theme.objects).slice(0, placedCount);
    // Guarantee enough flyers for the air slots drawn: swap spare
    // flyers in for ground objects when the draw came up short.
    let flyerCount = chosenObjects.filter((obj) => flyerSet.has(obj.id)).length;
    if (flyerCount < airSlots.length) {
      const spareFlyers = theme.objects.filter((obj) => flyerSet.has(obj.id) && !chosenObjects.includes(obj));
      for (let i = chosenObjects.length - 1; i >= 0 && flyerCount < airSlots.length && spareFlyers.length; i -= 1) {
        if (!flyerSet.has(chosenObjects[i].id)) {
          chosenObjects[i] = spareFlyers.pop();
          flyerCount += 1;
        }
      }
    }
    const flyerObjects = shuffleSeeded(rng, chosenObjects.filter((obj) => flyerSet.has(obj.id)));
    const groundObjects = shuffleSeeded(rng, chosenObjects.filter((obj) => !flyerSet.has(obj.id)));
    const slotFor = new Map();
    airSlots.forEach((slot, i) => { if (flyerObjects[i]) slotFor.set(flyerObjects[i].id, slot); });
    const unassignedFlyers = flyerObjects.slice(airSlots.length);
    const allGroundSlots = shuffleSeeded(rng, groundSlots);
    [...groundObjects, ...unassignedFlyers].forEach((obj, i) => { if (allGroundSlots[i]) slotFor.set(obj.id, allGroundSlots[i]); });
    const placements = chosenObjects.map((obj, i) => {
      const slot = slotFor.get(obj.id) || chosenSlots[i];
      return {
        key: `p${i}`,
        objectId: obj.id,
        slotIndex: slot.slotIndex,
        x: slot.x,
        y: slot.y,
        scale: slot.s * (0.92 + rng() * 0.16),
        palette: Math.floor(rng() * obj.palettes.length),
        flip: Boolean(obj.flippable) && rng() < 0.3,
      };
    });

    // The variant starts as a copy; each difference mutates it once.
    const variantByKey = new Map(placements.map((p) => [p.key, { ...p }]));
    const usedSlotIndexes = new Set(placements.map((p) => p.slotIndex));
    const freeSlots = slotPool.filter((slot) => !usedSlotIndexes.has(slot.slotIndex));
    const targeted = new Set();
    const differences = [];

    const untargeted = () => placements.filter((p) => !targeted.has(p.key));
    const feasibleTypes = () => params.types.filter((type) => {
      if (type === "add") return freeSlots.length > 0;
      if (type === "flip") return untargeted().some((p) => objectById.get(p.objectId)?.flippable);
      return untargeted().length > 0;
    });

    // Type mix: cycle through a shuffled bag of the unlocked types
    // so a round blends its difference kinds evenly (never six
    // additions in a row); when the bag's pick is infeasible, any
    // feasible type substitutes.
    const typeBag = [];
    while (typeBag.length < params.count) typeBag.push(...shuffleSeeded(rng, params.types));
    for (let n = 0; n < params.count; n += 1) {
      const feasible = feasibleTypes();
      if (!feasible.length) break;
      const type = feasible.includes(typeBag[n]) ? typeBag[n] : feasible[Math.floor(rng() * feasible.length)];
      if (type === "add") {
        // An extra object appears in a free slot. It may be a type
        // already present elsewhere in the scene (a second lantern
        // is a classic) — what matters is that it was not there
        // before, which the key records exactly. One exception:
        // Her is unique — if the mascot is already in the scene, a
        // second Her never appears (that would read as a glitch,
        // not a difference).
        const slot = freeSlots.splice(Math.floor(rng() * freeSlots.length), 1)[0];
        // Checked against the VARIANT as it stands — an earlier add
        // in this same round may already have brought Her in.
        const herPlaced = [...variantByKey.values()].some((p) => p.objectId.endsWith("-her"));
        // Airborne free slots get flyers only, same composition
        // rule as the base scene.
        const basePool = airSet.has(slot.slotIndex) ? theme.objects.filter((obj) => flyerSet.has(obj.id)) : theme.objects;
        const addPool = basePool.filter((obj) => !herPlaced || !obj.id.endsWith("-her"));
        const obj = addPool[Math.floor(rng() * addPool.length)];
        const placed = {
          key: `a${n}`,
          objectId: obj.id,
          slotIndex: slot.slotIndex,
          x: slot.x,
          y: slot.y,
          scale: slot.s * (0.92 + rng() * 0.16),
          palette: Math.floor(rng() * obj.palettes.length),
          flip: Boolean(obj.flippable) && rng() < 0.3,
        };
        variantByKey.set(placed.key, placed);
        const r = Math.max(20, 30 * placed.scale);
        differences.push({
          id: `d${n}`, type, key: placed.key, objectId: obj.id,
          origAnchor: { x: placed.x, y: placed.y, r }, varAnchor: { x: placed.x, y: placed.y, r },
        });
        continue;
      }
      const candidates = type === "flip" ? untargeted().filter((p) => objectById.get(p.objectId)?.flippable) : untargeted();
      const target = candidates[Math.floor(rng() * candidates.length)];
      targeted.add(target.key);
      const variant = variantByKey.get(target.key);
      const r = Math.max(20, 30 * target.scale);
      const diff = {
        id: `d${n}`, type, key: target.key, objectId: target.objectId,
        origAnchor: { x: target.x, y: target.y, r }, varAnchor: { x: target.x, y: target.y, r },
      };
      if (type === "remove") {
        variantByKey.delete(target.key);
      } else if (type === "move") {
        // A move stays in the band its slot belongs to: an object in
        // a grounded slot may shuffle along the ground but never
        // rises into the sky band, and an airborne object drifts
        // within the air band — a moved taxi in the clouds is the
        // same floater bug as a placed one (floater fix, Dec 22).
        const inAir = airSet.has(target.slotIndex);
        const clampMoveY = (y) => (inAir
          ? Math.min(y, airBandBottom + 42)
          : Math.max(y, Math.max(groundBandTop - 8, target.y - 16)));
        let dx = (rng() < 0.5 ? -1 : 1) * (34 + rng() * 22);
        let dy = (rng() < 0.5 ? -1 : 1) * (20 + rng() * 16);
        let nx = clampToScene(target.x + dx, 30, SPOT_WIDTH - 30);
        let ny = clampMoveY(clampToScene(target.y + dy, 38, SPOT_HEIGHT - 28));
        if (Math.hypot(nx - target.x, ny - target.y) < 18) {
          nx = clampToScene(target.x - dx, 30, SPOT_WIDTH - 30);
          ny = clampMoveY(clampToScene(target.y - dy, 38, SPOT_HEIGHT - 28));
        }
        variant.x = nx;
        variant.y = ny;
        diff.varAnchor = { x: nx, y: ny, r };
      } else if (type === "resize") {
        const factor = rng() < 0.5 ? 0.72 : 1.38;
        variant.scale = target.scale * factor;
        diff.varAnchor = { x: target.x, y: target.y, r: Math.max(20, 30 * variant.scale) };
      } else if (type === "recolor") {
        const paletteCount = objectById.get(target.objectId)?.palettes.length || 3;
        variant.palette = (target.palette + 1 + Math.floor(rng() * (paletteCount - 1))) % paletteCount;
      } else if (type === "flip") {
        variant.flip = !target.flip;
      }
      differences.push(diff);
    }

    const variantPlacements = [...variantByKey.values()];
    const encoding = [
      placements.map((p) => `${p.objectId}@${p.slotIndex}:${p.palette}${p.flip ? "f" : ""}`).join(","),
      differences.map((d) => `${d.type}:${d.key}`).join(","),
    ].join("|");
    const fp = fingerprint("eyes", `${theme.id}|${encoding}`);
    puzzle = {
      themeId: theme.id,
      level: params.level,
      count: differences.length,
      placements,
      variantPlacements,
      differences,
      fingerprint: fp,
    };
    if (!seen.has(fp)) return puzzle;
  }
  return puzzle;
}

// Map a tap (fractions of the displayed image, 0..1 on each axis) to
// a difference. Either image accepts the tap: each difference keeps
// an anchor per side (they differ only for moves and resizes).
export function checkSpotTap(puzzle, side, nx, ny, foundIds) {
  const x = Number(nx) * SPOT_WIDTH;
  const y = Number(ny) * SPOT_HEIGHT;
  const found = foundIds instanceof Set ? foundIds : new Set(foundIds || []);
  for (const diff of puzzle.differences) {
    if (found.has(diff.id)) continue;
    const anchor = side === "variant" ? diff.varAnchor : diff.origAnchor;
    if (Math.hypot(x - anchor.x, y - anchor.y) <= anchor.r) return diff;
  }
  return null;
}

// Score inside the legal eyes band (300–2000): 100 per difference,
// gentle deductions for misses and hints, never below the floor.
export function spotScore({ count, misses = 0, hintsUsed = 0 }) {
  const raw = Number(count || 0) * 100 - 15 * Number(misses || 0) - 40 * Number(hintsUsed || 0);
  return Math.max(100, Math.min(2000, raw));
}
