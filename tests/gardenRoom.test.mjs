import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  GIFT_REWARD,
  WEEKLY_GOAL,
  WEEKLY_REWARD,
  formatCountdown,
  giftClaimedOn,
  msUntilMidnight,
  msUntilWeekEnd,
  nextTrophy,
  weekKeyFor,
  weeklyProgress,
} from "../src/lib/gardenRoom.js";
import { freshPlayer } from "../src/lib/playerProgress.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");

// Tue Dec 22 2026 — its week starts Mon Dec 21 and ends Mon Dec 28 00:00.
const TUE = "2026-12-22";

// ——— Her Daily Gift: the claim marker is the real date ———
{
  const player = freshPlayer();
  assert.equal(giftClaimedOn(player, TUE), false, "fresh player has not claimed");
  player.retention.giftClaimedDate = TUE;
  assert.equal(giftClaimedOn(player, TUE), true, "claimed today reads claimed");
  assert.equal(giftClaimedOn(player, "2026-12-23"), false, "tomorrow the chest re-arms");
  assert.ok(GIFT_REWARD.lumens > 0 && GIFT_REWARD.xp > 0, "the gift pays real balances");
}

// ——— Midnight countdown targets the real boundary ———
{
  const morning = new Date(2026, 11, 22, 8, 15);
  assert.equal(msUntilMidnight(morning), (15 * 3600 + 45 * 60) * 1000);
  const lateNight = new Date(2026, 11, 22, 23, 59, 30);
  assert.equal(msUntilMidnight(lateNight), 30000);
  assert.equal(formatCountdown(msUntilMidnight(morning)), "15:45:00");
  assert.equal(formatCountdown(2 * 86400000 + 3600000), "2d 01:00:00");
  assert.equal(formatCountdown(0), "00:00:00");
  assert.equal(formatCountdown(-5000), "00:00:00", "countdowns never go negative");
}

// ——— Weekly challenge: real training days inside Mon–Sun only ———
{
  const player = freshPlayer();
  player.activeDates = ["2026-12-20", "2026-12-21", "2026-12-22"]; // Sun(prev wk), Mon, Tue
  const progress = weeklyProgress(player, TUE);
  assert.equal(progress.weekKey, "2026-12-21", "week anchors to Monday");
  assert.equal(progress.done, 2, "only this week's days count");
  assert.equal(progress.goal, WEEKLY_GOAL);
  assert.equal(progress.complete, false);
  assert.equal(progress.claimed, false);
  assert.equal(progress.fraction, 2 / WEEKLY_GOAL);

  player.activeDates = ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26"];
  const full = weeklyProgress(player, "2026-12-26");
  assert.equal(full.done, WEEKLY_GOAL, "progress caps at the goal");
  assert.equal(full.complete, true);
  player.retention.weeklyClaimedWeek = "2026-12-21";
  assert.equal(weeklyProgress(player, "2026-12-26").claimed, true, "claimed week reads claimed");
  assert.equal(weeklyProgress(player, "2026-12-28").claimed, false, "next week starts fresh");
  assert.equal(weeklyProgress(player, "2026-12-28").weekKey, "2026-12-28");
  assert.ok(WEEKLY_REWARD.lumens > 0 && WEEKLY_REWARD.xp > 0);

  // Week-end countdown lands on next Monday 00:00 local.
  const tueMorning = new Date(2026, 11, 22, 8, 15);
  const expected = new Date(2026, 11, 28, 0, 0, 0, 0).getTime() - tueMorning.getTime();
  assert.equal(msUntilWeekEnd(TUE, tueMorning), expected);
  assert.equal(weekKeyFor("2026-12-27"), "2026-12-21", "Sunday belongs to the week that began Monday");
  assert.equal(weekKeyFor("2026-12-28"), "2026-12-28", "Monday starts a new week");
}

// ——— Next trophy: the closest REAL goal, truthfully labeled ———
{
  const player = freshPlayer();
  player.streak = 22;
  player.totalGames = 40;
  player.wins = 10;
  player.xp = 900; // level 2 — level-5 sits at 2/5, behind the streak
  player.lastActiveDate = TUE;
  player.activeDates = Array.from({ length: 22 }, (_, i) => `2026-12-${String(i + 1).padStart(2, "0")}`);
  const next = nextTrophy(player);
  assert.equal(next.id, "streak-30", "22 of 30 days is the closest goal");
  assert.equal(next.label, "22 of 30 days");
  assert.equal(next.current, 22);
  assert.equal(next.target, 30);
  assert.ok(Math.abs(next.fraction - 22 / 30) < 1e-9);

  // A brand-new player is closest to their very first game.
  const rookie = nextTrophy(freshPlayer());
  assert.equal(rookie.id, "first-steps");
  assert.equal(rookie.fraction, 0);

  // Earned trophies never resurface as "next".
  const veteran = freshPlayer();
  veteran.totalGames = 30;
  assert.notEqual(nextTrophy(veteran).id, "games-25", "games-25 is already earned at 30 games");
}

// ——— Wiring: the room and its shelves are actually mounted ———
{
  const home = read("src/pages/Home.jsx");
  const daily = read("src/pages/Daily.jsx");
  assert.ok(home.includes("<GardenRoom />"), "Home lives in the room");
  assert.ok(daily.includes("<GardenRoom />"), "Daily lives in the same room");
  assert.ok(home.includes("<RoomEvents />"), "Home carries the room shelves");
  assert.ok(daily.includes("<RoomEvents />"), "Daily carries the room shelves");
  const ctx = read("src/context/PlayerContext.jsx");
  assert.ok(ctx.includes("claimDailyGift"), "the gift claim path exists");
  assert.ok(ctx.includes("claimWeeklyReward"), "the weekly claim path exists");
  assert.ok(ctx.includes("weeklyProgress(prev, date)"), "weekly claims re-verify real progress");
  const room = read("src/components/lumina/GardenRoom.jsx");
  for (const daypart of ["morning", "afternoon", "evening", "night"]) {
    assert.ok(room.includes(`room-${daypart}`) || read("src/index.css").includes(`.room-${daypart}`), `room dresses for ${daypart}`);
  }
}

console.log("gardenRoom tests passed");
