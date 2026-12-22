import { mulberry32, selectFromBank, shuffleSeeded } from "./adaptive.js";

// Stable bank id for a question: category + position in the bank.
// Questions are only ever appended to a category, so ids never shift.
export function quizQuestionId(categoryKey, index) {
  return `quiz:${categoryKey}:${index}`;
}

// Difficulty-band weights for a run, driven by the player's
// words-skill rating (theta, Glicko-lite scale centered on 1200).
// A struggling player is served mostly d1 (common knowledge) with a
// taste of d2; a strong player is served mostly d3 (specialist).
// Returns null when there is no rating to steer by, in which case
// selection is the plain ledger-governed draw it has always been.
export function quizBandWeights(theta) {
  if (theta === null || theta === undefined || !Number.isFinite(theta)) return null;
  if (theta < 1050) return { 1: 0.75, 2: 0.25, 3: 0 };
  if (theta < 1250) return { 1: 0.5, 2: 0.4, 3: 0.1 };
  if (theta < 1450) return { 1: 0.25, 2: 0.5, 3: 0.25 };
  if (theta < 1650) return { 1: 0.1, 2: 0.45, 3: 0.45 };
  return { 1: 0, 2: 0.3, 3: 0.7 };
}

// Split `count` slots across the three bands by largest remainder.
function allocateSlots(weights, count) {
  const bands = [1, 2, 3].map((d) => ({ d, exact: (weights[d] || 0) * count }));
  const slots = { 1: 0, 2: 0, 3: 0 };
  let used = 0;
  for (const band of bands) {
    slots[band.d] = Math.floor(band.exact);
    used += slots[band.d];
  }
  const byRemainder = [...bands].sort(
    (a, b) => (b.exact - Math.floor(b.exact)) - (a.exact - Math.floor(a.exact)) || b.exact - a.exact,
  );
  let i = 0;
  while (used < count) {
    slots[byRemainder[i % byRemainder.length].d] += 1;
    used += 1;
    i += 1;
  }
  return slots;
}

// Build one run of 8: unseen questions first (the player's ledger
// excludes everything already served until the category bank cycles),
// and every question's answer options are shuffled — the correct
// answer no longer sits in a fixed position. When a words-skill
// rating is supplied, the run's difficulty mix follows the rating
// (see quizBandWeights); the seen-ledger still governs no-repeat
// inside every band, and any band that runs dry spills into the
// whole category rather than repeating within the run. Pure given
// (seenIds, seed, theta): the same player, day and ledger state
// reproduces the run.
export function buildQuizRun(category, { seenIds = [], seed = null, theta = null } = {}) {
  const rng = seed === null ? Math.random : mulberry32(seed);
  const indexed = category.questions.map((question, index) => ({ question, id: quizQuestionId(category.key, index) }));
  const idOf = (item) => item.id;
  const weights = quizBandWeights(theta);
  let picked;
  if (!weights) {
    ({ picked } = selectFromBank({ items: indexed, idOf, seenIds, count: 8, rng }));
  } else {
    const slots = allocateSlots(weights, 8);
    picked = [];
    const seen = new Set(seenIds);
    const bandOrder = [1, 2, 3].sort((a, b) => (weights[b] || 0) - (weights[a] || 0));
    for (const d of bandOrder) {
      if (!slots[d]) continue;
      // Strictly unseen questions from this band only — a band never
      // cycles on its own; any shortfall spills into the top-up
      // below, so the no-repeat promise holds until the WHOLE
      // category bank has been served.
      const unseen = indexed.filter((item) => (item.question.d || 2) === d && !seen.has(item.id));
      for (const item of shuffleSeeded(rng, unseen).slice(0, slots[d])) {
        picked.push(item);
        seen.add(item.id);
      }
    }
    if (picked.length < 8) {
      // Bands ran dry (small band, or a heavily-played category):
      // top up from the whole category, ledger still governing.
      const { picked: extra } = selectFromBank({
        items: indexed,
        idOf,
        seenIds: [...seen],
        count: 8 - picked.length,
        rng,
      });
      picked.push(...extra);
    }
    picked = shuffleSeeded(rng, picked);
  }
  const servedIds = picked.map(idOf);
  const questions = picked.map(({ question }) => {
    const order = shuffleSeeded(rng, question.options.map((_, i) => i));
    return {
      ...question,
      options: order.map((i) => question.options[i]),
      answer: order.indexOf(question.answer),
    };
  });
  return { questions, servedIds };
}
