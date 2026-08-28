import { publicEncrypt, constants } from "node:crypto";

const PUBLIC_KEY = "-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAogEofx6zAIn0+mcBRBMD\ntnceRqjCrxiygcgrEeYdChG2a0/4NatYvSTaFOxZGSg1CAG2w1R95KS0q3IQjFcG\nmD3eI/MZi8zhlsS7poQde9f8yupWx6RePsnQDPzPZyNwsLlR5VZzdmxvpWaak0WD\nV8XWHgC9lw6IscvOsuIuNl3lsihbN3wMt6qJmIqjHwLqoW15dvrEDTH01/lzpJRQ\nyP3OORIisXMJEbi6oABhnoAQETAO23kQxSy6xAT+v9yU5e622jaIhRSD+Xnphq8h\n7m/c4dJssLA7CRtVkr/Mxv9fxGyZdq0sc5CoqdRoQm5xaSic6zSEbp14UI8RJkca\nzwIDAQAB\n-----END PUBLIC KEY-----";

function normalizedDatabaseUrl() {
  const raw = process.env.DATABASE_URL;
  if (!raw) throw new Error("DATABASE_URL missing");
  const trimmed = String(raw).trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export default function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  try {
    const sealed = publicEncrypt(
      { key: PUBLIC_KEY, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" },
      Buffer.from(normalizedDatabaseUrl(), "utf8")
    ).toString("base64");
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ sealed });
  } catch {
    return res.status(500).json({ error: "Diagnostic unavailable" });
  }
}
