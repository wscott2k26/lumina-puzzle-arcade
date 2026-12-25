import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");

// v3.2.1 — the end-screen law (Storm And Me Standard §4 + §8.8):
// every game's end screen carries an exit AND a continue, no overlay
// traps the player, and the workout advances from the moment a drill
// completes. These are source assertions so the trap can never
// silently come back.
const endActions = read("src/components/game/EndActions.jsx");
assert.match(endActions, /Next drill/, "workout end screens must offer Next drill");
assert.match(endActions, /"Done"/, "free-play end screens must offer Done");
assert.match(endActions, /Workout complete/, "finishing the deck must route to the rewards");

const END_SCREEN_PAGES = [
  "MemoryMatch",
  "BlockPuzzle",
  "Game2048",
  "Quiz",
  "WordSpark",
  "ColorFocus",
  "MathSprint",
  "QuickTap",
  "TileCalm",
  "SharpEyes",
];
for (const page of END_SCREEN_PAGES) {
  const source = read(`src/pages/${page}.jsx`);
  assert.match(source, /components\/game\/EndActions/, `${page} must render EndActions on its end screen`);
}

// The three full-screen overlays that used to trap the player now
// carry a close control and an Escape path as well as the actions.
for (const page of ["MemoryMatch", "BlockPuzzle", "Game2048"]) {
  const source = read(`src/pages/${page}.jsx`);
  assert.match(source, /aria-label="Close"/, `${page} overlay needs a close control`);
  assert.match(source, /"Escape"/, `${page} overlay must dismiss on Escape`);
}

// Studio Play (Skill Lab levels) advances level-to-level and exits.
const studioPlay = read("src/pages/StudioPlay.jsx");
assert.match(studioPlay, /Next level/, "lab sessions must offer the next level");
assert.match(studioPlay, />Done</, "lab sessions must offer Done");

// The daily-goal banner becomes the mid-game advance for open-ended
// games: once the target is hit inside the workout, it offers the
// next drill instead of completing silently.
const banner = read("src/components/lumina/DailyGoalBanner.jsx");
assert.match(banner, /useEndNavigation/, "daily banner must share the end navigation");
assert.match(banner, /Next drill/, "daily banner must offer Next drill once the target is hit");

// Release stamps for 3.2.1.
const pkg = JSON.parse(read("package.json"));
assert.equal(pkg.version, "3.2.1", "package version must be stamped 3.2.1");
const workflow = read(".github/workflows/native-store-qa.yml");
assert.match(workflow, /LUMINA_VERSION_NAME: "3\.2\.1"/, "workflow versionName must be 3.2.1");
assert.match(workflow, /LUMINA_VERSION_CODE: "7"/, "workflow versionCode must be 7");
assert.match(workflow, /versionName "3\.2\.1"/, "workflow Android grep must expect 3.2.1");
assert.match(workflow, /MARKETING_VERSION = 3\.2\.1;/, "workflow iOS grep must expect 3.2.1");
assert.match(workflow, /CURRENT_PROJECT_VERSION = 7;/, "workflow iOS build grep must expect 7");

console.log("end-screen + release-stamp tests passed");
