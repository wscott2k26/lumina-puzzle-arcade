import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const chrome = read("src/components/lumina/GameChrome.jsx");
const avatar = read("src/components/lumina/GameAvatar.jsx");
const css = read("src/mascotReactions.css");
assert.match(chrome, /LUMINA_MASCOT_REACTION/);
assert.match(chrome, /reactionKey/);
assert.match(avatar, /reaction/);
assert.match(avatar, /mascotReactions\.css/);
for (const name of ["focus","speed","memory","tiles","math","word","block","2048","quiz"]) assert.match(css, new RegExp(`mascot-react-${name}`));
for (const [path, marker] of [
 ["src/pages/ColorFocus.jsx", 'triggerMascotReaction("focus")'],
 ["src/pages/QuickTap.jsx", 'triggerMascotReaction("speed")'],
 ["src/pages/MemoryMatch.jsx", 'triggerMascotReaction("memory")'],
 ["src/pages/TileCalm.jsx", 'triggerMascotReaction("tiles")'],
 ["src/pages/MathSprint.jsx", 'triggerMascotReaction("math")'],
 ["src/pages/WordSpark.jsx", 'triggerMascotReaction("word")'],
 ["src/pages/BlockPuzzle.jsx", 'triggerMascotReaction("block")'],
 ["src/pages/Game2048.jsx", 'triggerMascotReaction("2048")'],
 ["src/pages/Quiz.jsx", 'triggerMascotReaction("quiz")'],
]) assert.ok(read(path).includes(marker), `${path} missing ${marker}`);
assert.match(css, /prefers-reduced-motion/);
