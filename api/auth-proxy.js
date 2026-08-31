import { NEON_AUTH_URL } from "./_lib/config.js";

function pathFromQuery(value) {
  const raw = Array.isArray(value) ? value.join("/") : String(value || "");
  const path = raw.replace(/^\/+/, "");
  if (!path || path.includes("..") || path.includes("\\") || /:\/\//.test(path)) return "";
  return path;
}

function sanitizeSetCookie(cookie) {
  return String(cookie || "")
    .replace(/;\s*Domain=[^;]+/gi, "")
    .trim();
}

export default async function handler(req, res) {
  if (!NEON_AUTH_URL) return res.status(503).json({ error: "Authentication service unavailable" });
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

  const headers = {
    accept: req.headers.accept || "application/json",
  };

  for (const name of ["cookie", "content-type", "origin", "referer", "user-agent"]) {
    const value = req.headers[name];
    if (value) headers[name] = value;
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
      res.setHeader("Set-Cookie", cookies.map(sanitizeSetCookie));
    } else {
      const cookie = upstream.headers.get("set-cookie");
      if (cookie) res.setHeader("Set-Cookie", sanitizeSetCookie(cookie));
    }

    const payload = Buffer.from(await upstream.arrayBuffer());
    return res.status(upstream.status).send(payload);
  } catch (error) {
    console.error("Lumina auth proxy failed", error);
    return res.status(502).json({ error: "Authentication service unavailable" });
  }
}
