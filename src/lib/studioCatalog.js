const ROWS = [
  ["rose-ink", "Rose Ink", "focus", "stroop", "Name the ink. Ignore the word."],
  ["quiet-signal", "Quiet Signal", "focus", "match-color", "Tap the color that was named."],
  ["color-trap", "Color Trap", "focus", "stroop", "The word is a decoy. Trust the hue."],
  ["shadow-word", "Shadow Word", "focus", "stroop", "Read color, not language."],
  ["hue-guard", "Hue Guard", "focus", "match-color", "Guard the named color from lookalikes."],
  ["blink-filter", "Blink Filter", "focus", "odd-one", "Find the one color that does not belong."],
  ["split-attention", "Split Attention", "focus", "direction", "Tap the opposite of the arrow."],
  ["ink-vs-type", "Ink vs Type", "focus", "stroop", "Classic Stroop, shorter and sharper."],
  ["false-label", "False Label", "focus", "stroop", "Every label is lying. Follow ink."],
  ["color-lock", "Color Lock", "focus", "match-color", "Lock onto one named color, fast."],
  ["pulse-filter", "Pulse Filter", "focus", "count", "Count the pulses of one color."],
  ["name-the-hue", "Name the Hue", "focus", "match-color", "Say the color with a tap."],
  ["ignore-script", "Ignore Script", "focus", "stroop", "Language wants in. Keep it out."],
  ["dual-stream", "Dual Stream", "focus", "direction", "Arrows flip. You stay accurate."],
  ["focus-gate", "Focus Gate", "focus", "odd-one", "One tile broke the rule."],
  ["chromatic-call", "Chromatic Call", "focus", "match-color", "A color is called. Hit it."],
  ["word-mirage", "Word Mirage", "focus", "stroop", "The word is a mirage."],
  ["signal-clean", "Signal Clean", "focus", "odd-one", "Clean the odd signal out."],
  ["green-light", "Green Light", "speed", "go-nogo", "Tap green. Freeze on red."],
  ["snap-window", "Snap Window", "speed", "wait-tap", "Wait for the flash, then snap."],
  ["fast-gate", "Fast Gate", "speed", "go-nogo", "The gate opens only on green."],
  ["pulse-tap", "Pulse Tap", "speed", "wait-tap", "Tap the instant the pulse hits."],
  ["launch-cue", "Launch Cue", "speed", "wait-tap", "Hold still, then launch."],
  ["hair-trigger", "Hair Trigger", "speed", "go-nogo", "Hair trigger, zero false starts."],
  ["go-flash", "Go Flash", "speed", "wait-tap", "A single flash is your cue."],
  ["wait-then-hit", "Wait Then Hit", "speed", "wait-tap", "Patience, then precision."],
  ["reflex-lane", "Reflex Lane", "speed", "go-nogo", "Stay in lane. Green only."],
  ["instant-green", "Instant Green", "speed", "wait-tap", "Green means now."],
  ["cue-burst", "Cue Burst", "speed", "go-nogo", "Burst on go, freeze on stop."],
  ["tap-storm", "Tap Storm", "speed", "wait-tap", "Five clean reaction windows."],
  ["startle-guard", "Startle Guard", "speed", "go-nogo", "Don't flinch at red."],
  ["lightning-pad", "Lightning Pad", "speed", "wait-tap", "Hit the pad at lightning."],
  ["beat-the-bell", "Beat the Bell", "speed", "wait-tap", "Beat the cue, not the wait."],
  ["quick-flag", "Quick Flag", "speed", "go-nogo", "Green flag go. Red flag hold."],
  ["fire-on-green", "Fire on Green", "speed", "go-nogo", "Fire only when it is safe."],
  ["zero-lag", "Zero Lag", "speed", "wait-tap", "Cut lag without jumping early."],
  ["echo-path", "Echo Path", "memory", "sequence", "Replay the glowing path."],
  ["twin-faces", "Twin Faces", "memory", "pair-flash", "Which face was in the flash?"],
  ["last-letter", "Last Letter", "memory", "nback", "Was this the same as last?"],
  ["hold-pattern", "Hold Pattern", "memory", "sequence", "Hold the pattern, then tap it."],
  ["ghost-sequence", "Ghost Sequence", "memory", "sequence", "The sequence vanishes. You don't."],
  ["pair-garden", "Pair Garden", "memory", "pair-flash", "A garden flashes. Name a flower."],
  ["one-back", "One Back", "memory", "nback", "Tap when it matches one back."],
  ["two-step", "Two Step", "memory", "sequence", "Two more steps each round."],
  ["tile-whisper", "Tile Whisper", "memory", "pair-flash", "Tiles whisper, then hide."],
  ["face-repeat", "Face Repeat", "memory", "nback", "Did this face just appear?"],
  ["order-keep", "Order Keep", "memory", "sequence", "Keep the order exact."],
  ["vanish-match", "Vanish Match", "memory", "pair-flash", "Match what vanished."],
  ["memory-bridge", "Memory Bridge", "memory", "sequence", "Bridge the gap from show to tap."],
  ["recall-ring", "Recall Ring", "memory", "nback", "A ring of letters. Same as last?"],
  ["sequence-glow", "Sequence Glow", "memory", "sequence", "Follow the glow, then copy it."],
  ["hidden-twin", "Hidden Twin", "memory", "pair-flash", "Spot the twin you already saw."],
  ["trace-back", "Trace Back", "memory", "nback", "Trace one step back."],
  ["keep-three", "Keep Three", "memory", "sequence", "Keep three beats in working memory."],
  ["fast-sum", "Fast Sum", "math", "math", "Add under light pressure."],
  ["times-dash", "Times Dash", "math", "math", "Multiplication, no calculator."],
  ["minus-lane", "Minus Lane", "math", "math", "Subtraction in a clean lane."],
  ["number-duel", "Number Duel", "math", "compare", "Which number wins?"],
  ["even-call", "Even Call", "math", "even-odd", "Even or odd, instantly."],
  ["next-number", "Next Number", "math", "pattern", "What comes next in the run?"],
  ["double-half", "Double or Half", "math", "math", "Double it or cut it in half."],
  ["bigger-win", "Bigger Win", "math", "compare", "Tap the larger value."],
  ["triple-add", "Triple Add", "math", "math", "Three numbers, one total."],
  ["times-table", "Times Table", "math", "math", "Tables, but make it a game."],
  ["estimate", "Estimate", "math", "compare", "Which estimate is closer?"],
  ["count-up", "Count Up", "math", "pattern", "Count the hidden rule up."],
  ["quick-percent", "Quick Percent", "math", "math", "10% and 50% at speed."],
  ["remainder", "Remainder", "math", "even-odd", "Parity first, speed second."],
  ["place-value", "Place Value", "math", "compare", "Bigger place, bigger number."],
  ["split-total", "Split Total", "math", "math", "Split the total from two parts."],
  ["balance-scale", "Balance Scale", "math", "compare", "Which side of the scale is heavier?"],
  ["odd-shape", "Odd Shape", "logic", "odd-one", "One shape broke the set."],
  ["rotate-match", "Rotate Match", "logic", "odd-one", "Find the rotation that does not fit."],
  ["rule-finder", "Rule Finder", "logic", "pattern", "Find the rule, then the next."],
  ["pattern-next", "Pattern Next", "logic", "pattern", "Complete the sequence."],
  ["shape-sort", "Shape Sort", "logic", "category", "Which shape belongs with the set?"],
  ["logic-gate", "Logic Gate", "logic", "true-false", "True or false under a simple rule."],
  ["which-doesnt", "Which Doesn't", "logic", "odd-one", "Which doesn't belong?"],
  ["mirror-piece", "Mirror Piece", "logic", "odd-one", "One tile is not a mirror."],
  ["grid-odd", "Grid Odd", "logic", "odd-one", "Scan the grid for the odd one."],
  ["sequence-rule", "Sequence Rule", "logic", "pattern", "The rule is arithmetic. Catch it."],
  ["category-split", "Category Split", "logic", "category", "Split by category, not looks."],
  ["true-path", "True Path", "logic", "true-false", "Is the statement true?"],
  ["set-match", "Set Match", "logic", "category", "Match the set's hidden rule."],
  ["if-then", "If Then", "logic", "true-false", "If the rule holds, tap true."],
  ["spatial-flip", "Spatial Flip", "logic", "odd-one", "One figure flipped the wrong way."],
  ["missing-piece", "Missing Piece", "logic", "pattern", "What missing piece continues it?"],
  ["same-diff", "Same Difference", "logic", "pattern", "Same difference, next term."],
  ["block-rule", "Block Rule", "logic", "category", "Apply the block's rule."],
  ["word-mix", "Word Mix", "words", "scramble", "Unscramble the mixed letters."],
  ["rhyme-pick", "Rhyme Pick", "words", "rhyme", "Pick the word that rhymes."],
  ["missing-letter", "Missing Letter", "words", "missing-letter", "Fill the missing letter."],
  ["category-word", "Category Word", "words", "category", "Which word fits the category?"],
  ["vowel-count", "Vowel Count", "words", "count", "How many vowels?"],
  ["anagram-snap", "Anagram Snap", "words", "scramble", "Snap the anagram back together."],
  ["opposites", "Opposites", "words", "category", "Pick the opposite pair member."],
  ["synonym-hit", "Synonym Hit", "words", "category", "Hit the closest synonym."],
  ["first-letter", "First Letter", "words", "missing-letter", "Restore the first letter."],
  ["word-build", "Word Build", "words", "scramble", "Build the word from parts."],
  ["clue-catch", "Clue Catch", "words", "scramble", "Catch the word from a clue."],
  ["plural-form", "Plural Form", "words", "missing-letter", "Fix the plural form."],
  ["compound", "Compound", "words", "category", "Which is the compound word?"],
  ["prefix-lab", "Prefix Lab", "words", "missing-letter", "Restore the prefix."],
  ["suffix-lab", "Suffix Lab", "words", "missing-letter", "Restore the suffix."],
  ["homophone", "Homophone", "words", "rhyme", "Same sound, right spelling."],
  ["spell-check", "Spell Check", "words", "scramble", "The letters are right. The order is not."],
  ["silent-letter", "Silent Letter", "words", "missing-letter", "Put the silent letter back."],
  ["word-sort", "Word Sort", "words", "category", "Sort the odd word out."],
];

