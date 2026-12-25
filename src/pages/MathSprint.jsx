import { useRef, useState } from "react";
import { Calculator } from "lucide-react";
import EndActions from "@/components/game/EndActions";
import GameNav from "@/components/game/GameNav";
import DailyGoalBanner from "@/components/lumina/DailyGoalBanner";
import GameChrome from "@/components/lumina/GameChrome";
import { usePlayer } from "@/context/PlayerContext";
import { mathScore } from "@/lib/brainGames";
import { haptic, hapticOn, playTone, soundOn } from "@/lib/gameFeedback";
import { celebrateClear } from "@/lib/celebrations";
import { triggerMascotReaction } from "@/lib/mascotReactions";
import { todayKey } from "@/lib/playerProgress";
import { fingerprint, instanceSeed, mulberry32, staircaseStep } from "@/lib/adaptive";

const TOTAL = 10;
const BLOCK = 3;

export default function MathSprint() {
  const { player, completeChallenge, recordGameResult, markServed } = usePlayer();
  const freshnessRef = useRef(player.freshness);
  freshnessRef.current = player.freshness;
  const rngRef = useRef(null);
  if (!rngRef.current) rngRef.current = mulberry32(instanceSeed(player.freshness?.seedKey, todayKey(), "math"));
  const capBonusRef = useRef(0);
  const blockRef = useRef({ correct: 0, count: 0 });
  const runFpsRef = useRef([]);
  // Problems are pure draws from the day's seeded stream, skipping
  // anything the player's ledger has already served — reopening
  // mid-run reproduces the run; a finished run is never redrawn.
  const drawProblem = (i) => {
    const rng = rngRef.current;
    const ledger = new Set(freshnessRef.current?.seen?.math || []);
    const cap = Math.max(8, 10 + Math.min(30, i * 3) + capBonusRef.current);
    let item = null;
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const a0 = 2 + Math.floor(rng() * cap);
      const b0 = 2 + Math.floor(rng() * cap);
      const op = i > 4 && rng() > 0.55 ? "×" : rng() > 0.5 ? "+" : "−";
      const a = op === "−" ? Math.max(a0, b0) : a0;
      const b = op === "−" ? Math.min(a0, b0) : b0;
      const answer = op === "+" ? a + b : op === "−" ? a - b : a * b;
      item = { a, b, op, answer };
      const fp = fingerprint("math", `${a}${op}${b}`);
      if (!ledger.has(fp) && !runFpsRef.current.includes(fp)) {
        runFpsRef.current.push(fp);
        break;
      }
    }
    return item;
  };
  const choicesFor = (answer) => {
    const rng = rngRef.current;
    const set = new Set([answer]);
    while (set.size < 4) set.add(Math.max(0, answer + (Math.floor(rng() * 9) - 4 || 1)));
    return [...set].sort(() => rng() - 0.5);
  };
  const [index, setIndex] = useState(0), [correct, setCorrect] = useState(0), [item, setItem] = useState(() => drawProblem(0)), [done, setDone] = useState(false);
  const [opts, setOpts] = useState(() => choicesFor(item.answer));
  const start = useRef(Date.now());
  const reported = useRef(false);
  function pick(v) {
    if (done) return;
    const ok = v === item.answer;
    if (ok) triggerMascotReaction("math");
    playTone(ok ? "place" : "fail", soundOn());
    haptic(ok ? 8 : [12, 24, 12], hapticOn());
    // Block staircase: after each block of 3, the operand cap steps
    // up on a perfect block and down on a weak one.
    blockRef.current = { correct: blockRef.current.correct + (ok ? 1 : 0), count: blockRef.current.count + 1 };
    if (blockRef.current.count >= BLOCK && index < TOTAL - 1) {
      const step = staircaseStep(blockRef.current.correct, BLOCK);
      capBonusRef.current = Math.max(-4, Math.min(18, capBonusRef.current + step * 6));
      blockRef.current = { correct: 0, count: 0 };
    }
    const c = correct + (ok ? 1 : 0);
    if (index === TOTAL - 1) {
      const elapsed = (Date.now() - start.current) / 1000, s = mathScore(c, TOTAL, elapsed), acc = Math.round(c / TOTAL * 100);
      setCorrect(c);
      setDone(true);
      (acc >= 70 ? celebrateClear({ intensity: acc >= 90 ? 3 : 2 }) : playTone("fail", soundOn()));
      if (!reported.current) {
        reported.current = true;
        completeChallenge("math", { score: s });
        recordGameResult("math", { score: s, accuracy: acc, won: acc >= 70, xp: 75 + c * 4 });
        markServed({ game: "math", fingerprints: runFpsRef.current });
      }
    } else {
      const n = index + 1;
      setCorrect(c);
      setIndex(n);
      const nextItem = drawProblem(n);
      setItem(nextItem);
      setOpts(choicesFor(nextItem.answer));
    }
  }
  const score = mathScore(correct, TOTAL, (Date.now() - start.current) / 1000);
  function reset() {
    reported.current = false;
    start.current = Date.now();
    capBonusRef.current = 0;
    blockRef.current = { correct: 0, count: 0 };
    runFpsRef.current = [];
    setIndex(0);
    setCorrect(0);
    const first = drawProblem(0);
    setItem(first);
    setOpts(choicesFor(first.answer));
    setDone(false);
  }
  return <GameChrome className="world-math"><div className="mx-auto w-full max-w-md"><GameNav title={`${score} pts`} subtitle="Math Sprint" /><div className="mt-4"><DailyGoalBanner game="math" /></div><section className="play-panel world-math mt-4 rounded-[34px] p-6 text-center"><Calculator className="mx-auto h-7 w-7 text-cyan-100" />{!done ? <><p className="mt-4 text-xs font-bold uppercase tracking-wider text-white/60">Problem {index + 1}/{TOTAL}</p><h2 className="mt-8 text-5xl font-black text-white">{item.a} {item.op} {item.b}</h2><div className="mt-8 grid grid-cols-2 gap-3">{opts.map(v => <button key={v} onClick={() => pick(v)} className="choice-pad min-h-16 rounded-2xl text-xl">{v}</button>)}</div></> : <><h2 className="mt-5 text-3xl font-black text-white">Sprint complete</h2><p className="mt-2 text-white/70">{correct}/{TOTAL} correct</p><EndActions game="math" onRestart={reset} primaryClassName="mt-6 min-h-12 w-full rounded-2xl bg-white font-black text-[#0369a1]" secondaryClassName="mt-3 min-h-12 w-full rounded-2xl border border-white/15 font-black text-white" /></>}</section></div></GameChrome>;
}
