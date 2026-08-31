import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LIMITS, __test } from "../api/_lib/rateLimit.js";
import { readHttpsUrl } from "../api/_lib/config.js";

const { memoryHit, memory, clientIp } = __test;
memory.clear();

assert.equal(LIMITS.insightsUser.max, 6);
assert.equal(LIMITS.insightsUser.windowMs, 60 * 60 * 1000);
assert.equal(LIMITS.dailyUser.max, 8);
assert.equal(LIMITS.dailyUser.windowMs, 24 * 60 * 60 * 1000);
assert.equal(LIMITS.ip.max, 30);
assert.equal(LIMITS.ip.windowMs, 10 * 60 * 1000);

const bucket = "test:user:closeout";
for (let i = 0; i < 8; i += 1) {
  const hit = memoryHit(bucket, 8, 24 * 60 * 60 * 1000, 1_000);
  assert.equal(hit.ok, true, `hit ${i + 1} should be allowed`);
}
const blocked = memoryHit(bucket, 8, 24 * 60 * 60 * 1000, 1_000);
assert.equal(blocked.ok, false);
assert.equal(blocked.remaining, 0);
assert.ok(blocked.retryAfter >= 1);

const reset = memoryHit(bucket, 8, 24 * 60 * 60 * 1000, 1_000 + 24 * 60 * 60 * 1000);
assert.equal(reset.ok, true);

assert.equal(clientIp({ headers: { "x-forwarded-for": "203.0.113.9, 10.0.0.1" } }), "203.0.113.9");
assert.equal(clientIp({ headers: {} }), "unknown");

assert.equal(readHttpsUrl(""), null);
assert.equal(readHttpsUrl("not-a-url"), null);
assert.equal(readHttpsUrl("http://example.invalid/auth"), null);
assert.equal(readHttpsUrl("https://auth.example/neondb/auth/"), "https://auth.example/neondb/auth");

const configSource = readFileSync(new URL("../api/_lib/config.js", import.meta.url), "utf8");
assert.equal(configSource.includes("ep-rough-morning"), false);
assert.equal(configSource.includes("neonauth"), false);
assert.match(configSource, /process\.env\.NEON_AUTH_URL/);

const envExample = readFileSync(new URL("../.env.example", import.meta.url), "utf8");
assert.equal(envExample.includes("ep-rough-morning"), false);
assert.match(envExample, /^NEON_AUTH_URL=$/m);

const vercel = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
const catchAll = (vercel.rewrites || []).some((rule) => String(rule.source).includes("(?!api/)"));
assert.equal(catchAll, false, "catch-all SPA rewrite would soft-404 unknown URLs");
const sources = (vercel.rewrites || []).map((rule) => rule.source);
for (const route of ["/", "/daily", "/lab", "/lab/:slug", "/focus", "/login", "/register"]) {
  assert.ok(sources.includes(route), `missing SPA rewrite for ${route}`);
}
