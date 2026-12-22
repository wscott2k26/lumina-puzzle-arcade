import { mulberry32, selectFromBank, shuffleSeeded } from "./adaptive.js";

// Stable bank id for a question: category + position in the bank.
// Questions are only ever appended to a category, so ids never shift.
export function quizQuestionId(categoryKey, index) {
  return `quiz:${categoryKey}:${index}`;
}

// Build one run of 8: unseen questions first (the player's ledger
// excludes everything already served until the category bank cycles),
// and every question's answer options are shuffled — the correct
// answer no longer sits in a fixed position. Pure given (seenIds,
// seed): the same player, day and ledger state reproduces the run.
export function buildQuizRun(category, { seenIds = [], seed = null } = {}) {
  const rng = seed === null ? Math.random : mulberry32(seed);
  const indexed = category.questions.map((question, index) => ({ question, id: quizQuestionId(category.key, index) }));
  const { picked, servedIds } = selectFromBank({
    items: indexed,
    idOf: (item) => item.id,
    seenIds,
    count: 8,
    rng,
  });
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
