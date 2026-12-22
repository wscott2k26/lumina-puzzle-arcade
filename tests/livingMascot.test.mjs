import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DAYPARTS,
  WARDROBE,
  daypartFor,
  greetingPoolFor,
  livingMascotState,
  wardrobeFor,
} from "../src/lib/livingMascot.js";
import {
  AUTO_REMINDER_TIME,
  MAX_REMINDER_TIMES,
  REMINDER_LINES,
  normalizeReminderSettings,
  planReminders,
  reminderLineFor,
  reminderTimesFor,
} from "../src/lib/reminders.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const at = (h, m = 0) => new Date(2026, 11, 22, h, m); // Tue Dec 22 2026, local

// ——— Dayparts from the clock alone ———
assert.equal(daypartFor(at(4, 59)), "night");
assert.equal(daypartFor(at(5, 0)), "morning");
assert.equal(daypartFor(at(11, 59)), "morning");
assert.equal(daypartFor(at(12, 0)), "afternoon");
assert.equal(daypartFor(at(16, 59)), "afternoon");
assert.equal(daypartFor(at(17, 0)), "evening");
assert.equal(daypartFor(at(20, 59)), "evening");
assert.equal(daypartFor(at(21, 0)), "night");
assert.equal(daypartFor(at(0, 0)), "night");
assert.deepEqual(DAYPARTS, ["morning", "afternoon", "evening", "night"]);

// ——— Wardrobe: deterministic by date, a week of distinct looks ———
assert.equal(wardrobeFor("2026-12-22").id, wardrobeFor("2026-12-22").id, "same date, same look");
assert.equal(WARDROBE.length, 7, "seven looks — one per day of the week");
const seen = new Set();
for (let d = 1; d <= 31; d += 1) seen.add(wardrobeFor(`2026-12-${String(d).padStart(2, "0")}`).id);
assert.ok(seen.size >= 5, `a month of days rotates through most of the wardrobe (saw ${seen.size})`);
for (const look of seen) assert.ok(WARDROBE.some((w) => w.id === look), "looks come from the wardrobe");

// ——— Greetings: pools per daypart, weekday-aware afternoons ———
for (const daypart of DAYPARTS) {
  const pool = greetingPoolFor(daypart, at(10));
  assert.ok(pool.length >= 4, `${daypart} pool has at least four lines`);
}
const wednesday = new Date(2026, 11, 23, 14, 0); // Wed Dec 23 2026
assert.ok(
  greetingPoolFor("afternoon", wednesday).some((line) => line.includes("Wednesday")),
  "afternoon lines know the weekday",
);
assert.ok(
  greetingPoolFor("night", at(23)).some((line) => /pajamas|nightcap/i.test(line)),
  "night lines are in her bedtime character",
);
const state = livingMascotState(at(8, 30));
assert.equal(state.daypart, "morning");
assert.ok(greetingPoolFor("morning", at(8, 30)).includes(state.greeting), "state greeting comes from the pool");
assert.ok(WARDROBE.includes(state.look), "state look comes from the wardrobe");

// ——— The mascot rig carries every state layer ———
const mascot = read("src/components/lumina/SproutMascot.jsx");
for (const marker of ["Nightcap", "mascot-steam", "lantern", "WardrobeLayer"]) {
  assert.ok(mascot.includes(marker) || mascot.toLowerCase().includes(marker.toLowerCase()), `mascot rig includes ${marker}`);
}
assert.ok(!/blush/i.test(mascot), "the refined sprout has NO blush cheeks (owner's adult-friendly direction)");
const overlay = read("src/components/lumina/CelebrationOverlay.jsx");
assert.ok(overlay.includes("SproutMascot"), "celebrations star the refined sprout");

// ——— Reminder settings: normalize, cap, dedupe ———
assert.deepEqual(normalizeReminderSettings(null), { enabled: false, mode: "auto", times: ["12:00"] });
const messy = normalizeReminderSettings({
  enabled: true,
  mode: "custom",
  times: ["13:00", "12:00", "13:00", "25:00", "9am", "08:30", "18:00", "19:00", "20:00", "21:00"],
});
assert.equal(messy.mode, "custom");
assert.ok(messy.times.length <= MAX_REMINDER_TIMES, "times capped");
assert.deepEqual(messy.times, [...messy.times].sort(), "times sorted");
assert.ok(!messy.times.includes("25:00") && !messy.times.includes("9am"), "invalid times dropped");
assert.equal(new Set(messy.times).size, messy.times.length, "times deduped");
assert.deepEqual(reminderTimesFor({ enabled: true, mode: "auto", times: ["13:00"] }), [AUTO_REMINDER_TIME], "auto mode is her one pick");

