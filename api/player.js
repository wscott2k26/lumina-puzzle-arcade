import { db } from "./_lib/db.js";
import { requireSession } from "./_lib/auth.js";
import { applyCors } from "./_lib/cors.js";
import { mergeProgress, sanitizeProgress } from "./_lib/player.js";

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  res.setHeader("Cache-Control", "no-store");
  const auth = await requireSession(req, res);
  if (!auth) return;
  const sql = db();
  const userId = auth.user.id;

  if (req.method === "GET") {
    const rows = await sql.query(
      `SELECT progress, display_name, avatar_url, updated_at FROM public.player_profiles WHERE user_id = $1`,
      [userId],
    );
    return res.status(200).json({
      user: { id: userId, name: auth.user.name, email: auth.user.email, image: auth.user.image },
      progress: rows[0]?.progress || null,
      updatedAt: rows[0]?.updated_at || null,
    });
  }

  if (req.method === "PUT") {
    const incoming = sanitizeProgress(req.body?.progress || {});
    const existing = await sql.query(`SELECT progress FROM public.player_profiles WHERE user_id = $1`, [userId]);
    const merged = mergeProgress(incoming, existing[0]?.progress || {});
    const displayName = String(auth.user.name || req.body?.displayName || "Player").slice(0, 80);
    const avatar = auth.user.image ? String(auth.user.image).slice(0, 500) : null;
    await sql.query(
      `INSERT INTO public.player_profiles (user_id, progress, display_name, avatar_url, updated_at)
       VALUES ($1, $2::jsonb, $3, $4, now())
       ON CONFLICT (user_id) DO UPDATE SET progress = EXCLUDED.progress, display_name = EXCLUDED.display_name,
       avatar_url = EXCLUDED.avatar_url, updated_at = now()`,
      [userId, JSON.stringify(merged), displayName, avatar],
    );
    return res.status(200).json({ progress: merged, synced: true });
  }

  res.setHeader("Allow", "GET, PUT");
  return res.status(405).json({ error: "Method not allowed" });
}
