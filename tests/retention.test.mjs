import assert from "node:assert/strict";
import {
  MAX_STREAK_SHIELDS,
  addDaysKey,
  buildFallbackChallenges,
  dailyTheme,
  ensureShieldWeek,
  freshPlayer,
  gameLevelFor,
  isFirstSessionPlayer,
  mondayKey,
  streakAtRisk,
  streakForActivity,
  validateChallenges,
} from "../src/lib/playerProgress.js";
import { COPY_POOL, pickCopy } from "../src/lib/dailyCopy.js";
import { reviewEligibility } from "../src/lib/review.js";

// --- Date helpers (Dec 21 2026 is a Monday; Dec 20 2026 is a Sunday) ---
assert.equal(mondayKey("2026-12-21"), "2026-12-21");
assert.equal(mondayKey("2026-12-20"), "2026-12-14", "Sunday belongs to the week that began the prior Monday");
assert.equal(mondayKey("2026-12-27"), "2026-12-21");
assert.equal(addDaysKey("2026-12-21", 1), "2026-12-22");
assert.equal(addDaysKey("2026-12-31", 1), "2027-01-01");

// --- Streak Shield: weekly refill ---
{
  const rolled = ensureShieldWeek({ shields: 0, shieldWeek: "2026-12-14" }, "2026-12-21");
  assert.equal(rolled.shieldWeek, "2026-12-21");
  assert.equal(rolled.shields, 1, "a fresh week guarantees at least one shield");
  const sameWeek = ensureShieldWeek({ shields: 0, shieldWeek: "2026-12-21" }, "2026-12-23");
  assert.equal(sameWeek.shields, 0, "no mid-week refill");
  const rich = ensureShieldWeek({ shields: 3, shieldWeek: "2026-12-14" }, "2026-12-21");
  assert.equal(rich.shields, 3, "refill never removes shields");
  assert.ok(rich.shields <= MAX_STREAK_SHIELDS);
}

// --- Streak Shield: consumption on a single missed day ---
{
  const base = { ...freshPlayer(), streak: 5, lastActiveDate: "2026-12-20" };
  assert.deepEqual(streakForActivity(base, "2026-12-21"), { streak: 6, shieldConsumed: false }, "consecutive day just extends");

  const missed = { ...freshPlayer(), streak: 5, lastActiveDate: "2026-12-19", retention: { ...freshPlayer().retention, shields: 1 } };
  assert.deepEqual(streakForActivity(missed, "2026-12-21"), { streak: 6, shieldConsumed: true }, "one missed day burns a shield and saves the streak");

  const missedBare = { ...freshPlayer(), streak: 5, lastActiveDate: "2026-12-19", retention: { ...freshPlayer().retention, shields: 0 } };
  assert.deepEqual(streakForActivity(missedBare, "2026-12-21"), { streak: 1, shieldConsumed: false }, "no shield, missed day, streak resets");

  const longGap = { ...freshPlayer(), streak: 9, lastActiveDate: "2026-12-17", retention: { ...freshPlayer().retention, shields: 2 } };
  assert.deepEqual(streakForActivity(longGap, "2026-12-21"), { streak: 1, shieldConsumed: false }, "a shield only covers a single missed day");

  const sameDay = { ...freshPlayer(), streak: 4, lastActiveDate: "2026-12-21" };
  assert.deepEqual(streakForActivity(sameDay, "2026-12-21"), { streak: 4, shieldConsumed: false });
}

// --- Streak-at-risk evening state ---
{
  const player = { ...freshPlayer(), streak: 3, lastActiveDate: "2026-12-20" };
  assert.equal(streakAtRisk(player, "2026-12-21", 18), true);
  assert.equal(streakAtRisk(player, "2026-12-21", 9), false, "morning is not at-risk time");
  assert.equal(streakAtRisk({ ...player, streak: 1 }, "2026-12-21", 18), false, "a 1-day streak is not worth a warning");
  assert.equal(streakAtRisk({ ...player, lastActiveDate: "2026-12-21" }, "2026-12-21", 18), false, "already played today");
}

// --- Daily copy pool: size, determinism, rotation ---
{
  for (const [game, pool] of Object.entries(COPY_POOL)) {
    assert.ok(pool.length >= 6 && pool.length <= 8, `${game} pool has ${pool.length} variants`);
    for (const entry of pool) {
      assert.ok(entry.title.length > 0 && entry.subtitle.length > 0, `${game} copy entries are complete`);
    }
  }
  assert.deepEqual(pickCopy("block", "2026-12-21"), pickCopy("block", "2026-12-21"), "same date + game = same copy");
  const titles = new Set();
  for (let i = 0; i < 21; i += 1) titles.add(pickCopy("block", addDaysKey("2026-12-01", i)).title);
  assert.ok(titles.size >= 4, `copy rotates across days (saw ${titles.size} distinct titles in 21 days)`);

  const a = buildFallbackChallenges("2026-12-21", freshPlayer());
  const b = buildFallbackChallenges("2026-12-21", freshPlayer());
  assert.deepEqual(a.map((c) => c.title), b.map((c) => c.title), "deck copy is deterministic by date seed");
}

