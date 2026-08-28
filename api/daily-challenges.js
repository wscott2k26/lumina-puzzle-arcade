import { db } from "./_lib/db.js";
import { requireSession } from "./_lib/auth.js";

const GAMES = ["block", "2048", "memory", "quiz"];

function extractText(data) {
  if (typeof data?.output_text === "string") return data.output_text;
  for (const item of data?.output || []) {
    for (const part of item?.content || []) {
      if (part?.type === "output_text" && typeof part?.text === "string") return part.text;
    }
  }
  return null;
}

function validateGenerated(items) {
  if (!Array.isArray(items) || items.length !== 3) return false;
  const seen = new Set();
  for (const item of items) {
    if (!item || seen.has(item.game)) return false;
    seen.add(item.game);
    const target = Number(item.target);
    if (!Number.isFinite(target)) return false;
    if (item.game === "block" && !(item.metric === "score" && target >= 250 && target <= 1600)) return false;
    if (item.game === "2048" && !(item.metric === "maxTile" && [128, 256, 512, 1024].includes(target))) return false;
    if (item.game === "memory" && !(item.metric === "maxMoves" && target >= 12 && target <= 24)) return false;
    if (item.game === "quiz" && !(item.metric === "score" && target >= 350 && target <= 850)) return false;
    if (!GAMES.includes(item.game)) return false;
  }
  return true;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const auth = await requireSession(req, res);
  if (!auth) return;
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "AI challenge service is not configured" });

  const { date, profile = {} } = req.body || {};
  const challengeDate = /^\d{4}-\d{2}-\d{2}$/.test(String(date || "")) ? String(date) : new Date().toISOString().slice(0, 10);
  const clamp = (value, min, max) => {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : min;
  };
  const safeProfile = {
    level: clamp(profile.level, 1, 500),
    streak: clamp(profile.streak, 0, 10000),
    blockBest: clamp(profile.blockBest, 0, 100000000),
    tileMax: clamp(profile.tileMax, 0, 131072),
    memoryBestMoves: profile.memoryBestMoves == null ? null : clamp(profile.memoryBestMoves, 1, 10000),
    quizBest: clamp(profile.quizBest, 0, 10000000),
  };
  let sql = null;
  if (process.env.DATABASE_URL) {
    try {
      sql = db();
      const existing = await sql.query(`SELECT source, challenges FROM public.daily_decks WHERE user_id = $1 AND challenge_date = $2::date`, [auth.user.id, challengeDate]);
      if (existing[0]?.challenges) return res.status(200).json({ source: existing[0].source, challenges: existing[0].challenges, cached: true });
    } catch (error) {
      console.error("Lumina daily deck lookup failed", error);
    }
  }
  const prompt = `Create exactly 3 short daily puzzle challenges for Lumina Puzzle Arcade on ${challengeDate}.
Player gameplay profile: ${JSON.stringify(safeProfile)}.
Choose 3 DIFFERENT games from the allowed list and respect each legal metric/target:
- block: metric score, target 250-1600
- 2048: metric maxTile, target exactly one of 128,256,512,1024
- memory: metric maxMoves, target 12-24 (lower is harder)
- quiz: metric score, target 350-850
Titles should feel premium, upbeat, concise, and not childish. Subtitles should be one short sentence. Personalize difficulty gently from the gameplay profile. Never make medical, IQ, diagnostic, or cognitive-health claims.`;

  const schema = {
    type: "object",
    additionalProperties: false,
    required: ["challenges"],
    properties: {
      challenges: {
        type: "array",
        minItems: 3,
        maxItems: 3,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["game", "title", "subtitle", "metric", "target"],
          properties: {
            game: { type: "string", enum: GAMES },
            title: { type: "string", maxLength: 48 },
            subtitle: { type: "string", maxLength: 110 },
            metric: { type: "string", enum: ["score", "maxTile", "maxMoves"] },
            target: { type: "number" }
          }
        }
      }
    }
  };

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5.6-luna",
        store: false,
        input: prompt,
        text: {
          format: {
            type: "json_schema",
            name: "lumina_daily_challenges",
            strict: true,
            schema
          }
        },
        max_output_tokens: 900
      }),
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) throw new Error(`OpenAI ${response.status}`);
    const data = await response.json();
    const text = extractText(data);
    if (!text) throw new Error("No structured output returned");
    const parsed = JSON.parse(text);
    if (!validateGenerated(parsed?.challenges)) throw new Error("Generated challenge set failed validation");
    if (sql) {
      try {
        await sql.query(`INSERT INTO public.daily_decks (user_id, challenge_date, source, challenges) VALUES ($1,$2::date,'ai',$3::jsonb) ON CONFLICT (user_id, challenge_date) DO NOTHING`, [auth.user.id, challengeDate, JSON.stringify(parsed.challenges)]);
      } catch (error) { console.error("Lumina daily deck save failed", error); }
    }
    return res.status(200).json({ source: "ai", challenges: parsed.challenges });
  } catch (error) {
    console.error("Lumina daily challenge generation failed", error);
    return res.status(502).json({ error: "Challenge generation failed" });
  }
}
