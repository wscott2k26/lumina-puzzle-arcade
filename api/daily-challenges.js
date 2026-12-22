import { db } from "./_lib/db.js";
import { requireSession } from "./_lib/auth.js";
import { applyCors } from "./_lib/cors.js";
import { LIMITS, enforceRateLimit, ipBucket, userBucket } from "./_lib/rateLimit.js";

const GAMES = ["block", "2048", "memory", "quiz", "focus", "speed", "math", "word", "tiles", "eyes"];
const SKILLS = ["memory", "focus", "speed", "math", "logic", "words", "observation"];

function extractText(data) {
  if (typeof data?.output_text === "string") return data.output_text;
  for (const item of data?.output || []) {
    for (const part of item?.content || []) {
      if (part?.type === "output_text" && typeof part?.text === "string") return part.text;
    }
  }
  return null;
}

function validTarget(item) {
  const target = Number(item?.target);
  if (!Number.isFinite(target)) return false;
  if (item.game === "block") return item.metric === "score" && target >= 250 && target <= 1600;
  if (item.game === "2048") return item.metric === "maxTile" && [128, 256, 512, 1024].includes(target);
  if (item.game === "memory") return item.metric === "maxMoves" && target >= 12 && target <= 24;
  if (item.game === "quiz") return item.metric === "score" && target >= 350 && target <= 850;
  if (item.game === "focus") return item.metric === "score" && target >= 300 && target <= 1600;
  if (item.game === "speed") return item.metric === "score" && target >= 300 && target <= 1300;
  if (item.game === "math") return item.metric === "score" && target >= 300 && target <= 1800;
  if (item.game === "word") return item.metric === "score" && target >= 300 && target <= 1500;
  if (item.game === "tiles") return item.metric === "score" && target >= 300 && target <= 2000;
  if (item.game === "eyes") return item.metric === "score" && target >= 300 && target <= 2000;
  return false;
}

function validateGenerated(items) {
  if (!Array.isArray(items) || items.length !== 5) return false;
  const seen = new Set();
  for (const item of items) {
    if (!item || !GAMES.includes(item.game) || seen.has(item.game) || !validTarget(item)) return false;
    seen.add(item.game);
  }
  return true;
}

