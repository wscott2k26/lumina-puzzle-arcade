import { db } from "./_lib/db.js";
import { sanitizeProgress, overallScore } from "./_lib/player.js";

function metricFor(board, progress) {
  const p = sanitizeProgress(progress);
  if (board === "block") return p.stats.block.best;
  if (board === "2048") return p.stats["2048"].maxTile;
  if (board === "memory") return p.stats.memory.bestMoves || 999999;
  if (board === "quiz") return p.stats.quiz.best;
  return overallScore(p);
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const board = ["overall", "block", "2048", "memory", "quiz"].includes(String(req.query?.board)) ? String(req.query.board) : "overall";
  const sql = db();
  const rows = await sql.query(
    `SELECT p.user_id, p.progress, p.display_name, p.avatar_url, p.updated_at
     FROM public.player_profiles p
     WHERE COALESCE((p.progress->>'totalGames')::int, 0) > 0
     ORDER BY p.updated_at DESC LIMIT 500`,
  );
  const ranked = rows
    .map((row) => ({
      userId: row.user_id,
      name: row.display_name || "Lumina Player",
      image: row.avatar_url,
      value: metricFor(board, row.progress),
      levelXp: sanitizeProgress(row.progress).xp,
    }))
    .filter((row) => board !== "memory" || row.value < 999999)
    .sort((a, b) => board === "memory" ? a.value - b.value : b.value - a.value)
    .slice(0, 50)
    .map((row, index) => ({ ...row, rank: index + 1 }));
  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
  return res.status(200).json({ board, entries: ranked });
}
