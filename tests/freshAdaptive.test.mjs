import assert from "node:assert/strict";
import {
  RATING_INIT,
  daySeed,
  fingerprint,
  instanceSeed,
  isTunedToPlayer,
  mulberry32,
  nextBankSeen,
  rngFor,
  selectFromBank,
  staircaseStep,
  steerTarget,
  successFraction,
  updateRating,
} from "../src/lib/adaptive.js";
import { QUESTIONS } from "../src/lib/quizQuestions.js";
import { buildQuizRun, quizQuestionId } from "../src/lib/quizRun.js";
import { WORD_SPARK_WORDS, wordSparkId } from "../src/lib/wordSparkWords.js";
import { STUDIO_BANKS } from "../src/lib/studioEngine.js";
import { MEMORY_SETS, buildMemoryDeck } from "../src/lib/memorySets.js";
import { mergeAdapt, mergeFreshness } from "../src/lib/playerProgress.js";

// ------------------------------------------------------------ bank sizes
{
  assert.equal(QUESTIONS.length, 10, "quiz has 10 categories");
  for (const cat of QUESTIONS) {
    assert.ok(cat.questions.length >= 38, `quiz category ${cat.key} holds ${cat.questions.length} questions (>= 38)`);
    for (const q of cat.questions) {
      assert.ok(q.options[q.answer], `answer index valid: ${q.q}`);
      assert.equal(new Set(q.options).size, q.options.length, `options unique: ${q.q}`);
      assert.ok([1, 2, 3].includes(q.d), `difficulty tag present: ${q.q}`);
    }
  }
  const bankTotal = QUESTIONS.reduce((n, c) => n + c.questions.length, 0);
  assert.ok(bankTotal >= 1000, `quiz bank totals ${bankTotal} questions (>= 1000)`);

  assert.ok(WORD_SPARK_WORDS.length >= 240, `word bank has ${WORD_SPARK_WORDS.length} words (>= 240)`);
  const words = WORD_SPARK_WORDS.map(([w]) => w.toLowerCase());
  assert.equal(new Set(words).size, words.length, "word bank has no duplicate words");
  for (const [word, clue] of WORD_SPARK_WORDS) {
    assert.ok(!clue.toLowerCase().includes(word.toLowerCase()), `clue must not contain the word: ${word}`);
  }

  for (const key of ["WORDS", "RHYMES", "HOMOPHONES", "OPPOSITES", "SYNONYMS", "CATEGORIES"]) {
    assert.ok(STUDIO_BANKS[key].length >= 25, `studio bank ${key} has ${STUDIO_BANKS[key].length} entries (>= 25)`);
  }
  assert.ok(MEMORY_SETS.length >= 5, "memory has at least 5 themed sets");
  for (const set of MEMORY_SETS) assert.equal(set.symbols.length, 8, `memory set ${set.id} has 8 symbols`);
}

// ------------------------------------------- (a) seed determinism
{
  const seedA = instanceSeed("player-key-1", "2026-12-22", "quiz:science");
  assert.equal(seedA, instanceSeed("player-key-1", "2026-12-22", "quiz:science"), "same player+day+game → same seed");
  assert.notEqual(seedA, instanceSeed("player-key-1", "2026-12-23", "quiz:science"), "different day → different seed");
  assert.notEqual(seedA, instanceSeed("player-key-2", "2026-12-22", "quiz:science"), "different player → different seed");
  assert.notEqual(daySeed("2026-12-22"), daySeed("2026-12-23"), "day seeds differ across days");

  const stream1 = rngFor("player-key-1", "2026-12-22", "math");
  const stream2 = rngFor("player-key-1", "2026-12-22", "math");
  assert.deepEqual([stream1(), stream1(), stream1()], [stream2(), stream2(), stream2()], "rng streams reproduce exactly");

  const science = QUESTIONS.find((c) => c.key === "science");
  const runA = buildQuizRun(science, { seenIds: [], seed: seedA });
  const runB = buildQuizRun(science, { seenIds: [], seed: seedA });
  assert.deepEqual(runA, runB, "same player+day+ledger → identical quiz run");
  const runNextDay = buildQuizRun(science, { seenIds: [], seed: instanceSeed("player-key-1", "2026-12-23", "quiz:science") });
  assert.notDeepEqual(runNextDay.servedIds, runA.servedIds, "different day → different quiz run");

  const deckA = buildMemoryDeck(seedA, 0);
  const deckB = buildMemoryDeck(seedA, 0);
  assert.equal(deckA.fingerprint, deckB.fingerprint, "same seed → same memory deck");
  assert.deepEqual(deckA.cards.map((c) => c.emoji), deckB.cards.map((c) => c.emoji), "same seed → same memory layout");
  const deckOtherDay = buildMemoryDeck(instanceSeed("player-key-1", "2026-12-23", "memory"), 1);
  assert.notEqual(deckOtherDay.fingerprint, deckA.fingerprint, "different day → different memory deck");
}

