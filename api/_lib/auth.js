import { NEON_AUTH_URL } from "./config.js";

function cookieHeader(req) {
  return req.headers.cookie || req.headers.Cookie || "";
}

export async function getSession(req) {
  if (!NEON_AUTH_URL) return null;
  const cookie = cookieHeader(req);
  if (!cookie) return null;
  try {
    const response = await fetch(`${NEON_AUTH_URL}/get-session`, {
      method: "GET",
      headers: { cookie, accept: "application/json" },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    const user = data?.user || data?.session?.user || null;
    if (!user?.id) return null;
    return { user, session: data?.session || data };
  } catch {
    return null;
  }
}

export async function requireSession(req, res) {
  const session = await getSession(req);
  if (!session) {
    res.status(401).json({ error: "Authentication required" });
    return null;
  }
  return session;
}
