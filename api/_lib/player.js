const GAME_KEYS = ["block", "2048", "memory", "quiz"];

function n(value, min = 0, max = 1000000000) {
  const num = Number(value);
  return Number.isFinite(num) ? Math.min(max, Math.max(min, Math.round(num))) : min;
}

export function sanitizeProgress(input = {}) {
  const stats = input.stats || {};
  const unlocked = Array.isArray(input.unlocked) ? [...new Set(input.unlocked.map(String))].slice(0, 64) : [];
  const activeDates = Array.isArray(input.activeDates)
    ? [...new Set(input.activeDates.filter((v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v))))].slice(-120)
    : [];
  const daily = input.daily || {};
  const completed = Array.isArray(daily.completed) ? [...new Set(daily.completed.map(String))].slice(0, 8) : [];
  const outStats = {
    block: { plays: n(stats.block?.plays, 0, 1000000), best: n(stats.block?.best, 0, 100000000) },
    "2048": { plays: n(stats["2048"]?.plays, 0, 1000000), best: n(stats["2048"]?.best, 0, 100000000), maxTile: n(stats["2048"]?.maxTile, 0, 131072) },
    memory: { plays: n(stats.memory?.plays, 0, 1000000), bestMoves: stats.memory?.bestMoves == null ? null : n(stats.memory.bestMoves, 1, 10000) },
    quiz: { plays: n(stats.quiz?.plays, 0, 1000000), best: n(stats.quiz?.best, 0, 10000000) },
  };
  return {
    xp: n(input.xp, 0, 1000000000),
    lumens: n(input.lumens, 0, 1000000000),
    streak: n(input.streak, 0, 100000),
    lastActiveDate: /^\d{4}-\d{2}-\d{2}$/.test(String(input.lastActiveDate || "")) ? String(input.lastActiveDate) : null,
    activeDates,
    totalGames: n(input.totalGames, 0, 100000000),
    wins: n(input.wins, 0, 100000000),
    unlocked,
    stats: outStats,
    daily: {
      date: /^\d{4}-\d{2}-\d{2}$/.test(String(daily.date || "")) ? String(daily.date) : null,
      completed,
      claimed: Boolean(daily.claimed),
    },
  };
}

export function mergeProgress(local = {}, cloud = {}) {
  const a = sanitizeProgress(local);
  const b = sanitizeProgress(cloud);
  const bestMoves = [a.stats.memory.bestMoves, b.stats.memory.bestMoves].filter((x) => Number.isFinite(x));
  const recentDaily = [a.daily, b.daily].sort((x, y) => String(y.date || "").localeCompare(String(x.date || "")))[0];
  return sanitizeProgress({
    xp: Math.max(a.xp, b.xp),
    lumens: Math.max(a.lumens, b.lumens),
    streak: Math.max(a.streak, b.streak),
    lastActiveDate: [a.lastActiveDate, b.lastActiveDate].filter(Boolean).sort().at(-1) || null,
    activeDates: [...a.activeDates, ...b.activeDates],
    totalGames: Math.max(a.totalGames, b.totalGames),
    wins: Math.max(a.wins, b.wins),
    unlocked: [...a.unlocked, ...b.unlocked],
    stats: {
      block: { plays: Math.max(a.stats.block.plays, b.stats.block.plays), best: Math.max(a.stats.block.best, b.stats.block.best) },
      "2048": { plays: Math.max(a.stats["2048"].plays, b.stats["2048"].plays), best: Math.max(a.stats["2048"].best, b.stats["2048"].best), maxTile: Math.max(a.stats["2048"].maxTile, b.stats["2048"].maxTile) },
      memory: { plays: Math.max(a.stats.memory.plays, b.stats.memory.plays), bestMoves: bestMoves.length ? Math.min(...bestMoves) : null },
      quiz: { plays: Math.max(a.stats.quiz.plays, b.stats.quiz.plays), best: Math.max(a.stats.quiz.best, b.stats.quiz.best) },
    },
    daily: recentDaily,
  });
}

export function overallScore(progress = {}) {
  const p = sanitizeProgress(progress);
  return p.xp + p.streak * 75 + p.unlocked.length * 125;
}

export const GAME_LIST = GAME_KEYS;
