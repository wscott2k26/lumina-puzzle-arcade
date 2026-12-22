import assert from "node:assert/strict";
import {
  buildFallbackChallenges,
  freshPlayer,
  levelFromXp,
  mergePlayerProgress,
  validateChallenges,
  workoutDayCount,
  workoutTierFactor,
  workoutTierFor,
} from "../src/lib/playerProgress.js";
import {
  dismissHomeCard,
  emptySignInPromptState,
  homeCardVisible,
  markWorkoutPromptShown,
  workoutPromptVisible,
} from "../src/lib/signInPrompt.js";
import {
  TROPHIES,
  diffNewTrophies,
  earnedTrophyIds,
  evaluateTrophies,
} from "../src/lib/trophies.js";
import {
  buildCertificateShareText,
  buildStatsShareText,
  buildTrophyShareText,
} from "../src/lib/shareStats.js";

// --- First-sign-in merge safety --------------------------------------
// The guest who built real progress locally must NEVER lose it to an
// empty or smaller cloud profile. The richer state wins, field by field.
const guestLocal = {
  ...freshPlayer(),
  xp: 1200, lumens: 300, streak: 6, totalGames: 40, wins: 12,
  lastActiveDate: "2026-12-21",
  activeDates: ["2026-12-20", "2026-12-21"],
  unlocked: ["first-play"],
  daily: { date: "2026-12-22", completed: ["a", "b"], claimed: false },
  stats: {
    ...freshPlayer().stats,
    block: { plays: 10, best: 900 },
    memory: { plays: 5, bestMoves: 16 },
    speed: { plays: 3, best: 500, bestMs: 480 },
  },
};

for (const emptyCloud of [{}, null, undefined]) {
  const merged = mergePlayerProgress(guestLocal, emptyCloud);
  assert.equal(merged.xp, 1200, "guest XP survives an empty cloud profile");
  assert.equal(merged.streak, 6, "guest streak survives");
  assert.equal(merged.totalGames, 40, "guest games survive");
  assert.equal(merged.stats.block.best, 900, "guest best score survives");
  assert.equal(merged.stats.memory.bestMoves, 16, "guest memory best survives");
  assert.deepEqual(merged.daily.completed, ["a", "b"], "today's workout progress survives");
  assert.ok(merged.unlocked.includes("first-play"), "guest unlocks survive");
}

const richerCloud = {
  ...freshPlayer(),
  xp: 2000, streak: 2, totalGames: 10, wins: 3,
  unlocked: ["streak-3"],
  daily: { date: "2026-12-22", completed: ["c"], claimed: true },
  stats: {
    ...freshPlayer().stats,
    block: { plays: 2, best: 300 },
    memory: { plays: 1, bestMoves: 20 },
    speed: { plays: 1, best: 100, bestMs: 600 },
  },
};
{
  const merged = mergePlayerProgress(guestLocal, richerCloud);
  assert.equal(merged.xp, 2000, "higher cloud XP wins");
  assert.equal(merged.streak, 6, "higher local streak wins");
  assert.equal(merged.totalGames, 40, "higher local game count wins");
  assert.equal(merged.stats.block.best, 900, "higher local best wins");
  assert.equal(merged.stats.block.plays, 10, "higher local plays wins");
  assert.equal(merged.stats.memory.bestMoves, 16, "lower memory moves win (local)");
  assert.equal(merged.stats.speed.bestMs, 480, "lower reaction time wins (local)");
  assert.deepEqual([...merged.daily.completed].sort(), ["a", "b", "c"], "same-day workouts union");
  assert.equal(merged.daily.claimed, true, "a claim on either side is kept");
  assert.ok(merged.unlocked.includes("first-play") && merged.unlocked.includes("streak-3"), "unlocks union");
}

