import { pickNoRepeat } from "./celebrations.js";
import { storageGet, storageSet } from "./storage.js";

// ————————————————————————————————————————————————————————————————
// The Living Mascot system (owner, Dec 22 2026): the sprout is
// ALIVE. Her state comes purely from the device clock and date —
// no settings, no toggles, she just lives in the garden:
//
//   • Daypart states — morning (coffee in hand), afternoon
//     (weekday-aware), evening (lantern lit, winding down), night
//     (pajamas + nightcap, sleepy).
//   • A daily wardrobe rotation — seven looks, deterministic by
//     date, so a returning player meets a slightly different
//     host every day of the week.
//   • Greetings drawn from per-daypart pools with the celebration
//     engine's no-repeat rule, so she never says the same line
//     twice in a row.
// ————————————————————————————————————————————————————————————————

export const DAYPARTS = ["morning", "afternoon", "evening", "night"];

export function daypartFor(date = new Date()) {
  const h = date.getHours();
  if (h >= 5 && h < 12) return "morning";
  if (h >= 12 && h < 17) return "afternoon";
  if (h >= 17 && h < 21) return "evening";
  return "night";
}

// Seven looks, one per day of the week in rotation. The night
// state (pajamas + nightcap) always wins over the day's look —
// she's dressed for bed, not for visitors.
export const WARDROBE = [
  { id: "classic", label: "Garden classic" },
  { id: "specs", label: "Reading specs" },
  { id: "scarf", label: "Teal scarf" },
  { id: "flowers", label: "Flower crown" },
  { id: "hoop", label: "Gold hoop" },
  { id: "beret", label: "Acorn beret" },
  { id: "pearl", label: "Pearl pin" },
];

export function wardrobeFor(dateKeyStr) {
  let hash = 0;
  for (let i = 0; i < dateKeyStr.length; i += 1) {
    hash = (hash * 31 + dateKeyStr.charCodeAt(i)) >>> 0;
  }
  return WARDROBE[hash % WARDROBE.length];
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function greetingPoolFor(daypart, date = new Date()) {
  const weekday = WEEKDAYS[date.getDay()];
  switch (daypart) {
    case "morning":
      return [
        "Good morning — coffee's warm, mind's warming.",
        "Good morning. First light is thinking light.",
        "Morning. I saved you the sunny spot.",
        "Good morning — let's wake the garden up, one game at a time.",
        "Up with the sun. Your streak kept your seat warm.",
      ];
    case "afternoon":
      return [
        `Happy ${weekday} — midday minds are underrated.`,
        "Good afternoon. A short workout beats a long slump.",
        `Good afternoon — ${weekday} brains train beautifully right about now.`,
        "Afternoon. The garden's in full bloom, and so are you.",
        "Back again? Good. Consistency is the whole secret.",
      ];
    case "evening":
      return [
        "Good evening — golden hour for golden minds.",
        "Evening. One calm workout, then the night is yours.",
        "Good evening. The lantern's lit; let's think by its light.",
        "Evening already? Time flies when the garden grows.",
        "Wind-down mode: gentle games, deep breaths.",
      ];
    default:
      return [
        "Still up? She's in her pajamas too — one gentle round, then bed.",
        "Night-owl hours. Keep it soft and short.",
        "Shh — the garden's sleeping. One quiet workout won't wake it.",
        "Bedtime brain: light reps, sweet dreams.",
        "Late one. Nightcap on, pace gentle — that's the rule.",
      ];
  }
}

const GREETING_MEMORY_KEY = "lumina-mascot-greeting-v1";

function loadGreetingMemory() {
  try {
    return JSON.parse(storageGet(GREETING_MEMORY_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

// Her current line: drawn from today's daypart pool, never the
// same line she used last time in that daypart.
export function greetingFor(daypart, date = new Date(), rng = Math.random) {
  const pool = greetingPoolFor(daypart, date);
  const memory = loadGreetingMemory();
  const line = pickNoRepeat(pool, memory[daypart], rng);
  if (line && memory[daypart] !== line) {
    memory[daypart] = line;
    try {
      storageSet(GREETING_MEMORY_KEY, JSON.stringify(memory));
    } catch { /* private mode — she'll just repeat herself gracefully */ }
  }
  return line;
}

// Everything a host surface needs, from the clock alone.
export function livingMascotState(date = new Date()) {
  const daypart = daypartFor(date);
  const dateKeyStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return {
    daypart,
    look: wardrobeFor(dateKeyStr),
    greeting: greetingFor(daypart, date),
  };
}
