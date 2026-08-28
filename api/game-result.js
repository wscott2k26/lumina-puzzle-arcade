import { db } from "./_lib/db.js";
import { requireSession } from "./_lib/auth.js";
import { GAME_LIST } from "./_lib/player.js";

function cleanInt(value, max) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(0, Math.round(n))) : 0;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const auth = await requireSession(req, res);
  if (!auth) return;
  const game = String(req.body?.game || "");
  if (!GAME_LIST.includes(game)) return res.status(400).json({ error: "Invalid game" });
  const score = cleanInt(req.body?.score, 100000000);
  const maxTile = cleanInt(req.body?.maxTile, 131072);
  const moves = cleanInt(req.body?.moves, 10000);
  const won = Boolean(req.body?.won);
  const sql = db();
  await sql.query(
    `INSERT INTO public.game_events (user_id, game, score, max_tile, moves, won) VALUES ($1,$2,$3,$4,$5,$6)`,
    [auth.user.id, game, score, maxTile, moves, won],
  );
  return res.status(201).json({ recorded: true });
}
