import { requireSession } from "./_lib/auth.js";
import { applyCors } from "./_lib/cors.js";
import { LIMITS, enforceRateLimit, ipBucket, userBucket } from "./_lib/rateLimit.js";

const KEYS = ["memory", "focus", "speed", "math", "logic", "words"];
const BANNED = /\b(iq|dementia|adhd|diagnos|alzheimer|medical|cognitive health|intelligence test)\b/i;

function clean(body = {}) {
  const skills = {};
  for (const k of KEYS) skills[k] = Math.max(0, Math.min(100, Math.round(Number(body.skills?.[k]) || 0)));
  return {
    skills,
    totalGames: Math.max(0, Math.min(1e8, Math.round(Number(body.totalGames) || 0))),
    streak: Math.max(0, Math.min(1e5, Math.round(Number(body.streak) || 0))),
  };
}

function text(data) {
  if (typeof data?.output_text === "string") return data.output_text;
  for (const item of data?.output || []) {
    for (const part of item?.content || []) {
      if (part?.type === "output_text") return part.text;
    }
  }
  return null;
}

function safeInsight(insight) {
  if (!insight?.headline || !insight?.summary || !Array.isArray(insight?.notes) || insight.notes.length !== 3) return null;
  if (!KEYS.includes(insight.focusSkill)) return null;
  const blob = `${insight.headline} ${insight.summary} ${insight.notes.join(" ")}`;
  if (BANNED.test(blob)) return null;
  return insight;
}

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!(await enforceRateLimit(req, res, ipBucket(req, "ai-insights"), LIMITS.ip))) return;
  const auth = await requireSession(req, res);
  if (!auth) return;
  if (!(await enforceRateLimit(req, res, userBucket(auth.user.id, "ai-insights"), LIMITS.insightsUser))) return;
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "AI insights unavailable" });
  const p = clean(req.body);
  const prompt = `Summarize this Lumina brain-game performance profile: ${JSON.stringify(p)}. Return a short headline, a 1-2 sentence summary, a focusSkill from memory/focus/speed/math/logic/words, and exactly 3 practical training notes. Discuss gameplay performance only. Never claim IQ, diagnosis, dementia, ADHD, intelligence, medical status, or cognitive health.`;
  const schema = {
    type: "object",
    additionalProperties: false,
    required: ["headline", "summary", "focusSkill", "notes"],
    properties: {
      headline: { type: "string", maxLength: 70 },
      summary: { type: "string", maxLength: 260 },
      focusSkill: { type: "string", enum: KEYS },
      notes: { type: "array", minItems: 3, maxItems: 3, items: { type: "string", maxLength: 120 } },
    },
  };
  try {
    const r = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5.6-luna",
        store: false,
        input: prompt,
        text: { format: { type: "json_schema", name: "lumina_insight", strict: true, schema } },
        max_output_tokens: 650,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) throw new Error(`OpenAI ${r.status}`);
    const raw = await r.json();
    const t = text(raw);
    if (!t) throw new Error("No output");
    const insight = safeInsight(JSON.parse(t));
    if (!insight) throw new Error("Insight failed safety checks");
    return res.status(200).json({ insight });
  } catch (error) {
    console.error("Lumina insights failed", error);
    return res.status(502).json({ error: "Insight generation failed" });
  }
}
