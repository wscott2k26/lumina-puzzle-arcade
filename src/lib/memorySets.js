import { fingerprint, mulberry32, shuffleSeeded } from "./adaptive.js";

// Memory Match symbol sets. The board used to be the same 8 emojis
// forever; now the CONTENT rotates too — a themed set is chosen per
// day (and advances on restart), so a new day can mean a new ocean,
// orchard or sweet shop to memorize, not just a new layout.
export const MEMORY_SETS = [
  { id: "starlight", name: "Starlight", symbols: ["🌟", "💎", "🔥", "🌙", "⚡", "🌸", "🎯", "🦋"] },
  { id: "ocean", name: "Ocean Friends", symbols: ["🐠", "🐙", "🦀", "🐚", "🌊", "⚓", "🦑", "🐳"] },
  { id: "garden", name: "Garden", symbols: ["🌻", "🍄", "🐝", "🌷", "🍀", "🦗", "🌼", "🐞"] },
  { id: "orchard", name: "Orchard", symbols: ["🍎", "🍐", "🍊", "🍋", "🍉", "🍇", "🍓", "🍒"] },
  { id: "sky", name: "Night Sky", symbols: ["☀️", "🌈", "☁️", "⭐", "🪐", "🚀", "🔭", "🌠"] },
  { id: "sweet", name: "Sweet Shop", symbols: ["🍦", "🧁", "🍩", "🍪", "🍬", "🍭", "🎂", "🍫"] },
];

export function memorySetAt(index) {
  const len = MEMORY_SETS.length;
  return MEMORY_SETS[((index % len) + len) % len];
}

// Pure deck builder: same (seed, setIndex) → same set, same layout.
export function buildMemoryDeck(seed, setIndex = 0, pairs = 8) {
  const set = memorySetAt(setIndex);
  const rng = mulberry32(seed);
  const items = set.symbols.slice(0, pairs);
  const cards = shuffleSeeded(rng, [...items, ...items]).map((emoji, i) => ({
    id: i,
    emoji,
    flipped: false,
    matched: false,
  }));
  return {
    set,
    cards,
    fingerprint: fingerprint("memory", `${set.id}:${cards.map((c) => c.emoji).join("|")}`),
  };
}
