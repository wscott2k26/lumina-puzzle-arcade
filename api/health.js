import { db } from "./_lib/db.js";
import { NEON_AUTH_URL } from "./_lib/config.js";
import { applyCors } from "./_lib/cors.js";

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  let database = "unavailable";
  if (process.env.DATABASE_URL) {
    try {
      const sql = db();
      await sql.query("SELECT 1 AS ok");
      database = "ok";
    } catch {
      database = "error";
    }
  }

  res.setHeader("Cache-Control", "no-store");
  return res.status(database === "error" ? 503 : 200).json({
    ok: database !== "error",
    app: "lumina-puzzle-arcade",
    version: "3.0.0",
    backend: "neon",
    database,
    auth: NEON_AUTH_URL ? "neon-auth" : "unavailable",
    ai: process.env.OPENAI_API_KEY ? "configured" : "fallback-ready",
  });
}