// --- Sign-in prompt anti-nag rules ------------------------------------
{
  const fresh = emptySignInPromptState();
  assert.equal(homeCardVisible(fresh, "2026-12-22"), true, "home card shows before any dismissal");
  const once = dismissHomeCard(fresh, "2026-12-01");
  assert.equal(once.homeDismissals, 1);
  assert.equal(homeCardVisible(once, "2026-12-14"), false, "first dismissal snoozes 14 days");
  assert.equal(homeCardVisible(once, "2026-12-15"), true, "card may return after 14 days");
  const twice = dismissHomeCard(once, "2026-12-15");
  assert.equal(twice.homeDismissals, 2);
  assert.equal(homeCardVisible(twice, "2027-01-10"), false, "second dismissal snoozes 45 days");
  assert.equal(homeCardVisible(twice, "2027-01-29"), true, "card may return after 45 days");

  assert.equal(workoutPromptVisible(fresh), true, "workout prompt available before first use");
  const spent = markWorkoutPromptShown(fresh, "2026-12-22");
  assert.equal(workoutPromptVisible(spent), false, "workout prompt is one-time, ever");
  assert.equal(markWorkoutPromptShown(spent, "2026-12-25").workoutPromptAt, "2026-12-22", "the first showing is the one recorded");
}

// --- Trophy case -------------------------------------------------------
assert.equal(TROPHIES.length, 20, "the case holds 20 trophies");
assert.equal(new Set(TROPHIES.map((t) => t.id)).size, 20, "trophy ids are unique");
assert.equal(new Set(TROPHIES.map((t) => t.art)).size, 20, "every trophy has a distinct art piece");
for (const trophy of TROPHIES) {
  assert.ok(trophy.name && trophy.goal, `${trophy.id} has a name and a goal`);
  assert.ok(["bronze", "silver", "gold", "platinum"].includes(trophy.metal), `${trophy.id} has a real metal`);
}
assert.deepEqual(earnedTrophyIds(freshPlayer()), [], "a brand-new player has an empty case");

const richPlayer = {
  ...freshPlayer(),
  xp: 6000, lumens: 900, streak: 30, totalGames: 120, wins: 40,
  unlocked: ["daily-clean-sweep", "all-rounder"],
  activeDates: Array.from({ length: 30 }, (_, i) => `2026-11-${String(i + 1).padStart(2, "0")}`),
  stats: {
    block: { plays: 40, best: 1200 },
    "2048": { plays: 30, best: 0, maxTile: 1024 },
    memory: { plays: 20, bestMoves: 12 },
    quiz: { plays: 20, best: 800 },
    focus: { plays: 20, best: 1400, accuracy: 95 },
    speed: { plays: 20, best: 900, bestMs: 420 },
    math: { plays: 20, best: 1400, accuracy: 95 },
    word: { plays: 20, best: 1200, accuracy: 95 },
    tiles: { plays: 20, best: 1400, level: 5 },
    eyes: { plays: 20, best: 1800, accuracy: 95 },
  },
};
{
  const earned = earnedTrophyIds(richPlayer);
  for (const id of ["first-steps", "first-workout", "games-25", "games-100", "wins-25", "streak-3", "streak-7", "streak-30", "level-5", "all-rounder", "block-1000", "tile-512", "tile-1024", "memory-14", "focus-1000", "speed-550", "days-30", "balance-50"]) {
    assert.ok(earned.includes(id), `rich player has earned ${id}`);
  }
  assert.ok(!earned.includes("streak-100"), "a 30-day streak is not a 100-day streak");
  assert.ok(!earned.includes("level-10"), "level 5 is not level 10");
  assert.equal(earned.length, 18, "rich player backfills exactly the trophies their history proves");

  const evaluated = evaluateTrophies(richPlayer);
  assert.equal(evaluated.filter((t) => t.earned).length, 18);
  assert.deepEqual(diffNewTrophies(["a", "b", "c"], { a: { date: "2026-12-01", seen: true } }), ["b", "c"], "diff finds only unrecorded trophies");
  assert.deepEqual(diffNewTrophies([], {}), [], "no earnings, no awards");
}

