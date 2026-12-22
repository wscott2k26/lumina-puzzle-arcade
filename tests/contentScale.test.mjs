// contentScale.test.mjs — the December 2026 content-scale pass:
// the quiz bank grows from 320 hand-written questions to 1,000+ via
// data-driven generation (correct by construction) plus a
// hand-written expansion, every question carries a difficulty tag,
// and run selection steers by the player's words-skill rating.
// Run: node tests/contentScale.test.mjs

import assert from "node:assert/strict";
import { QUESTIONS } from "../src/lib/quizQuestions.js";
import { GENERATED_BY_CATEGORY } from "../src/lib/quizBankGenerated.js";
import { EXTRA_BY_CATEGORY } from "../src/lib/quizBankExtra.js";
import { buildQuizRun, quizBandWeights } from "../src/lib/quizRun.js";
import { instanceSeed } from "../src/lib/adaptive.js";

const normalizeStem = (q) => String(q || "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

// ------------------------------------------------------- bank scale
{
  const total = QUESTIONS.reduce((n, c) => n + c.questions.length, 0);
  assert.ok(total >= 1000, `bank totals ${total} (>= 1000)`);
  assert.ok(QUESTIONS.length >= 10, `bank has ${QUESTIONS.length} categories (>= 10)`);
  const keys = QUESTIONS.map((c) => c.key);
  for (const key of ["science", "history", "geography", "sports", "movies", "music", "food", "tech", "nature", "arts"]) {
    assert.ok(keys.includes(key), `category present: ${key}`);
  }
  for (const cat of QUESTIONS) {
    assert.ok(cat.questions.length >= 38, `${cat.key} holds ${cat.questions.length} questions (>= 38)`);
    const bands = new Set(cat.questions.map((q) => q.d));
    assert.deepEqual([...bands].sort(), [1, 2, 3], `${cat.key} spans all three difficulty bands`);
    for (const q of cat.questions) {
      assert.equal(q.options.length, 4, `four options: ${q.q}`);
      assert.equal(new Set(q.options).size, 4, `options unique: ${q.q}`);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, `answer index valid: ${q.q}`);
      assert.ok([1, 2, 3].includes(q.d), `difficulty tag valid: ${q.q}`);
    }
  }
  // No duplicate stems anywhere in the merged bank.
  const stems = new Set();
  for (const cat of QUESTIONS) {
    for (const q of cat.questions) {
      const stem = normalizeStem(q.q);
      assert.ok(!stems.has(stem), `duplicate stem in bank: ${q.q}`);
      stems.add(stem);
    }
  }
  // Both expansion sources are real, sized contributions.
  const generatedTotal = Object.values(GENERATED_BY_CATEGORY).reduce((n, qs) => n + qs.length, 0);
  const extraTotal = Object.values(EXTRA_BY_CATEGORY).reduce((n, qs) => n + qs.length, 0);
  assert.ok(generatedTotal >= 400, `generated set contributes ${generatedTotal} (>= 400)`);
  assert.ok(extraTotal >= 200, `hand-written expansion contributes ${extraTotal} (>= 200)`);
}

// ------------------------------------------- rating-steered selection
{
  // Weight table sanity: implied mean difficulty rises with theta.
  const impliedMean = (theta) => {
    const w = quizBandWeights(theta);
    return w[1] * 1 + w[2] * 2 + w[3] * 3;
  };
  assert.equal(quizBandWeights(null), null, "no rating → no steering");
  assert.equal(quizBandWeights(Number.NaN), null, "NaN rating → no steering");
  const thetas = [800, 1000, 1200, 1400, 1600, 1800];
  const means = thetas.map(impliedMean);
  for (let i = 1; i < means.length; i += 1) {
    assert.ok(means[i] >= means[i - 1], `band mix hardens with rating (${thetas[i - 1]} → ${thetas[i]})`);
  }
  assert.ok(impliedMean(1800) - impliedMean(800) >= 1, "top-to-bottom band shift is at least a full difficulty step");

  // Behavioral skew: across categories and days, a high-rated
  // player's runs average clearly harder questions than a
  // low-rated player's, and a low-rated player is never served d3
  // while easier unseen questions remain.
  const avgDifficulty = (theta) => {
    let sum = 0;
    let count = 0;
    for (const cat of QUESTIONS) {
      for (let day = 1; day <= 6; day += 1) {
        const { questions } = buildQuizRun(cat, {
          seenIds: [],
          seed: instanceSeed("skew", `2027-04-${String(day).padStart(2, "0")}`, `quiz:${cat.key}`),
          theta,
        });
        assert.equal(questions.length, 8, "steered runs still serve 8 questions");
        for (const q of questions) {
          sum += q.d;
          count += 1;
          if (theta <= 1000) assert.notEqual(q.d, 3, `low-rated player served a d3 question: ${q.q}`);
        }
      }
    }
    return sum / count;
  };
  const lowAvg = avgDifficulty(900);
  const highAvg = avgDifficulty(1800);
  assert.ok(highAvg - lowAvg >= 0.8, `rating skew is real: low θ avg d=${lowAvg.toFixed(2)}, high θ avg d=${highAvg.toFixed(2)}`);

  // Determinism survives steering: same inputs, same run.
  const geography = QUESTIONS.find((c) => c.key === "geography");
  const runA = buildQuizRun(geography, { seenIds: [], seed: 42, theta: 1500 });
  const runB = buildQuizRun(geography, { seenIds: [], seed: 42, theta: 1500 });
  assert.deepEqual(runA.servedIds, runB.servedIds, "steered runs are deterministic");
  assert.equal(new Set(runA.servedIds).size, 8, "no repeats inside a steered run");

  // Steering still honors the ledger: seen questions stay out while
  // unseen ones remain in the category.
  const firstRun = buildQuizRun(geography, { seenIds: [], seed: 11, theta: 1750 });
  const secondRun = buildQuizRun(geography, { seenIds: firstRun.servedIds, seed: 12, theta: 1750 });
  for (const id of secondRun.servedIds) {
    assert.ok(!firstRun.servedIds.includes(id), `steered run repeated a seen question: ${id}`);
  }
}

console.log("contentScale: all assertions passed");
