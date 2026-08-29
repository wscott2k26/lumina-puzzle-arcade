const NATIVE_ORIGINS = new Set([
  "https://localhost",
  "capacitor://localhost",
]);

export function isNativeOrigin(value) {
  return NATIVE_ORIGINS.has(String(value || ""));
}

export function applyCors(req, res) {
  const origin = String(req.headers?.origin || "");
  if (isNativeOrigin(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("Vary", "Origin");
  }
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Max-Age", "86400");
    res.status(204).end();
    return true;
  }
  return false;
}