// --- Workout difficulty tier -------------------------------------------
assert.equal(levelFromXp(1500), 3);
assert.equal(workoutTierFor({ xp: 0 }), 1, "new players start at Tier 1");
assert.equal(workoutTierFor({ xp: 1500 }), 2, "level 3 reaches Tier 2");
assert.equal(workoutTierFor({ xp: 5000 }), 3, "level 5 reaches Tier 3");
assert.equal(workoutTierFor({ xp: 14000 }), 4, "level 8 reaches Tier 4");
assert.equal(workoutTierFor({ xp: 33000 }), 5, "level 12 reaches Tier 5");
assert.ok(workoutTierFactor({ xp: 33000 }) > workoutTierFactor({ xp: 0 }), "the tier factor grows with the tier");
assert.equal(workoutDayCount({ activeDates: ["2026-12-20", "2026-12-20", "2026-12-21"] }), 2, "day count uses distinct days");

{
  // Same stats, same date — only XP (hence tier) differs. The higher
  // tier's deck must ask more on score targets, no more on memory
  // moves, and every deck must stay inside the legal target bands.
  const baseStats = {
    block: { plays: 40, best: 800 },
    "2048": { plays: 40, best: 0, maxTile: 256 },
    memory: { plays: 40, bestMoves: 18 },
    quiz: { plays: 40, best: 700 },
    focus: { plays: 40, best: 900, accuracy: 80 },
    speed: { plays: 40, best: 800, bestMs: 700 },
    math: { plays: 40, best: 900, accuracy: 80 },
    word: { plays: 40, best: 800, accuracy: 80 },
    tiles: { plays: 40, best: 900, level: 3 },
  };
  const rookie = { ...freshPlayer(), xp: 0, totalGames: 50, stats: baseStats };
  const veteran = { ...freshPlayer(), xp: 33000, totalGames: 50, stats: baseStats };
  for (const date of ["2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25"]) {
    const deckA = buildFallbackChallenges(date, rookie);
    const deckB = buildFallbackChallenges(date, veteran);
    assert.ok(validateChallenges(deckB, date), `tier-5 deck stays legal on ${date}`);
    assert.deepEqual(deckB.map((c) => c.game), deckA.map((c) => c.game), "tier changes targets, not the workout mix");
    let scoreA = 0;
    let scoreB = 0;
    deckA.forEach((challenge, i) => {
      const other = deckB[i];
      if (challenge.metric === "score") { scoreA += challenge.target; scoreB += other.target; }
      if (challenge.metric === "maxMoves") assert.ok(other.target <= challenge.target, "higher tier never asks for MORE memory moves");
      if (challenge.metric === "maxTile") assert.ok(other.target >= challenge.target, "higher tier never lowers the tile goal");
    });
    assert.ok(scoreB > scoreA, `tier-5 score targets exceed tier-1 on ${date}`);
  }
}

// --- Share texts carry only real numbers --------------------------------
{
  const text = buildStatsShareText(richPlayer, 5);
  assert.ok(text.includes("Level 5"), "share text carries the real level");
  assert.ok(text.includes("30-day streak"), "share text carries the real streak");
  assert.ok(text.includes("120 games played"), "share text carries the real game count");
  const caseText = buildTrophyShareText(richPlayer, evaluateTrophies(richPlayer));
  assert.ok(caseText.includes("18 of 20"), "trophy share carries the real count");
  const cert = buildCertificateShareText({ name: "Brain Athlete", dateLabel: "Monday, December 22, 2026", gamesCompleted: 5, totalGames: 5, xpEarned: 1210, streak: 30, level: 5 });
  assert.ok(cert.includes("Brain Athlete") && cert.includes("5/5 games"), "certificate share carries the day's real result");
}

console.log("accounts.test.mjs — all assertions passed");
