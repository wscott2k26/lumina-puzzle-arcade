import { storageGet, storageSet } from "./storage.js";

// The Nature sounds library. The player — not the scene — picks what
// plays: one of the four scene soundscapes, or a specific bird by
// name. Every entry is a genuine field recording of the real thing
// (a real bird, real rain, real surf), never synthesized; provenance
// for every file is in public/sounds/CREDITS.md.
//
// "scene" remains available as the Match-the-scene choice, which is
// the original behavior: the soundscape follows the living
// background on screen.

export const AMBIENCE_CHOICE_SCENE = "scene";
export const AMBIENCE_CHOICE_STORAGE_KEY = "lumina-ambience-choice";
export const AMBIENCE_CHOICE_CHANGE_EVENT = "lumina-ambience-choice-change";

export const NATURE_SOUNDS = [
  {
    id: "rain",
    name: "Rain",
    file: "/sounds/ambience-rain.mp3",
    credit: "Heavy rain, San Francisco backyard — SpliceSound (CC0)",
  },
  {
    id: "ocean",
    name: "Ocean",
    file: "/sounds/ambience-ocean.mp3",
    credit: "Waves on a Danish fjord shore — Luftrum (CC BY)",
  },
  {
    id: "crickets",
    name: "Crickets",
    file: "/sounds/ambience-garden.mp3",
    credit: "Crickets in a night forest — Borgory (CC0)",
  },
  {
    id: "dawn",
    name: "Dawn Chorus",
    file: "/sounds/ambience-dawn.mp3",
    credit: "Dawn chorus at a Swiss forest edge — Martin Thurnherr (CC BY-SA)",
  },
  {
    id: "bird-robin",
    name: "American Robin",
    species: "Turdus migratorius",
    file: "/sounds/bird-robin.mp3",
    credit: "American Robin — Jonathon Jongsma (CC BY-SA 3.0)",
  },
  {
    id: "bird-cardinal",
    name: "Northern Cardinal",
    species: "Cardinalis cardinalis",
    file: "/sounds/bird-cardinal.mp3",
    credit: "Northern Cardinal — G. McGrane (Public domain)",
  },
  {
    id: "bird-wren",
    name: "Carolina Wren",
    species: "Thryothorus ludovicianus",
    file: "/sounds/bird-wren.mp3",
    credit: "Carolina Wren — G. McGrane (Public domain)",
  },
  {
    id: "bird-blackbird",
    name: "Eurasian Blackbird",
    species: "Turdus merula",
    file: "/sounds/bird-blackbird.mp3",
    credit: "Eurasian Blackbird — Dan Stowell (CC BY-SA 3.0)",
  },
  {
    id: "bird-nightingale",
    name: "Common Nightingale",
    species: "Luscinia megarhynchos",
    file: "/sounds/bird-nightingale.mp3",
    credit: "Common Nightingale — Adrienne Eaton (CC BY-SA 3.0)",
  },
];

export function isNatureSoundId(value) {
  return NATURE_SOUNDS.some((sound) => sound.id === value);
}

export function natureSoundById(id) {
  return NATURE_SOUNDS.find((sound) => sound.id === id) || null;
}

export function getAmbienceChoice() {
  const stored = storageGet(AMBIENCE_CHOICE_STORAGE_KEY);
  return stored === AMBIENCE_CHOICE_SCENE || isNatureSoundId(stored)
    ? stored
    : AMBIENCE_CHOICE_SCENE;
}

export function setAmbienceChoice(value) {
  const next =
    value === AMBIENCE_CHOICE_SCENE || isNatureSoundId(value)
      ? value
      : AMBIENCE_CHOICE_SCENE;
  storageSet(AMBIENCE_CHOICE_STORAGE_KEY, next);
  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
    try {
      window.dispatchEvent(new window.CustomEvent(AMBIENCE_CHOICE_CHANGE_EVENT));
    } catch {
      /* best effort — listeners re-read storage on mount anyway */
    }
  }
  return next;
}
