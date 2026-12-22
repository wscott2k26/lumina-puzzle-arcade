// Daily challenge copy pool — 6–8 title/subtitle variants per game.
// The first entry in each pool is the original v3.0.0 copy; the rest rotate in
// by date seed so the deck reads fresh every day, fully offline.
// Selection is deterministic: same date + same game = same copy, always.

export const COPY_POOL = {
  block: [
    { title: "Build the Glow", subtitle: "Clear clean lines and keep the board breathing." },
    { title: "Line by Line", subtitle: "Stack smart, clear bright, leave no stragglers." },
    { title: "Board Breathing Room", subtitle: "Open space is a strategy. Protect your corners." },
    { title: "The Clean Sweep", subtitle: "Chain your clears and watch the board light up." },
    { title: "Glow Architect", subtitle: "Place with intention — every block earns its spot." },
    { title: "Flow State", subtitle: "Slow hands, sharp eyes. Build one perfect line at a time." },
    { title: "Neon Masonry", subtitle: "Fit the awkward pieces first; the rest will follow." },
  ],
  "2048": [
    { title: "Merge Momentum", subtitle: "Think two moves ahead and grow one luminous tile." },
    { title: "Cornerstone", subtitle: "Anchor your biggest tile and build around it." },
    { title: "Double Down", subtitle: "Small merges feed big ones. Keep the chain fed." },
    { title: "The Big Tile", subtitle: "Patience first — one heroic tile is the goal." },
    { title: "Slide Rule", subtitle: "Every swipe is a plan. Make the board obey." },
    { title: "Merge Season", subtitle: "Grow your numbers without trapping your giants." },
    { title: "Power of Two", subtitle: "Twos become fours become legends. Stay the course." },
  ],
  memory: [
    { title: "Perfect Recall", subtitle: "Find every pair with a calm, efficient run." },
    { title: "Elephant Memory", subtitle: "Trust the first place your eyes landed." },
    { title: "Pairs in the Mist", subtitle: "Flip with purpose — guessing costs moves." },
    { title: "Mind Palace", subtitle: "Give every card a room in your palace." },
    { title: "Total Recall", subtitle: "Slow is smooth, smooth is few moves." },
    { title: "The Remembering", subtitle: "One pair at a time, exactly where you left it." },
    { title: "Sharp Snapshot", subtitle: "Take a mental photo before the first flip." },
  ],
  quiz: [
    { title: "Knowledge Spark", subtitle: "Stack correct answers and finish with a strong score." },
    { title: "Brain Buffet", subtitle: "A little of everything — bring your appetite." },
    { title: "The Curious Mind", subtitle: "Eight topics, zero mercy, all fun." },
    { title: "Trivia Thunder", subtitle: "Fast answers score loudest. Trust your gut." },
    { title: "Planet of Facts", subtitle: "Orbit the questions and land the answers." },
    { title: "Smart Streak", subtitle: "One right answer pulls the next one closer." },
    { title: "Know It All (Almost)", subtitle: "Nobody knows everything. Score like you do." },
  ],
  focus: [
    { title: "Stay Locked In", subtitle: "Ignore the word and tap the color you actually see." },
    { title: "Color Over Words", subtitle: "Your eyes know the answer before your brain argues." },
    { title: "Laser Mode", subtitle: "Read the ink, never the word. That's the whole game." },
    { title: "The Stroop Test", subtitle: "A classic brain teaser — beat your own focus." },
    { title: "Tunnel Vision", subtitle: "One color at a time. Nothing else exists." },
    { title: "Ink, Not Words", subtitle: "The word lies; the color tells the truth." },
    { title: "Focus Furnace", subtitle: "Distraction melts when attention gets hot." },
  ],
  speed: [
    { title: "Quick Signal", subtitle: "React cleanly when the light changes — no guessing." },
    { title: "Green Means Go", subtitle: "Wait for it… wait for it… GO." },
    { title: "Hair Trigger", subtitle: "Fast hands, patient eyes. In that order." },
    { title: "Lightning Round", subtitle: "Blink and the moment is gone. Be the blink." },
    { title: "Reflex Check", subtitle: "Your first honest reaction is your fastest one." },
    { title: "The Starting Gun", subtitle: "Jump early and it costs you. Jump true and you fly." },
    { title: "Zero Hesitation", subtitle: "See green, be gone. Simple as that." },
  ],
  math: [
    { title: "Number Rhythm", subtitle: "Solve a short run of mental math with steady accuracy." },
    { title: "Brain Arithmetic", subtitle: "No calculator, no problem. Just rhythm." },
    { title: "The Counting House", subtitle: "Add it, carry it, bank it. Next." },
    { title: "Mathlete Mode", subtitle: "Warm up the number circuits and let them hum." },
    { title: "Quick Sums", subtitle: "Accuracy first — speed follows confidence." },
    { title: "Number Sprint", subtitle: "Short distance, full speed, clean finishes." },
    { title: "Carry the One", subtitle: "An old-school drill with a new-school glow." },
  ],
  word: [
    { title: "Word Spark", subtitle: "Unscramble each clue and keep your language streak alive." },
    { title: "Letter Jam", subtitle: "The letters know the word. Shuffle until they confess." },
    { title: "Anagram Alley", subtitle: "Every scramble hides a word you've known for years." },
    { title: "Vocabulary Voltage", subtitle: "Charge up your word power, one clue at a time." },
    { title: "The Wordsmith", subtitle: "Bend letters until they behave." },
    { title: "Clue Hunter", subtitle: "Read the clue twice; the answer is hiding in it." },
    { title: "Alphabet Soup", subtitle: "Fish the right letters out of the bowl." },
  ],
  tiles: [
    { title: "Tile Calm", subtitle: "Clear large matching tiles with a relaxed, deliberate pace." },
    { title: "Glass Garden", subtitle: "Tend the tiles gently and clear a peaceful path." },
    { title: "Quiet Matches", subtitle: "No rush. The right pair is worth waiting for." },
    { title: "Stained Glass", subtitle: "Light through color — clear your way to the glow." },
    { title: "The Calm Board", subtitle: "Breathe in, match two, breathe out." },
    { title: "Garden Path", subtitle: "One thoughtful match opens the whole garden." },
    { title: "Soft Focus", subtitle: "Relax your eyes and the matches appear." },
  ],
  eyes: [
    { title: "Sharp Eyes", subtitle: "Two pictures, a handful of secrets. Find every difference." },
    { title: "Spot the Difference", subtitle: "Something moved, something vanished. Your eyes know." },
    { title: "The Quiet Change", subtitle: "Compare slowly — the smallest change hides the best." },
    { title: "Eagle Eye", subtitle: "Scan both scenes and ring every change you catch." },
    { title: "Picture Perfect?", subtitle: "Almost identical — almost. Hunt down what is not." },
    { title: "Hidden in Plain Sight", subtitle: "Every difference is visible. The trick is seeing it." },
    { title: "Double Take", subtitle: "Look once, look twice — the second look finds it." },
  ],
};

function hashString(value) {
  let hash = 2166136261;
  const text = String(value);
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// Deterministic per (date, game): the same day always shows the same copy,
// and the copy rotates across days.
export function pickCopy(game, date) {
  const pool = COPY_POOL[game];
  if (!pool || !pool.length) return { title: "", subtitle: "" };
  const index = hashString(`${date}|${game}|daily-copy`) % pool.length;
  return pool[index];
}