// ------------------------------- (b) multi-week no-repeat simulation
{
  // Quiz cycle semantics, pinned on a synthetic 40-question
  // category: 5 runs of 8 = one honest cycle, exactly.
  const synth = {
    key: "synth",
    name: "Synthetic",
    questions: Array.from({ length: 40 }, (_, i) => ({
      q: `Synthetic question ${i}?`,
      options: ["Alpha", "Beta", "Gamma", "Delta"],
      answer: i % 4,
      d: (i % 3) + 1,
    })),
  };
  let seen = [];
  const allServed = [];
  let cycleFlag = false;
  for (let run = 0; run < 5; run += 1) {
    const { servedIds } = buildQuizRun(synth, { seenIds: seen, seed: instanceSeed("sim", `2026-12-${String(run + 1).padStart(2, "0")}`, "quiz:synth") });
    for (const id of servedIds) assert.ok(!allServed.includes(id), `quiz repeat before exhaustion: ${id}`);
    allServed.push(...servedIds);
    const next = nextBankSeen({ seenIds: seen, servedIds, bankSize: synth.questions.length });
    seen = next.seen;
    cycleFlag = next.cycled;
  }
  assert.equal(allServed.length, 40, "five runs serve the whole category exactly once");
  assert.equal(new Set(allServed).size, 40);
  assert.equal(cycleFlag, true, "bank reports its cycle at honest exhaustion (40 served)");
  assert.equal(seen.length, 8, "a new cycle starts from just the latest batch");

  // The enlarged real bank: 20 consecutive science runs (160
  // questions) with zero repeats and no cycle — the bank is deep
  // enough that a heavy player does not see a question twice for
  // weeks.
  const science = QUESTIONS.find((c) => c.key === "science");
  let bigSeen = [];
  const bigServed = [];
  let bigCycled = false;
  for (let run = 0; run < 20; run += 1) {
    const { servedIds } = buildQuizRun(science, { seenIds: bigSeen, seed: instanceSeed("sim", `2027-03-${String(run + 1).padStart(2, "0")}`, "quiz:science") });
    for (const id of servedIds) assert.ok(!bigServed.includes(id), `enlarged-bank repeat: ${id}`);
    bigServed.push(...servedIds);
    const next = nextBankSeen({ seenIds: bigSeen, servedIds, bankSize: science.questions.length });
    bigSeen = next.seen;
    bigCycled = next.cycled;
  }
  assert.equal(bigServed.length, 160, "20 runs serve 160 distinct science questions");
  assert.equal(bigCycled, false, "no cycle before the enlarged bank is honestly exhausted");

  // Word Spark: 248 words at 8 per run = 31 runs before cycling.
  const indexed = WORD_SPARK_WORDS.map(([word, clue], index) => ({ word, clue, id: wordSparkId(index) }));
  let wordSeen = [];
  const wordServed = [];
  let wordRuns = 0;
  let wordCycled = false;
  while (!wordCycled && wordRuns < 40) {
    const rng = mulberry32(instanceSeed("sim", `2027-01-${String(wordRuns + 1).padStart(2, "0")}`, "word"));
    const { servedIds } = selectFromBank({ items: indexed, idOf: (i) => i.id, seenIds: wordSeen, count: 8, rng });
    for (const id of servedIds) assert.ok(!wordServed.includes(id), `word repeat before exhaustion: ${id}`);
    wordServed.push(...servedIds);
    const next = nextBankSeen({ seenIds: wordSeen, servedIds, bankSize: WORD_SPARK_WORDS.length });
    wordSeen = next.seen;
    wordCycled = next.cycled;
    wordRuns += 1;
  }
  assert.equal(wordServed.length, WORD_SPARK_WORDS.length, "word bank serves every word once before cycling");
  assert.equal(wordRuns, Math.ceil(WORD_SPARK_WORDS.length / 8), "word bank cycles exactly at exhaustion");

  // Memory: the hook's skip logic — decks drawn against a growing
  // ledger never repeat a fingerprint.
  const ledger = new Set();
  for (let day = 0; day < 30; day += 1) {
    const seed = instanceSeed("sim", `2027-02-${String(day + 1).padStart(2, "0")}`, "memory");
    let attempt = 0;
    let deck = buildMemoryDeck(seed + attempt * 7919, day % MEMORY_SETS.length + attempt);
    while (ledger.has(deck.fingerprint) && attempt < 8) {
      attempt += 1;
      deck = buildMemoryDeck(seed + attempt * 7919, (day % MEMORY_SETS.length) + attempt);
    }
    assert.ok(!ledger.has(deck.fingerprint), `memory deck repeated on day ${day + 1}`);
    ledger.add(deck.fingerprint);
  }
  assert.equal(ledger.size, 30, "30 days of memory decks, zero repeats");

  // Fingerprints are stable and game-scoped.
  assert.equal(fingerprint("math", "7+5"), fingerprint("math", "7+5"));
  assert.notEqual(fingerprint("math", "7+5"), fingerprint("math", "7+6"));
  assert.notEqual(fingerprint("math", "7+5"), fingerprint("focus", "7+5"));
}