const SKILL_WORLD = {
  focus: "world-focus",
  speed: "world-speed",
  memory: "world-memory",
  math: "world-math",
  logic: "world-block",
  words: "world-word",
};

const SKILL_STAT = {
  focus: "focus",
  speed: "speed",
  memory: "memory",
  math: "math",
  logic: "block",
  words: "word",
};

// v3.2.1 — the honest catalog (Storm And Me Standard §2). The 108
// rows above are LEVELS of 19 distinct games, not 108 games. A level
// keeps its slug (saved progress, lab allowance, and the engine all
// key off it), but the catalog's top level is the parent game, and
// every count the UI shows counts games and levels truthfully.
const GAME_ROWS = [
  ["stroop", "Stroop Clash", "Name the ink, ignore the word — the classic Stroop test at speed."],
  ["match-color", "Hue Match", "Tap the color that was named, not the one shouting at you."],
  ["odd-one", "Odd One Out", "Everything matches except one. Find it."],
  ["direction", "Flip Arrows", "Arrows lie — tap the direction the rule demands."],
  ["count", "Pulse Count", "Count the flashes of a single color, nothing else."],
  ["go-nogo", "Go / No-Go", "Tap on green. Freeze on everything else."],
  ["wait-tap", "Wait For It", "Hold… hold… tap the instant it fires."],
  ["sequence", "Echo Sequence", "Watch the pattern light up, then play it back."],
  ["pair-flash", "Flash Pairs", "A scene flashes once — remember what you saw."],
  ["nback", "One-Back", "Was this the same as the one before it?"],
  ["math", "Fast Math", "Quick sums against the clock."],
  ["compare", "Bigger Wins", "Two values enter. Tap the larger."],
  ["even-odd", "Even or Odd", "Call the parity before the clock does."],
  ["pattern", "Pattern Next", "Find the rule. Pick what comes next."],
  ["category", "Fits the Set", "Which one belongs with the set?"],
  ["true-false", "True or False", "Judge the statement. No maybes."],
  ["missing-letter", "Missing Letter", "One letter is gone. Put it back."],
  ["scramble", "Unscramble", "The letters are right. The order is wrong."],
  ["rhyme", "Rhyme Time", "Pick the word that rhymes."],
];

