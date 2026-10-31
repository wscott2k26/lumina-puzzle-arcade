import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");

const routes = [
  "api/account.js",
  "api/auth-proxy.js",
  "api/daily-challenges.js",
  "api/game-result.js",
  "api/health.js",
  "api/insights.js",
  "api/leaderboard.js",
  "api/player.js",
];

for (const path of routes) {
  const source = read(path);
  assert.match(source, /applyCors/, `${path} must import/use native CORS`);
  assert.match(source, /applyCors\(req,\s*res\)/, `${path} must run native CORS before route logic`);
}

const cors = read("api/_lib/cors.js");
assert.match(cors, /https:\/\/localhost/);
assert.match(cors, /capacitor:\/\/localhost/);
assert.match(cors, /Access-Control-Allow-Credentials/);
assert.match(cors, /OPTIONS/);

console.log("native API CORS tests passed");
