import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { BookOpen } from "lucide-react";
import EndActions from "@/components/game/EndActions";
import GameNav from "@/components/game/GameNav";
import DailyGoalBanner from "@/components/lumina/DailyGoalBanner";
import GameChrome from "@/components/lumina/GameChrome";
import { usePlayer } from "@/context/PlayerContext";
import { normalizeWordAnswer } from "@/lib/brainGames";
import { haptic, hapticOn, playTone, soundOn } from "@/lib/gameFeedback";
import { celebrateClear } from "@/lib/celebrations";
import { triggerMascotReaction } from "@/lib/mascotReactions";
import { WORD_SPARK_WORDS, wordSparkId } from "@/lib/wordSparkWords";
import { todayKey } from "@/lib/playerProgress";
import { mulberry32, instanceSeed, selectFromBank } from "@/lib/adaptive";

function scramble(rng, w) {
  let s = w;
  let guard = 0;
  while (s === w && guard < 24) {
    s = [...w].sort(() => rng() - 0.5).join("");
    guard += 1;
  }
  return s.toUpperCase();
}

export default function WordSpark() {
  const { player, completeChallenge, recordGameResult, markServed } = usePlayer();
  // One run of 8 drawn from the 240-word bank: unseen words first
  // (the ledger excludes everything already served until the bank
  // honestly cycles), seeded by (player, date) so reopening today
  // shows the same run and tomorrow brings a fresh one.
  const [session, setSession] = useState(0);
  const run = useMemo(() => {
    const seed = instanceSeed(player.freshness?.seedKey, todayKey(), `word:${session}`);
    const rng = mulberry32(seed);
    const indexed = WORD_SPARK_WORDS.map(([word, clue], index) => ({ word, clue, id: wordSparkId(index) }));
    const { picked, servedIds } = selectFromBank({
      items: indexed,
      idOf: (item) => item.id,
      seenIds: player.freshness?.bankSeen?.word || [],
      count: 8,
      rng,
    });
    return { picked, servedIds, rng };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);
  const order = run.picked;
  const [i, setI] = useState(0), [correct, setCorrect] = useState(0), [value, setValue] = useState(""), [done, setDone] = useState(false);
  const reported = useRef(false);
  const { word, clue } = order[i];
  const [mixed, setMixed] = useState(() => scramble(run.rng, word));
  // Play again deals a fresh run: new session seed, clean slate —
  // reset before paint so no frame of the old run leaks through.
  const firstRunRef = useRef(true);
  useLayoutEffect(() => {
    if (firstRunRef.current) { firstRunRef.current = false; return; }
    setI(0);
    setCorrect(0);
    setValue("");
    setDone(false);
    reported.current = false;
    setMixed(scramble(run.rng, run.picked[0].word));
  }, [run]);
  const restart = () => setSession((s) => s + 1);
  const score = correct * 140;
  function submit(e) {
    e.preventDefault();
    const ok = normalizeWordAnswer(value) === word;
    if (ok) triggerMascotReaction("word");
    playTone(ok ? "place" : "fail", soundOn());
    haptic(ok ? 8 : [12, 24, 12], hapticOn());
    const c = correct + (ok ? 1 : 0);
    if (i === order.length - 1) {
      const s = c * 140, acc = Math.round(c / order.length * 100);
      setCorrect(c);
      setDone(true);
      (acc >= 65 ? celebrateClear({ intensity: acc >= 90 ? 3 : 2 }) : playTone("fail", soundOn()));
      if (!reported.current) {
        reported.current = true;
        completeChallenge("word", { score: s });
        recordGameResult("word", { score: s, accuracy: acc, won: acc >= 65, xp: 70 + c * 5 });
        markServed({ bank: "word", bankIds: run.servedIds, bankSize: WORD_SPARK_WORDS.length });
      }
    } else {
      const next = i + 1;
      setCorrect(c);
      setI(next);
      setValue("");
      setMixed(scramble(run.rng, order[next].word));
    }
  }
  return <GameChrome className="world-word"><div className="mx-auto w-full max-w-md"><GameNav title={`${score} pts`} subtitle="Word Spark" /><div className="mt-4"><DailyGoalBanner game="word" /></div><section className="play-panel world-word mt-4 rounded-[34px] p-6 text-center"><BookOpen className="mx-auto h-7 w-7 text-orange-100" />{!done ? <><p className="mt-4 text-xs font-bold uppercase tracking-wider text-white/60">Word {i + 1}/{order.length}</p><h2 className="mt-7 flex flex-wrap items-center justify-center gap-1.5" aria-label={`Scrambled word: ${mixed}`}>{mixed.split("").map((ch, li) => <span key={li} aria-hidden="true" className="grid h-11 w-9 place-items-center rounded-xl border border-orange-100/40 bg-gradient-to-b from-[#fff7ed] via-[#fed7aa] to-[#fb923c] text-xl font-black text-[#7c2d12] shadow-[inset_0_2px_3px_rgba(255,255,255,.85),inset_0_-4px_7px_rgba(154,52,18,.35),0_6px_14px_rgba(0,0,0,.35)]" style={{ transform: `rotate(${((li * 7) % 5) - 2}deg) translateY(${((li * 3) % 3) - 1}px)` }}>{ch}</span>)}</h2><p className="mt-3 text-sm leading-6 text-white/75">{clue}</p><form onSubmit={submit} className="mt-7"><input value={value} onChange={e => setValue(e.target.value)} autoCapitalize="none" className="min-h-14 w-full rounded-2xl border border-white/15 bg-black/20 px-4 text-center text-lg font-black text-white outline-none focus:border-orange-200/50" placeholder="Type the word" /><button className="mt-3 min-h-12 w-full rounded-2xl bg-white font-black text-[#9a3412]">Lock answer</button></form></> : <><h2 className="mt-5 text-3xl font-black text-white">Words lit up</h2><p className="mt-2 text-white/70">{correct}/{order.length} solved</p><EndActions game="word" onRestart={restart} primaryClassName="mt-6 min-h-12 w-full rounded-2xl bg-white font-black text-[#9a3412]" secondaryClassName="mt-3 min-h-12 w-full rounded-2xl border border-white/15 font-black text-white" /></>}</section></div></GameChrome>;
}