export const STUDIO_GAMES = GAME_ROWS.map(([id, title, blurb]) => ({ id, title, blurb }));

export function studioGameById(id) {
  return STUDIO_GAMES.find((game) => game.id === id) || null;
}

// Level numbers run inside each (game, skill) ladder, in catalog
// order — Stroop Clash in Focus is Levels 1–7, Odd One Out carries a
// Focus ladder and a Logic ladder, and so on.
const levelCounters = new Map();
export const STUDIO_DRILLS = ROWS.map(([slug, title, skill, type, desc]) => {
  const ladderKey = `${type}:${skill}`;
  const level = (levelCounters.get(ladderKey) || 0) + 1;
  levelCounters.set(ladderKey, level);
  return {
    slug,
    title,
    skill,
    type,
    desc,
    gameId: type,
    gameTitle: studioGameById(type)?.title || title,
    level,
    world: SKILL_WORLD[skill],
    statGame: SKILL_STAT[skill],
    rounds: type === "wait-tap" || type === "go-nogo" ? 6 : type === "sequence" ? 5 : 10,
  };
});

export function studioBySlug(slug) {
  return STUDIO_DRILLS.find((drill) => drill.slug === slug) || null;
}

export function studioBySkill() {
  return STUDIO_DRILLS.reduce((groups, drill) => {
    (groups[drill.skill] ||= []).push(drill);
    return groups;
  }, {});
}

// The Lab's top level: per skill, the distinct games that live there,
// each with its levels in order.
export function studioGamesBySkill() {
  const bySkill = {};
  for (const drill of STUDIO_DRILLS) {
    const skillGroups = (bySkill[drill.skill] ||= new Map());
    if (!skillGroups.has(drill.gameId)) {
      skillGroups.set(drill.gameId, { game: studioGameById(drill.gameId), variants: [] });
    }
    skillGroups.get(drill.gameId).variants.push(drill);
  }
  return Object.fromEntries(
    Object.entries(bySkill).map(([skill, groups]) => [skill, [...groups.values()]]),
  );
}

// The next level inside the same (game, skill) ladder, if one exists.
export function studioNextVariant(drill) {
  if (!drill) return null;
  return (
    STUDIO_DRILLS.find(
      (other) => other.gameId === drill.gameId && other.skill === drill.skill && other.level === drill.level + 1,
    ) || null
  );
}
