import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  MUSIC_MIX,
  MUSIC_TRACKS,
  getMusicTrackPreference,
  isMusicTrackId,
  musicOn,
  musicTrackById,
  nextTrackId,
} from "../src/lib/musicTracks.js";
import {
  AMBIENCE_CHOICE_SCENE,
  NATURE_SOUNDS,
  getAmbienceChoice,
  isNatureSoundId,
  natureSoundById,
} from "../src/lib/natureSounds.js";
import {
  BG_STYLE_CLASSIC,
  BG_STYLE_LIVING,
  getBackgroundStyle,
  isBackgroundStyle,
} from "../src/lib/livingScenes.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const soundFile = (file) => join(root, "public", file.replace(/^\//, ""));

// --- Music catalog: six real performances -----------------------------
assert.equal(MUSIC_TRACKS.length, 6, "six relaxing-music tracks");
assert.equal(new Set(MUSIC_TRACKS.map((t) => t.id)).size, 6, "track ids are unique");
for (const track of MUSIC_TRACKS) {
  assert.ok(track.title.length > 0, `${track.id} has a title`);
  assert.ok(track.composer.length > 0, `${track.id} names its composer`);
  assert.ok(track.performer.length > 0, `${track.id} names a real performer`);
  assert.ok(track.credit.length > 0, `${track.id} carries a provenance credit`);
  assert.ok(track.file.startsWith("/sounds/music-"), `${track.id} points at a music file`);
  assert.ok(track.file.endsWith(".mp3"), `${track.id} file is an mp3`);
  assert.ok(existsSync(soundFile(track.file)), `${track.file} exists in public/sounds`);
  assert.equal(musicTrackById(track.id), track, "musicTrackById round-trips");
  assert.ok(isMusicTrackId(track.id));
}
assert.ok(!isMusicTrackId("mix"), "mix is a preference, not a track");
assert.ok(!isMusicTrackId("nope"));
assert.equal(musicTrackById("nope"), MUSIC_TRACKS[0], "unknown ids fall back to the first track");

// --- Music preferences: mix + quiet by default ------------------------
// (Node has no localStorage, so storage helpers return their defaults.)
assert.equal(musicOn(), false, "relaxing music defaults OFF");
assert.equal(getMusicTrackPreference(), MUSIC_MIX, "track preference defaults to Gentle Mix");

// --- Gentle Mix rotation ------------------------------------------------
const walked = [];
let cursor = MUSIC_TRACKS[0].id;
for (let i = 0; i < MUSIC_TRACKS.length; i += 1) {
  cursor = nextTrackId(cursor);
  walked.push(cursor);
}
assert.equal(new Set(walked).size, MUSIC_TRACKS.length, "the mix visits every track before repeating");
assert.equal(cursor, MUSIC_TRACKS[0].id, "the mix wraps back to the first track");
assert.equal(nextTrackId("nope"), MUSIC_TRACKS[0].id, "unknown current track restarts the mix");

// --- Nature sound library: soundscapes + five named birds -------------
assert.equal(NATURE_SOUNDS.length, 9, "four soundscapes + five birds");
assert.equal(new Set(NATURE_SOUNDS.map((s) => s.id)).size, 9, "nature sound ids are unique");
for (const sound of NATURE_SOUNDS) {
  assert.ok(sound.name.length > 0, `${sound.id} has a display name`);
  assert.ok(sound.credit.length > 0, `${sound.id} carries a provenance credit`);
  assert.ok(existsSync(soundFile(sound.file)), `${sound.file} exists in public/sounds`);
  assert.equal(natureSoundById(sound.id), sound, "natureSoundById round-trips");
  assert.ok(isNatureSoundId(sound.id));
}
const birds = NATURE_SOUNDS.filter((s) => s.id.startsWith("bird-"));
assert.equal(birds.length, 5, "five pickable birds");
assert.deepEqual(
  birds.map((b) => b.name).sort(),
  ["American Robin", "Carolina Wren", "Common Nightingale", "Eurasian Blackbird", "Northern Cardinal"],
  "the five birds are the chosen singers",
);
for (const bird of birds) {
  assert.ok(bird.species && bird.species.includes(" "), `${bird.id} carries its species name`);
}
assert.equal(natureSoundById("crickets").file, "/sounds/ambience-garden.mp3", "crickets keep the celebration-pass chorus");
assert.equal(natureSoundById("nope"), null, "unknown nature sounds resolve to null");
assert.ok(!isNatureSoundId("scene"), "scene is a choice, not a sound");
assert.equal(getAmbienceChoice(), AMBIENCE_CHOICE_SCENE, "nature sound defaults to Match the scene");

// --- Background style -----------------------------------------------------
assert.equal(getBackgroundStyle(), BG_STYLE_LIVING, "background style defaults to Living scenes");
assert.ok(isBackgroundStyle(BG_STYLE_LIVING));
assert.ok(isBackgroundStyle(BG_STYLE_CLASSIC));
assert.ok(!isBackgroundStyle("nope"));

console.log("musicAndNature.test.mjs: all assertions passed");
