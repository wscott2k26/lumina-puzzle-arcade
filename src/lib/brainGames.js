export function evaluateFocusChoice(_word, inkColor, choice) {
  return String(inkColor).toLowerCase() === String(choice).toLowerCase();
}

export function reactionScore(samples = []) {
  const valid = samples.map(Number).filter((value) => Number.isFinite(value) && value > 0);
  if (!valid.length) return 0;
  const average = valid.reduce((sum, value) => sum + value, 0) / valid.length;
  return Math.max(0, Math.round((1200 - average) / 10) * 10);
}

export function mathScore(correct = 0, total = 0, elapsedSeconds = 0) {
  const safeTotal = Math.max(1, Number(total) || 1);
  const safeCorrect = Math.min(safeTotal, Math.max(0, Number(correct) || 0));
  const speedBonus = Math.max(0, 400 - Math.max(0, Number(elapsedSeconds) || 0) * 10);
  return Math.round((safeCorrect * 100 + speedBonus) / 10) * 10;
}

export function normalizeWordAnswer(value = '') {
  return String(value).trim().toLowerCase().replace(/[^a-z]/g, '');
}
