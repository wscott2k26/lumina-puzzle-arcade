import { applyCors, isNativeOrigin } from "./_lib/cors.js";
import { APP_ORIGIN, NEON_AUTH_URL } from "./_lib/config.js";

function pathFromQuery(value) {
  if (Array.isArray(value)) return value.join("/");
  return String(value || "").replace(/^\\/+/, "");
}

export function sanitizeSetCookie(cookie, nativeRequest = false) {
  let value = String(cookie || "")
    .replace(/;\\s*Domain=[^;]+/gi, "")
    .trim();

  if (!nativeRequest) return value;

  value = value
    .replace(/;\\s*SameSite=[^;]+/gi, "")
    .trim();

  if (!/(?:^|;)\\s*Secure(?:;|$)/i.test(value)) {
    value += "; Secure";
  }

  return value + "; SameSite=None";
}

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  const path = pathFromQuery(req.query?.path);
  if (!path) return res.status(404).json({ error: "Auth route not found" });

  const target = new URL(`${NEON_AUTH_URL}/${path}`);
  for (const [key, value] of Object.entries(req.query || {})) {
    if (key === "path" || value == null) continue;
    if (Array.isArray(value)) {
      for (const item of value) target.searchParams.append(key, String(item));
    } else {
      target.searchParams.set(key, String(value));
    }
  }

  const nativeRequest = isNativeOrigin(req.headers.origin);
  const headers = {
    accept: req.headers.accept || "application/json",
  };

  for (const name of ["cookie", "content-type", "user-agent"]) {
    const value = req.headers[name];
    if (value) headers[name] = value;
  }

  if (nativeRequest) {
    headers.origin = APP_ORIGIN;
    headers.referer = APP_ORIGIN + "/";
  } else {
    for (const name of ["origin", "referer"]) {
      const value = req.headers[name];
      if (value) headers[name] = value;
    }
  }

  let body;
  if (!["GET", "HEAD"].includes(req.method)) {
    if (Buffer.isBuffer(req.body) || typeof req.body === "string") {
      body = req.body;
    } else if (req.body != null) {
      body = JSON.stringify(req.body);
      if (!headers["content-type"]) headers["content-type"] = "application/json";
    }
  }

  try {
    const upstream = await fetch(target, {
      method: req.method,
      headers,
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
    });

    for (const name of ["content-type", "cache-control", "location"]) {
      const value = upstream.headers.get(name);
      if (value) res.setHeader(name, value);
    }

    const getSetCookie = upstream.headers.getSetCookie?.bind(upstream.headers);
    const cookies = getSetCookie ? getSetCookie() : [];
    if (cookies?.length) {
      res.setHeader("Set-Cookie", cookies.map((cookie) => sanitizeSetCookie(cookie, nativeRequest)));
    } else {
      const cookie = upstream.headers.get("set-cookie");
      if (cookie) res.setHeader("Set-Cookie", sanitizeSetCookie(cookie, nativeRequest));
    }

    const payload = Buffer.from(await upstream.arrayBuffer());
    return res.status(upstream.status).send(payload);
  } catch (error) {
    console.error("Lumina auth proxy failed", error);
    return res.status(502).json({ error: "Authentication service unavailable" });
  }
}
