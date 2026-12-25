import { useMemo, useRef, useState } from "react";
import { Target } from "lucide-react";
import EndActions from "@/components/game/EndActions";
import GameNav from "@/components/game/GameNav";
import DailyGoalBanner from "@/components/lumina/DailyGoalBanner";
import GameChrome from "@/components/lumina/GameChrome";
import { usePlayer } from "@/context/PlayerContext";
import { evaluateFocusChoice } from "@/lib/brainGames";
import { haptic, hapticOn, playTone, soundOn } from "@/lib/gameFeedback";
import { celebrateClear } from "@/lib/celebrations";
import { triggerMascotReaction } from "@/lib/mascotReactions";
import { todayKey } from "@/lib/playerProgress";
import { fingerprint, instanceSeed, mulberry32, staircaseStep } from "@/lib/adaptive";

// Six colors now (was four): the word×ink space grows from 16
// possible rounds to 36, and rounds are drawn from the player's
// seeded stream for the day — reopening reproduces the run, and the
// finished run's fingerprint joins the no-repeat ledger.
const COLORS = [
  { k: "red", c: "text-rose-300", hex: "#fb7185" },
  { k: "blue", c: "text-sky-300", hex: "#38bdf8" },
  { k: "green", c: "text-emerald-300", hex: "#34d399" },
  { k: "amber", c: "text-amber-300", hex: "#fbbf24" },
  { k: "violet", c: "text-violet-300", hex: "#a78bfa" },
  { k: "orange", c: "text-orange-300", hex: "#fb923c" },
];
const ROUNDS = 12;
const BLOCK = 4;

export default function ColorFocus() {
  const { player, completeChallenge, recordGameResult, markServed } = usePlayer();
  // Stream offset = number of focus runs already in the ledger, so
  // a finished run never redraws itself, while reopening an
  // unfinished run (ledger unchanged) reproduces it exactly.
  const offsetRef = useRef((player.freshness?.seen?.focus || []).length);
  const seedRng = () => mulberry32(instanceSeed(player.freshness?.seedKey, todayKey(), "focus") + offsetRef.current * 104729);
  const rngRef = useRef(null);
  if (!rngRef.current) rngRef.current = seedRng();
  const incongRef = useRef(0.65);
  const blockRef = useRef({ correct: 0, count: 0 });
  const runRef = useRef([]);
  const drawRound = () => {
    const rng = rngRef.current;
    let candidate = null;
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const word = COLORS[Math.floor(rng() * COLORS.length)];
      let ink = word;
      if (rng() < incongRef.current) {
        const others = COLORS.filter((c) => c.k !== word.k);
        ink = others[Math.floor(rng() * others.length)];
      }
      candidate = { word: word.k.toUpperCase(), ink, key: `${word.k}:${ink.k}` };
      if (!runRef.current.includes(candidate.key)) break;
    }
    runRef.current.push(candidate.key);
    return candidate;
  };
  const [round, setRound] = useState(1);
  const [correct, setCorrect] = useState(0);
  const [current, setCurrent] = useState(drawRound);
  const [done, setDone] = useState(false);
  const reported = useRef(false);
  const score = correct * 120 + Math.max(0, round - 1) * 15;
  const accuracy = useMemo(() => Math.round((correct / Math.max(1, round - (done ? 0 : 1))) * 100), [correct, round, done]);
  function choose(choice) {
    if (done) return;
    const ok = evaluateFocusChoice(current.word, current.ink.k, choice);
    if (ok) triggerMascotReaction("focus");
    playTone(ok ? "place" : "fail", soundOn());
    haptic(ok ? 8 : [12, 24, 12], hapticOn());
    // Block staircase: every 4 rounds the incongruence rate breathes
    // — a strong block makes the Stroop conflict sharper, a weak
    // block eases it off. Difficulty now moves down as well as up.
    blockRef.current = { correct: blockRef.current.correct + (ok ? 1 : 0), count: blockRef.current.count + 1 };
    if (blockRef.current.count >= BLOCK) {
      const step = staircaseStep(blockRef.current.correct, BLOCK);
      if (step > 0) incongRef.current = Math.min(0.9, incongRef.current + 0.15);
      if (step < 0) incongRef.current = Math.max(0.3, incongRef.current - 0.2);
      blockRef.current = { correct: 0, count: 0 };
    }
    const nextCorrect = correct + (ok ? 1 : 0);
    const nextRound = round + 1;
    if (round >= ROUNDS) {
      const finalScore = nextCorrect * 120;
      const finalAccuracy = Math.round((nextCorrect / ROUNDS) * 100);
      setCorrect(nextCorrect);
      setDone(true);
      (finalAccuracy >= 70 ? celebrateClear({ intensity: finalAccuracy >= 90 ? 3 : 2 }) : playTone("fail", soundOn()));
      if (!reported.current) {
        reported.current = true;
        completeChallenge("focus", { score: finalScore });
        recordGameResult("focus", { score: finalScore, accuracy: finalAccuracy, won: finalAccuracy >= 70, xp: 70 + nextCorrect * 5 });
        markServed({ game: "focus", fingerprints: [fingerprint("focus", runRef.current.join(","))] });
      }
      return;
    }
    setCorrect(nextCorrect);
    setRound(nextRound);
    setCurrent(drawRound());
  }
  function restart() {
    reported.current = false;
    offsetRef.current += 1;
    rngRef.current = seedRng();
    incongRef.current = 0.65;
    blockRef.current = { correct: 0, count: 0 };
    runRef.current = [];
    setRound(1);
    setCorrect(0);
    setDone(false);
    setCurrent(drawRound());
  }
  return <GameChrome className="world-focus"><div className="mx-auto w-full max-w-md"><GameNav title={`${score.toLocaleString()} pts`} subtitle="Color Focus" /><div className="mt-4"><DailyGoalBanner game="focus" /></div><section className="play-panel world-focus mt-4 rounded-[32px] p-6 text-center"><Target className="mx-auto h-6 w-6 text-rose-200" /><p className="mt-3 text-[10px] font-black uppercase tracking-[.22em] text-white/70">Tap the ink color · ignore the word</p>{!done ? <><div className="relative mt-8"><div className="pointer-events-none absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[.07] blur-xl" aria-hidden="true" /><div className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-white/[.04]" aria-hidden="true" /><div className={`relative py-3 text-5xl font-black tracking-tight drop-shadow-[0_3px_10px_rgba(0,0,0,.5)] ${current.ink.c}`}>{current.word}</div></div><p className="mt-3 text-xs font-bold text-white/55">Round {round}/{ROUNDS}</p><div className="mt-8 grid grid-cols-2 gap-3">{COLORS.map(x => <button key={x.k} onClick={() => choose(x.k)} style={{ background: `linear-gradient(180deg, ${x.hex}40, ${x.hex}17 52%, rgba(0,0,0,.28))`, borderColor: `${x.hex}73`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.3), inset 0 -8px 14px rgba(0,0,0,.25), 0 8px 18px ${x.hex}30` }} className={`choice-pad min-h-16 rounded-2xl text-sm uppercase tracking-wide ${x.c}`}>{x.k}</button>)}</div></> : <><h2 className="mt-5 text-3xl font-black text-white">Focus run complete</h2><p className="mt-2 text-white/70">{correct}/{ROUNDS} correct · {accuracy}% accuracy</p><EndActions game="focus" onRestart={restart} primaryClassName="mt-6 min-h-12 w-full rounded-2xl bg-white font-black text-[#9f1239]" secondaryClassName="mt-3 min-h-12 w-full rounded-2xl border border-white/15 font-black text-white" /></>}</section></div></GameChrome>;
}
