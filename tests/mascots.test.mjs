import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const kinds = ["focus", "speed", "memory", "tiles", "math", "word", "block", "2048", "quiz"];
const avatar = readFileSync(join(root, "src/components/lumina/GameAvatar.jsx"), "utf8");
const lab = readFileSync(join(root, "src/pages/StudioLab.jsx"), "utf8");
const css = readFileSync(join(root, "src/index.css"), "utf8");

assert.match(avatar, /function SvgAvatar/);
assert.match(avatar, /function RenderAvatar/);
assert.match(avatar, /mode !== "svg"/);
// v3.2.1 (Standard §2): Lab cards no longer stamp one skill mascot
// across a whole category — each distinct game carries its own
// glyph and palette from the per-game theme table.
assert.match(lab, /studioGameTheme/);
assert.match(lab, /GameGlyph/);
assert.equal(lab.includes("avatarKindForSkill"), false, "Lab must not flatten games into per-skill avatars");
assert.match(css, /mascot-float/);
assert.match(css, /mascot-parallax/);
assert.equal(css.includes("three.js") || avatar.includes("three"), false);

let total = 0;
for (const kind of kinds) {
  const webp = join(root, "public/mascots", `${kind}.webp`);
  const avif = join(root, "public/mascots", `${kind}.avif`);
  assert.equal(existsSync(webp), true, `missing ${kind}.webp`);
  assert.equal(existsSync(avif), true, `missing ${kind}.avif`);
  const webpSize = statSync(webp).size;
  const avifSize = statSync(avif).size;
  assert.ok(webpSize > 2000 && webpSize < 28000, `${kind}.webp size ${webpSize}`);
  assert.ok(avifSize > 1500 && avifSize < 18000, `${kind}.avif size ${avifSize}`);
  assert.equal(readFileSync(webp).subarray(0, 4).toString(), "RIFF");
  assert.equal(readFileSync(avif).subarray(4, 8).toString(), "ftyp");
  total += webpSize + avifSize;
}
assert.ok(total < 220_000, `mascot payload too large: ${total}`);
