import { db } from "./db.js";

export const LIMITS = {
  insightsUser: { max: 6, windowMs: 60 * 60 * 1000 },
  dailyUser: { max: 8, windowMs: 24 * 60 * 60 * 1000 },
  ip: { max: 30, windowMs: 10 * 60 * 1000 },
};

const memory = new Map();

function clientIp(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  const real = String(req.headers["x-real-ip"] || "").trim();
  const ip = forwarded || real || "unknown";
  return ip.slice(0, 80);
}

function memoryHit(bucket, max, windowMs, now = Date.now()) {
  const current = memory.get(bucket);
  if (!current || now - current.windowStart >= windowMs) {
    memory.set(bucket, { hits: 1, windowStart: now });
    if (memory.size > 5000) {
      for (const [key, value] of memory) {
        if (now - value.windowStart >= windowMs) memory.delete(key);
      }
    }
    return { ok: true, remaining: max - 1, retryAfter: Math.ceil(windowMs / 1000) };
  }
  const hits = current.hits + 1;
  current.hits = hits;
  const retryAfter = Math.max(1, Math.ceil((current.windowStart + windowMs - now) / 1000));
  if (hits > max) return { ok: false, remaining: 0, retryAfter };
  return { ok: true, remaining: Math.max(0, max - hits), retryAfter };
}

async function dbHit(bucket, max, windowMs) {
  const sql = db();
  await sql.query(
    `CREATE TABLE IF NOT EXISTS public.api_rate_limits (
      bucket text PRIMARY KEY,
      hits integer NOT NULL DEFAULT 0,
      window_start timestamptz NOT NULL DEFAULT now()
    )`,
  );
  const rows = await sql.query(
    `INSERT INTO public.api_rate_limits (bucket, hits, window_start)
     VALUES ($1, 1, now())
     ON CONFLICT (bucket) DO UPDATE SET
       hits = CASE
         WHEN public.api_rate_limits.window_start <= now() - ($2::int * interval '1 millisecond') THEN 1
         ELSE public.api_rate_limits.hits + 1
       END,
       window_start = CASE
         WHEN public.api_rate_limits.window_start <= now() - ($2::int * interval '1 millisecond') THEN now()
         ELSE public.api_rate_limits.window_start
       END
     RETURNING hits, window_start`,
    [bucket, windowMs],
  );
  const hits = Number(rows[0]?.hits || 1);
  const started = new Date(rows[0]?.window_start || Date.now()).getTime();
  const retryAfter = Math.max(1, Math.ceil((started + windowMs - Date.now()) / 1000));
  if (hits > max) return { ok: false, remaining: 0, retryAfter };
  return { ok: true, remaining: Math.max(0, max - hits), retryAfter };
}

export async function hitLimit(bucket, { max, windowMs }) {
  if (process.env.DATABASE_URL) {
    try {
      return await dbHit(bucket, max, windowMs);
    } catch (error) {
      console.error("Lumina rate limit store unavailable", error);
    }
  }
  return memoryHit(bucket, max, windowMs);
}

export async function enforceRateLimit(req, res, bucket, limit) {
  const result = await hitLimit(bucket, limit);
  res.setHeader("X-RateLimit-Limit", String(limit.max));
  res.setHeader("X-RateLimit-Remaining", String(result.remaining));
  if (result.ok) return true;
  res.setHeader("Retry-After", String(result.retryAfter));
  res.status(429).json({ error: "Too many requests" });
  return false;
}

export function ipBucket(req, prefix) {
  return `${prefix}:ip:${clientIp(req)}`;
}

export function userBucket(userId, prefix) {
  return `${prefix}:user:${String(userId || "anon").slice(0, 80)}`;
}

export const __test = { memoryHit, memory, clientIp };