// --------------------- (c) quiz option shuffle + seen exclusion
{
  const science = QUESTIONS.find((c) => c.key === "science");
  const positions = new Set();
  for (let seed = 1; seed <= 40; seed += 1) {
    const { questions } = buildQuizRun(science, { seenIds: [], seed });
    for (const q of questions) {
      positions.add(q.answer);
      const original = science.questions.find((o) => o.q === q.q);
      assert.equal(q.options[q.answer], original.options[original.answer], "shuffled answer still points at the correct option");
      assert.deepEqual([...q.options].sort(), [...original.options].sort(), "shuffle only reorders options");
    }
  }
  assert.ok(positions.size >= 3, `correct answers land in varied positions (saw ${positions.size})`);

  const firstBatch = science.questions.slice(0, 32).map((_, i) => quizQuestionId("science", i));
  const { servedIds } = buildQuizRun(science, { seenIds: firstBatch, seed: 7 });
  assert.equal(servedIds.length, 8);
  for (const id of servedIds) assert.ok(!firstBatch.includes(id), "seen questions are excluded until the cycle");
}

// -------------------------------------- (d) rating + steering
{
  const init = { ...RATING_INIT };
  const won = updateRating(init, { success: 1, difficulty: 1200, date: "2026-12-22", lastDate: null });
  assert.ok(won.theta > init.theta, `winning raises theta (${init.theta} → ${won.theta})`);
  assert.ok(won.rd < init.rd, "playing shrinks RD");
  const lost = updateRating(init, { success: 0, difficulty: 1200, date: "2026-12-22", lastDate: null });
  assert.ok(lost.theta < init.theta, `losing lowers theta (${init.theta} → ${lost.theta})`);
  const held = updateRating(init, { success: 0.8, difficulty: 1200, date: "2026-12-22", lastDate: null });
  assert.ok(Math.abs(held.theta - init.theta) <= Math.abs(won.theta - init.theta), "playing at target success barely moves theta");

  // Steering follows the rating: same base target, stronger player
  // gets a harder target, weaker player an easier one, unrated
  // player the untouched target.
  const base = 900;
  const strong = { adapt: { skills: { logic: { theta: 1750, rd: 90 } }, ratedOn: {}, tilesLevel: null, tilesMisses: 0 } };
  const weak = { adapt: { skills: { logic: { theta: 750, rd: 90 } }, ratedOn: {}, tilesLevel: null, tilesMisses: 0 } };
  const unrated = { adapt: { skills: {}, ratedOn: {}, tilesLevel: null, tilesMisses: 0 } };
  assert.ok(steerTarget("block", base, strong) > base, "strong player is steered harder");
  assert.ok(steerTarget("block", base, weak) < base, "weak player is steered easier");
  assert.equal(steerTarget("block", base, unrated), base, "no rating → target unchanged");
  assert.equal(steerTarget("2048", base, strong), base, "2048 is deliberately unsteered (no legal band)");
  const steeredStrong = steerTarget("block", base, strong);
  assert.ok(steeredStrong >= 250 && steeredStrong <= 1600, "steering stays inside the legal band");

  // Memory's band is inverted (fewer moves = harder): a strong
  // memory player gets a LOWER move allowance.
  const strongMem = { adapt: { skills: { memory: { theta: 1750, rd: 90 } }, ratedOn: {}, tilesLevel: null, tilesMisses: 0 } };
  assert.ok(steerTarget("memory", 18, strongMem) < 18, "strong memory player gets fewer allowed moves");

  // Success fractions stay in range for the shapes games report.
  for (const [game, data] of [["memory", { won: true, moves: 12 }], ["memory", { won: false }], ["focus", { accuracy: 90 }], ["tiles", { won: true }], ["block", { score: 1600 }]]) {
    const s = successFraction(game, data);
    assert.ok(s >= 0 && s <= 1, `successFraction(${game}) in [0,1]`);
  }
  assert.equal(isTunedToPlayer(unrated), false);
  assert.equal(isTunedToPlayer({ adapt: { skills: {}, ratedOn: { math: "2026-12-22" }, tilesLevel: null, tilesMisses: 0 } }), true);
}