// --- Decks stay valid under the new target bands ---
{
  const veteran = freshPlayer();
  veteran.totalGames = 120;
  veteran.stats.block = { plays: 40, best: 1400 };
  veteran.stats.focus = { plays: 30, best: 1500, accuracy: 96 };
  veteran.stats.math = { plays: 30, best: 1600, accuracy: 95 };
  veteran.stats["2048"] = { plays: 25, best: 0, maxTile: 512 };
  veteran.stats.memory = { plays: 20, bestMoves: 13 };
  for (const date of ["2026-12-20", "2026-12-21", "2026-12-22", "2027-01-03"]) {
    assert.ok(validateChallenges(buildFallbackChallenges(date, freshPlayer()), date), `fresh deck valid on ${date}`);
    assert.ok(validateChallenges(buildFallbackChallenges(date, veteran), date), `veteran deck valid on ${date}`);
  }
}

// --- First-session gentle band ---
{
  const fresh = freshPlayer();
  assert.equal(isFirstSessionPlayer(fresh), true);
  const gentleDeck = buildFallbackChallenges("2026-12-21", fresh);
  const memoryCard = gentleDeck.find((c) => c.game === "memory");
  if (memoryCard) assert.equal(memoryCard.target, 24, "first session gets the friendliest memory cap");

  const veteran = freshPlayer();
  veteran.totalGames = 40;
  veteran.stats.block = { plays: 20, best: 1200 };
  const gentleBlock = buildFallbackChallenges("2026-12-22", fresh).find((c) => c.game === "block");
  const veteranBlock = buildFallbackChallenges("2026-12-22", veteran).find((c) => c.game === "block");
  if (gentleBlock && veteranBlock) assert.ok(gentleBlock.target < veteranBlock.target, "gentle targets sit below veteran targets");
  assert.equal(isFirstSessionPlayer(veteran), false);
}

// --- Per-game levels: derived, monotonic, visible ---
{
  assert.equal(gameLevelFor(freshPlayer(), "block"), 1);
  const climber = freshPlayer();
  climber.stats.block = { plays: 4, best: 0 };
  const after4 = gameLevelFor(climber, "block");
  climber.stats.block = { plays: 20, best: 1400 };
  const after20 = gameLevelFor(climber, "block");
  assert.ok(after4 > 1 && after20 > after4, `levels climb with plays and bests (${after4} -> ${after20})`);
  const tiles = freshPlayer();
  tiles.stats.tiles = { plays: 0, best: 0, level: 7 };
  assert.equal(gameLevelFor(tiles, "tiles"), 7, "Tile Calm's tracked level is honored");
}

// --- Weekly themed day: Sunday is Memory Day ---
{
  const theme = dailyTheme("2026-12-20");
  assert.equal(theme?.id, "memory-day");
  assert.equal(dailyTheme("2026-12-21"), null, "Monday has no theme");
  const sundayDeck = buildFallbackChallenges("2026-12-20", freshPlayer());
  assert.deepEqual(sundayDeck.slice(0, 2).map((c) => c.game).sort(), ["memory", "tiles"], "Memory Day deck leads with both memory games");
}

// --- Review ask gating ---
{
  const seasoned = freshPlayer();
  seasoned.activeDates = ["2026-12-19", "2026-12-20", "2026-12-21"];
  seasoned.daily = { date: "2026-12-21", completed: ["a", "b", "c", "d", "e"], claimed: true };
  assert.deepEqual(reviewEligibility(seasoned, "2026-12-21"), { eligible: true, reason: "ok" });

  const dayTwo = { ...seasoned, activeDates: ["2026-12-20", "2026-12-21"] };
  assert.equal(reviewEligibility(dayTwo, "2026-12-21").eligible, false, "never ask before day 3");

  const incomplete = { ...seasoned, daily: { date: "2026-12-21", completed: ["a"], claimed: false } };
  assert.equal(reviewEligibility(incomplete, "2026-12-21").reason, "workout-incomplete");

  const recentlyAsked = { ...seasoned, retention: { ...seasoned.retention, reviewLastAsked: "2026-12-11" } };
  assert.equal(reviewEligibility(recentlyAsked, "2026-12-21").reason, "cooldown", "at most once per 30 days");
  const askedLongAgo = { ...seasoned, retention: { ...seasoned.retention, reviewLastAsked: "2026-11-01" } };
  assert.equal(reviewEligibility(askedLongAgo, "2026-12-21").eligible, true, "cooldown expires");

  const snoozed = { ...seasoned, retention: { ...seasoned.retention, reviewSnoozedUntil: "2027-03-21" } };
  assert.equal(reviewEligibility(snoozed, "2026-12-21").reason, "snoozed", "a dismissal snoozes for 90 days");
}

console.log("retention tests passed");