// ——— The plan: next occurrences + the smart stand-down ———
const auto = { enabled: true, mode: "auto", times: ["12:00"] };
assert.deepEqual(planReminders({ ...auto, enabled: false }, at(9)), [], "disabled means no plan");
let plan = planReminders(auto, at(9));
assert.equal(plan.length, 1);
assert.equal(plan[0].at.getHours(), 10, "auto nudges at 10:00");
assert.equal(plan[0].at.getDate(), 22, "later today when the time is still ahead");
plan = planReminders(auto, at(11));
assert.equal(plan[0].at.getDate(), 23, "a passed time rolls to tomorrow");
plan = planReminders(auto, at(9), true);
assert.equal(plan[0].at.getDate(), 23, "STAND-DOWN: workout done, today's nudge is skipped");

const custom = { enabled: true, mode: "custom", times: ["08:00", "12:00", "18:30"] };
plan = planReminders(custom, at(13));
assert.deepEqual(plan.map((slot) => slot.time), ["18:30", "08:00", "12:00"], "past slots roll to tomorrow, plan stays sorted");
assert.equal(plan[0].at.getDate(), 22);
assert.equal(plan[1].at.getDate(), 23);
plan = planReminders(custom, at(13), true);
assert.ok(plan.every((slot) => slot.at.getDate() === 23), "stand-down moves every remaining slot to tomorrow");

// ——— Her voice on every notification ———
for (const [daypart, pool] of Object.entries(REMINDER_LINES)) {
  assert.ok(pool.length >= 3, `${daypart} reminder pool has rotating lines`);
  for (const line of pool) assert.ok(!/you have a notification/i.test(line), "never generic notification text");
}
const line = reminderLineFor(at(9));
assert.ok(REMINDER_LINES.morning.includes(line), "a 9 AM reminder speaks with her morning voice");
assert.ok(REMINDER_LINES.night.includes(reminderLineFor(at(22))), "a 10 PM reminder speaks with her night voice");

// ——— Wiring: permission in context, stand-down in the context ———
const remindersLib = read("src/lib/reminders.js");
assert.ok(remindersLib.includes('import("@capacitor/local-notifications")'), "the plugin loads dynamically — web degrades silently");
const pkg = JSON.parse(read("package.json"));
assert.ok(pkg.dependencies["@capacitor/local-notifications"], "the local-notifications plugin is a real dependency");
const section = read("src/components/lumina/RemindersSection.jsx");
assert.ok(section.includes("requestReminderPermission"), "permission is requested from the settings toggle, in context");
assert.ok(section.includes("Let her choose") && section.includes("My times"), "both modes are first-class in the UI");
const context = read("src/context/PlayerContext.jsx");
assert.ok(context.includes("syncReminders"), "workout completion re-syncs reminders (stand-down is live, not theoretical)");

// ——— Her voice: real generated clips, bundled, honestly wired ———
import { existsSync, statSync } from "node:fs";
import { VOICE_CLIPS } from "../src/lib/mascotVoice.js";
const allClips = Object.values(VOICE_CLIPS).flat();
assert.equal(allClips.length, 14, "fourteen clips in the v1 set");
for (const clip of allClips) {
  const file = join(root, "public", clip);
  assert.ok(existsSync(file), `clip exists on disk: ${clip}`);
  assert.ok(statSync(file).size > 8000, `clip is real audio, not a stub: ${clip}`);
}
assert.equal(VOICE_CLIPS.morning.length, 3, "three morning variants");
assert.equal(VOICE_CLIPS.afternoon.length, 3, "three afternoon variants");
assert.equal(VOICE_CLIPS.evening.length, 2, "two evening variants");
assert.equal(VOICE_CLIPS.night.length, 2, "two bedtime variants");
const voiceLib = read("src/lib/mascotVoice.js");
assert.ok(voiceLib.includes("gestureSeen") && voiceLib.includes("soundOn()"), "voice is gesture-gated and sound-gated");
assert.ok(voiceLib.includes("gardenIsPlaying"), "she never talks over music or soundscape");
const credits = read("public/sounds/CREDITS.md");
assert.ok(credits.includes("ElevenLabs") && credits.includes("Sarah"), "the voice is credited in CREDITS.md");

console.log("livingMascot.test.mjs — all assertions passed");
