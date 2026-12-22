import { useRef, useState } from "react";
import { haptic, playTone, soundOn, hapticOn } from "@/lib/gameFeedback";
import { celebrateSpark } from "@/lib/celebrations";
import { buildMemoryDeck } from "@/lib/memorySets";

const EMOJIS = ["🌟", "💎", "🔥", "🌙", "⚡", "🌸", "🎯", "🦋"];

function legacyBuild(pairs) {
  const items = EMOJIS.slice(0, pairs);
  const cards = [...items, ...items].map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return { cards, fingerprint: null, set: null };
}

// With a seed, decks are pure functions of (seed, ledger): the
// builder advances attempts until the deck's fingerprint is one the
// player has never been served, so a completed board never comes
// back — and reopening an unfinished board reproduces it exactly.
export default function useMemory(pairs = 8, { seed = null, setIndex = 0, seen = [] } = {}) {
  const seenRef = useRef(new Set(seen));
  const attemptRef = useRef(0);
  const buildDeck = () => {
    if (seed === null) return legacyBuild(pairs);
    let deck = buildMemoryDeck(seed + attemptRef.current * 7919, setIndex + attemptRef.current, pairs);
    let guard = 0;
    while (deck.fingerprint && seenRef.current.has(deck.fingerprint) && guard < 8) {
      attemptRef.current += 1;
      deck = buildMemoryDeck(seed + attemptRef.current * 7919, setIndex + attemptRef.current, pairs);
      guard += 1;
    }
    return deck;
  };
  const [deck, setDeck] = useState(buildDeck);
  const [flipped, setFlipped] = useState([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const matchStreak = useRef(0);
  const won = matches === pairs;
  const cards = deck.cards;

  const flip = (id) => {
    if (flipped.length === 2) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.flipped || card.matched) return;
    playTone("select", soundOn());
    haptic(8, hapticOn());
    const next = [...flipped, id];
    setDeck((d) => ({ ...d, cards: d.cards.map((c) => (c.id === id ? { ...c, flipped: true } : c)) }));
    setFlipped(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next;
      const matched = cards.find((c) => c.id === a).emoji === cards.find((c) => c.id === b).emoji;
      setTimeout(() => {
        if (matched) {
          setDeck((d) => ({ ...d, cards: d.cards.map((c) => (c.id === a || c.id === b ? { ...c, matched: true } : c)) }));
          setMatches((m) => m + 1);
          matchStreak.current += 1;
          if (matchStreak.current >= 2) celebrateSpark(Math.min(4, matchStreak.current));
          playTone("clear", soundOn());
          haptic([15, 35, 25], hapticOn());
        } else {
          matchStreak.current = 0;
          setDeck((d) => ({ ...d, cards: d.cards.map((c) => (c.id === a || c.id === b ? { ...c, flipped: false } : c)) }));
          playTone("fail", soundOn());
          haptic([12, 30, 12], hapticOn());
        }
        setFlipped([]);
      }, matched ? 450 : 850);
    }
  };

  const restart = () => {
    attemptRef.current += 1;
    setDeck(buildDeck());
    setFlipped([]);
    setMoves(0);
    setMatches(0);
    matchStreak.current = 0;
  };

  return { cards, flip, moves, matches, won, restart, deckFingerprint: deck.fingerprint, deckSet: deck.set };
}