// -------------------------------------- (e) staircase both ways
{
  assert.equal(staircaseStep(4, 4), 1, "perfect block steps up");
  assert.equal(staircaseStep(3, 3), 1, "perfect small block steps up");
  assert.equal(staircaseStep(0, 4), -1, "failed block steps down");
  assert.equal(staircaseStep(2, 4), -1, "half block steps down");
  assert.equal(staircaseStep(1, 3), -1, "weak block steps down");
  assert.equal(staircaseStep(3, 4), 0, "middle block holds");
  assert.equal(staircaseStep(2, 3), 0, "two-of-three holds");
}

// -------------------------------------- merge safety
{
  const a = { seedKey: "key-a", seen: { math: ["f1", "f2"] }, bankSeen: { word: ["word:1"] }, bankCycle: { word: 1 } };
  const b = { seedKey: null, seen: { math: ["f2", "f3"] }, bankSeen: { word: ["word:2"] }, bankCycle: { word: 2 } };
  const merged = mergeFreshness(a, b);
  assert.equal(merged.seedKey, "key-a", "seed key survives the merge");
  assert.deepEqual(new Set(merged.seen.math), new Set(["f1", "f2", "f3"]), "seen history unions across devices");
  assert.deepEqual(new Set(merged.bankSeen.word), new Set(["word:1", "word:2"]), "bank history unions across devices");
  assert.equal(merged.bankCycle.word, 2, "bank cycle takes the max");

  const adaptA = { skills: { math: { theta: 1300, rd: 120 } }, ratedOn: { math: "2026-12-20", tiles: "2026-12-20" }, tilesLevel: 4, tilesMisses: 1 };
  const adaptB = { skills: { math: { theta: 1100, rd: 300 } }, ratedOn: { math: "2026-12-22", tiles: "2026-12-22" }, tilesLevel: 3, tilesMisses: 0 };
  const adaptMerged = mergeAdapt(adaptA, adaptB);
  assert.equal(adaptMerged.skills.math.theta, 1300, "the more certain rating (lower RD) wins");
  assert.equal(adaptMerged.ratedOn.math, "2026-12-22", "the later first-attempt date wins");
  assert.equal(adaptMerged.tilesLevel, 3, "Tile Calm follows the side that rated tiles most recently");
}

console.log("freshAdaptive: all assertions passed");
