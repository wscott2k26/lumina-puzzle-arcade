export function readHttpsUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return null;
    return url.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

export const NEON_AUTH_URL = readHttpsUrl(process.env.NEON_AUTH_URL);
export const APP_ORIGIN = readHttpsUrl(process.env.APP_ORIGIN) || "https://lumina-puzzle-arcade.vercel.app";