function clamp(value, min, max) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : min;
}

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!(await enforceRateLimit(req, res, ipBucket(req, "ai-daily"), LIMITS.ip))) return;
  const auth = await requireSession(req, res);
  if (!auth) return;
  if (!(await enforceRateLimit(req, res, userBucket(auth.user.id, "ai-daily"), LIMITS.dailyUser))) return;
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "AI challenge service is not configured" });

  const { date, profile = {} } = req.body || {};
  const challengeDate = /^\d{4}-\d{2}-\d{2}$/.test(String(date || "")) ? String(date) : new Date().toISOString().slice(0, 10);
  const skills = {};
  for (const key of SKILLS) skills[key] = clamp(profile.skills?.[key], 0, 100);
  const safeProfile = {
    level: clamp(profile.level, 1, 500),
    tier: clamp(profile.tier, 1, 5),
    streak: clamp(profile.streak, 0, 10000),
    skills,
    blockBest: clamp(profile.blockBest, 0, 100000000),
    tileMax: clamp(profile.tileMax, 0, 131072),
    memoryBestMoves: profile.memoryBestMoves == null ? null : clamp(profile.memoryBestMoves, 1, 10000),
    quizBest: clamp(profile.quizBest, 0, 10000000),
    focusBest: clamp(profile.focusBest, 0, 10000000),
    speedBest: clamp(profile.speedBest, 0, 10000000),
    speedBestMs: profile.speedBestMs == null ? null : clamp(profile.speedBestMs, 80, 10000),
    mathBest: clamp(profile.mathBest, 0, 10000000),
    wordBest: clamp(profile.wordBest, 0, 10000000),
    tilesBest: clamp(profile.tilesBest, 0, 10000000),
    tilesLevel: clamp(profile.tilesLevel, 0, 100000),
    eyesBest: clamp(profile.eyesBest, 0, 10000000),
  };

  let sql = null;
  if (process.env.DATABASE_URL) {
    try {
      sql = db();
      const existing = await sql.query(
        `SELECT source, challenges FROM public.daily_decks WHERE user_id = $1 AND challenge_date = $2::date`,
        [auth.user.id, challengeDate],
      );
      if (Array.isArray(existing[0]?.challenges) && existing[0].challenges.length === 5) {
        return res.status(200).json({ source: existing[0].source, challenges: existing[0].challenges, cached: true });
      }
    } catch (error) {
      console.error("Lumina daily deck lookup failed", error);
    }
  }

  const prompt = `Create exactly 5 short daily brain-game challenges for Lumina on ${challengeDate}.
Player gameplay profile: ${JSON.stringify(safeProfile)}.
Choose 5 DIFFERENT games from the allowed list. Prefer a balanced workout, but gently favor skills with lower gameplay scores. The profile's tier (1-5) is the player's workout difficulty tier: at tier 1 keep targets near the gentle end of each legal band; as the tier rises, aim targets progressively toward the upper part of each band (for memory, toward the lower end — fewer moves is harder). Respect every legal metric and target:
- block: metric score, target 250-1600
- 2048: metric maxTile, target exactly one of 128,256,512,1024
- memory: metric maxMoves, target 12-24 (lower is harder)
- quiz: metric score, target 350-850
- focus: metric score, target 300-1600
- speed: metric score, target 300-1300
- math: metric score, target 300-1800
- word: metric score, target 300-1500
- tiles: metric score, target 300-2000
- eyes: metric score, target 300-2000
Titles should feel premium, adult-friendly, upbeat, concise, and distinct. Subtitles should be one short sentence. Personalize difficulty only from gameplay performance. Never make medical, diagnostic, dementia, ADHD, intelligence, IQ, personality, or cognitive-health claims.`;

  const schema = {
    type: "object",
    additionalProperties: false,
    required: ["challenges"],
    properties: {
      challenges: {
        type: "array",
        minItems: 5,
        maxItems: 5,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["game", "title", "subtitle", "metric", "target"],
          properties: {
            game: { type: "string", enum: GAMES },
            title: { type: "string", maxLength: 48 },
            subtitle: { type: "string", maxLength: 110 },
            metric: { type: "string", enum: ["score", "maxTile", "maxMoves"] },
            target: { type: "number" },
          },
        },
      },
    },
  };

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5.6-luna",
        store: false,
        input: prompt,
        text: { format: { type: "json_schema", name: "lumina_daily_workout", strict: true, schema } },
        max_output_tokens: 1200,
      }),
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) throw new Error(`OpenAI ${response.status}`);
    const data = await response.json();
    const text = extractText(data);
    if (!text) throw new Error("No structured output returned");
    const parsed = JSON.parse(text);
    if (!validateGenerated(parsed?.challenges)) throw new Error("Generated challenge set failed validation");
    const banned = /\b(iq|dementia|adhd|diagnos|alzheimer|medical|cognitive health)\b/i;
    if (parsed.challenges.some((item) => banned.test(`${item.title} ${item.subtitle}`))) {
      throw new Error("Generated challenge copy failed safety checks");
    }

    if (sql) {
      try {
        await sql.query(
          `INSERT INTO public.daily_decks (user_id, challenge_date, source, challenges)
           VALUES ($1,$2::date,'ai',$3::jsonb)
           ON CONFLICT (user_id, challenge_date)
           DO UPDATE SET source = EXCLUDED.source, challenges = EXCLUDED.challenges, created_at = now()`,
          [auth.user.id, challengeDate, JSON.stringify(parsed.challenges)],
        );
      } catch (error) {
        console.error("Lumina daily deck save failed", error);
      }
    }
    return res.status(200).json({ source: "ai", challenges: parsed.challenges });
  } catch (error) {
    console.error("Lumina daily challenge generation failed", error);
    return res.status(502).json({ error: "Challenge generation failed" });
  }
}
