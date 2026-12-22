import assert from "node:assert/strict";
import {
  LIVING_SCENES,
  SCENE_ROTATE,
  ambienceOn,
  dayOfYear,
  getScenePreference,
  isSceneId,
  resolveSceneId,
  sceneById,
  sceneSlot,
} from "../src/lib/livingScenes.js";

// --- Catalog: four distinct places, each with a real recording -------
assert.equal(LIVING_SCENES.length, 4, "four living scenes");
assert.equal(new Set(LIVING_SCENES.map((s) => s.id)).size, 4, "scene ids are unique");
for (const scene of LIVING_SCENES) {
  assert.ok(scene.name.length > 0, `${scene.id} has a name`);
  assert.ok(scene.sound.startsWith("/sounds/ambience-"), `${scene.id} points at an ambience loop`);
  assert.ok(scene.sound.endsWith(".mp3"), `${scene.id} loop is an mp3`);
  assert.ok(scene.soundCredit.length > 0, `${scene.id} carries a provenance credit`);
  assert.equal(sceneById(scene.id), scene, "sceneById round-trips");
}
assert.equal(sceneById("nope"), LIVING_SCENES[0], "unknown ids fall back to the first scene");
assert.ok(isSceneId("rain"));
assert.ok(!isSceneId("rotate"), "rotate is a preference, not a scene");
assert.ok(!isSceneId("nope"));

// --- Preferences: rotate + quiet by default --------------------------
// (Node has no localStorage, so storage helpers return their defaults.)
assert.equal(getScenePreference(), SCENE_ROTATE, "scene preference defaults to rotate");
assert.equal(ambienceOn(), false, "nature sounds default OFF");

// --- Rotation ---------------------------------------------------------
assert.equal(resolveSceneId("ocean", "focus", 100), "ocean", "a pinned favorite always wins");
assert.equal(resolveSceneId("garden", "daily", 1), "garden", "pinned garden wins too");

const rotated = new Set([0, 1, 2, 3].map((day) => resolveSceneId(SCENE_ROTATE, "focus", day)));
assert.equal(rotated.size, 4, "rotate mode cycles through all four scenes across four days");
for (const day of [0, 5, 40, 200, 364]) {
  const id = resolveSceneId(SCENE_ROTATE, "quiz", day);
  assert.ok(isSceneId(id), `rotate resolves to a real scene (day ${day})`);
  assert.equal(resolveSceneId(SCENE_ROTATE, "quiz", day), id, "rotation is deterministic per day+game");
}
assert.notEqual(
  resolveSceneId(SCENE_ROTATE, "focus", 10),
  resolveSceneId(SCENE_ROTATE, "focus", 11),
  "consecutive days get different scenes",
);

// --- Helpers ----------------------------------------------------------
assert.equal(sceneSlot("focus"), sceneSlot("focus"), "sceneSlot is deterministic");
assert.notEqual(sceneSlot("focus"), sceneSlot("quiz"), "different games slot differently");
assert.equal(dayOfYear(new Date(2026, 0, 1)), 1, "Jan 1 is day 1");
assert.equal(dayOfYear(new Date(2026, 11, 31)), 365, "Dec 31 2026 is day 365");

console.log("livingScenes.test.mjs: all assertions passed");
