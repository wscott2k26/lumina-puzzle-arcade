import { storageGet, storageSet } from "./storage.js";

// The relaxing-music library: slow, real performances by real
// musicians — a Steinway in a pianist's hands, a violin and piano in
// a concert hall, a cello at the White House. Nothing synthesized,
// nothing sampled; if a recording's provenance as a real performance
// could not be verified, it did not ship. Performer, source, and
// license for every track are in public/sounds/CREDITS.md.
//
// Music is its own layer: OFF by default (lumina-music), independent
// of Nature sounds — rain plus piano is the point, and the player
// can run either, both, or neither.

export const MUSIC_MIX = "mix";
export const MUSIC_STORAGE_KEY = "lumina-music";
export const MUSIC_TRACK_STORAGE_KEY = "lumina-music-track";
export const MUSIC_CHANGE_EVENT = "lumina-music-change";

export const MUSIC_TRACKS = [
  {
    id: "satie-gymnopedie",
    title: "Gymnopédie No. 1",
    composer: "Erik Satie",
    performer: "Daria Baiocchi, piano",
    file: "/sounds/music-satie-gymnopedie.mp3",
    credit: "Daria Baiocchi (CC BY-SA 4.0)",
  },
  {
    id: "chopin-nocturne",
    title: "Nocturne No. 20 in C-sharp minor",
    composer: "Frédéric Chopin",
    performer: "Frank Lévy, piano",
    file: "/sounds/music-chopin-nocturne.mp3",
    credit: "Frank Lévy, via Musopen (Public domain)",
  },
  {
    id: "debussy-clair-de-lune",
    title: "Clair de Lune",
    composer: "Claude Debussy",
    performer: "Laurens Goedhart, piano",
    file: "/sounds/music-debussy-clair-de-lune.mp3",
    credit: "Laurens Goedhart (CC BY 3.0)",
  },
  {
    id: "beethoven-moonlight",
    title: "Moonlight Sonata · Adagio sostenuto",
    composer: "Ludwig van Beethoven",
    performer: "Paul Pitman, piano",
    file: "/sounds/music-beethoven-moonlight.mp3",
    credit: "Paul Pitman, via Musopen (Public domain)",
  },
  {
    id: "massenet-meditation",
    title: "Méditation (from Thaïs)",
    composer: "Jules Massenet",
    performer: "Bomsori Kim, violin · Pallavi Mahidhara, piano",
    file: "/sounds/music-massenet-meditation.mp3",
    credit: "Bomsori Kim & Pallavi Mahidhara (CC BY 3.0)",
  },
  {
    id: "saintsaens-swan",
    title: "The Swan",
    composer: "Camille Saint-Saëns",
    performer: "Alisa Weilerstein, cello · Jason Yoder",
    file: "/sounds/music-saintsaens-swan.mp3",
    credit: "Alisa Weilerstein & Jason Yoder (Public domain)",
  },
];

export function isMusicTrackId(value) {
  return MUSIC_TRACKS.some((track) => track.id === value);
}

export function musicTrackById(id) {
  return MUSIC_TRACKS.find((track) => track.id === id) || MUSIC_TRACKS[0];
}

// The track after `currentId` in the Gentle Mix rotation, wrapping
// around the end of the catalog. Unknown ids restart the mix.
export function nextTrackId(currentId) {
  const index = MUSIC_TRACKS.findIndex((track) => track.id === currentId);
  if (index === -1) return MUSIC_TRACKS[0].id;
  return MUSIC_TRACKS[(index + 1) % MUSIC_TRACKS.length].id;
}

function emit() {
  if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") return;
  try {
    window.dispatchEvent(new window.CustomEvent(MUSIC_CHANGE_EVENT));
  } catch {
    /* best effort — listeners re-read storage on mount anyway */
  }
}

// Relaxing music is OFF by default — quiet is the respectful default,
// and mobile webviews refuse audio before a user gesture anyway.
export function musicOn() {
  return storageGet(MUSIC_STORAGE_KEY) === "on";
}

export function setMusicPreference(on) {
  storageSet(MUSIC_STORAGE_KEY, on ? "on" : "off");
  emit();
  return Boolean(on);
}

export function getMusicTrackPreference() {
  const stored = storageGet(MUSIC_TRACK_STORAGE_KEY);
  return stored === MUSIC_MIX || isMusicTrackId(stored) ? stored : MUSIC_MIX;
}

export function setMusicTrackPreference(value) {
  const next = value === MUSIC_MIX || isMusicTrackId(value) ? value : MUSIC_MIX;
  storageSet(MUSIC_TRACK_STORAGE_KEY, next);
  emit();
  return next;
}
