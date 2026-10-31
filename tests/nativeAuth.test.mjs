import assert from "node:assert/strict";
import { applyCors, isNativeOrigin } from "../api/_lib/cors.js";
import { sanitizeSetCookie } from "../api/auth-proxy.js";

assert.equal(isNativeOrigin("https://localhost"), true);
assert.equal(isNativeOrigin("capacitor://localhost"), true);
assert.equal(isNativeOrigin("https://localhost.evil.example"), false);
assert.equal(isNativeOrigin("https://lumina.example"), false);

const headers = new Map();
const res = {
  statusCode: 200,
  ended: false,
  setHeader(name, value) { headers.set(String(name).toLowerCase(), value); },
  status(code) { this.statusCode = code; return this; },
  end() { this.ended = true; return this; },
};

const handled = applyCors({ method: "OPTIONS", headers: { origin: "https://localhost" } }, res);
assert.equal(handled, true);
assert.equal(res.statusCode, 204);
assert.equal(res.ended, true);
assert.equal(headers.get("access-control-allow-origin"), "https://localhost");
assert.equal(headers.get("access-control-allow-credentials"), "true");

const original = "better-auth.session_token=abc; Domain=auth.example.com; Path=/; HttpOnly; Secure; SameSite=Lax";
const webCookie = sanitizeSetCookie(original, false);
assert.equal(webCookie.includes("Domain="), false);
assert.equal(webCookie.includes("SameSite=Lax"), true);

const nativeCookie = sanitizeSetCookie(original, true);
assert.equal(nativeCookie.includes("Domain="), false);
assert.equal(nativeCookie.includes("HttpOnly"), true);
assert.equal(nativeCookie.includes("Path=/"), true);
assert.match(nativeCookie, /SameSite=None/i);
assert.equal((nativeCookie.match(/;\s*Secure/gi) || []).length, 1);

console.log("native auth tests passed");
