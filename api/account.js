import { db } from "./_lib/db.js";
import { requireSession } from "./_lib/auth.js";
import { applyCors, isNativeOrigin } from "./_lib/cors.js";

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  if (req.method !== "DELETE") {
    res.setHeader("Allow", "DELETE");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const auth = await requireSession(req, res);
  if (!auth) return;
  const sql = db();
  await sql.query(`DELETE FROM public.player_profiles WHERE user_id = $1`, [auth.user.id]);
  try { await sql.query(`DELETE FROM public.game_events WHERE user_id = $1`, [auth.user.id]); } catch { /* optional analytics table */ }
  try { await sql.query(`DELETE FROM public.daily_decks WHERE user_id = $1`, [auth.user.id]); } catch { /* optional cache table */ }
  try { await sql.query(`DELETE FROM public.api_rate_limits WHERE bucket LIKE $1`, [`%:user:${auth.user.id}`]); } catch { /* optional limiter table */ }
  await sql.query(`DELETE FROM neon_auth."user" WHERE id = $1`, [auth.user.id]);
  const sameSite = isNativeOrigin(req.headers?.origin) ? "None" : "Lax";
  res.setHeader("Set-Cookie", [
    `better-auth.session_token=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=${sameSite}`,
    `__Secure-neon-auth.session_token=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=${sameSite}`,
  ]);
  return res.status(200).json({ deleted: true });
}
