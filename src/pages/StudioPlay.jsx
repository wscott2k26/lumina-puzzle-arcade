import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import GameNav from "@/components/game/GameNav";
import GameChrome from "@/components/lumina/GameChrome";
import { usePlayer } from "@/context/PlayerContext";
import { haptic, hapticOn, playTone, soundOn } from "@/lib/gameFeedback";import { celebrateClear } from "@/lib/celebrations";
import { studioBySlug, studioNextVariant } from "@/lib/studioCatalog";
import { studioGameTheme } from "@/lib/gameThemes";
import { makeRound, STUDIO_BANKS } from "@/lib/studioEngine";

const STUDIO_BANK_SIZES = {
  "studio:words": STUDIO_BANKS.WORDS.length,
  "studio:rhymes": STUDIO_BANKS.RHYMES.length,
  "studio:homophones": STUDIO_BANKS.HOMOPHONES.length,
  "studio:opposites": STUDIO_BANKS.OPPOSITES.length,
  "studio:synonyms": STUDIO_BANKS.SYNONYMS.length,
  "studio:categories": STUDIO_BANKS.CATEGORIES.length,
  "studio:compounds": STUDIO_BANKS.COMPOUNDS.length,
};

function nextRound(drill, history, level, bank = null) {
  return makeRound(drill.type, {
    history,
    level,
    slug: drill.slug,
    bankSeen: bank?.seen || null,
    onBankServe: bank?.serve || null,
  });
}

export default function StudioPlay() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { player, recordGameResult, markServed, labAccess } = usePlayer();
  // No-repeat ledger for the word banks: seeded from the player's
  // persisted served-history, extended as rounds are served, and
  // flushed back when the session finishes.
  const bankRef = useRef(null);
  if (!bankRef.current) {
    const seen = {};
    for (const [bankId, keys] of Object.entries(player.freshness?.bankSeen || {})) {
      if (bankId.startsWith("studio:")) seen[bankId] = new Set(keys);
    }
    const served = {};
    bankRef.current = {
      seen,
      served,
      serve: (bankId, key) => {
        if (!seen[bankId]) seen[bankId] = new Set();
        seen[bankId].add(key);
        if (!served[bankId]) served[bankId] = [];
        if (!served[bankId].includes(key)) served[bankId].push(key);
      },
    };
  }
  const drill = studioBySlug(slug);
  // Free-tier lab gate: Premium is unlimited; drills already finished today
  // always reopen; anything past the daily allowance routes to Premium.
  const blocked = Boolean(drill && !labAccess(drill.slug).allowed);
  const total = drill?.rounds || 10;
  const isSpeed = drill?.type === "wait-tap" || drill?.type === "go-nogo";
  const isWatch = drill?.type === "pair-flash" || drill?.type === "sequence";
  const [round, setRound] = useState(1);
  const [correct, setCorrect] = useState(0);
  const [history, setHistory] = useState([]);
  const [current, setCurrent] = useState(() => (drill ? nextRound(drill, [], 1, bankRef.current) : null));
  const [phase, setPhase] = useState(isSpeed ? "idle" : isWatch ? "watch" : "play");
  const [seqIndex, setSeqIndex] = useState(0);
  const [lit, setLit] = useState(-1);
  const [done, setDone] = useState(false);
  const startRef = useRef(0);
  const timer = useRef();
  const reported = useRef(false);
  const samples = useRef([]);
  const roundRef = useRef(1);
  const correctRef = useRef(0);
  const doneRef = useRef(false);

  useEffect(() => {
    roundRef.current = round;
    correctRef.current = correct;
    doneRef.current = done;
  }, [round, correct, done]);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (drill && !blocked) playTone("start", soundOn());
  }, [drill, blocked]);

  useEffect(() => {
    if (!drill || done || blocked) return undefined;
    if (drill.type === "pair-flash" && phase === "watch") {
      timer.current = setTimeout(() => setPhase("play"), 1100);
      return () => clearTimeout(timer.current);
    }
    if (drill.type === "sequence" && phase === "watch" && current?.sequence) {
      let step = 0;
      const play = () => {
        if (step >= current.sequence.length) {
          setLit(-1);
          setPhase("play");
          setSeqIndex(0);
          return;
        }
        setLit(current.sequence[step]);
        playTone("tick", soundOn());
        timer.current = setTimeout(() => {
          setLit(-1);
          step += 1;
          timer.current = setTimeout(play, 180);
        }, 420);
      };
      timer.current = setTimeout(play, 280);
      return () => clearTimeout(timer.current);
    }
    return undefined;
  }, [drill, phase, current, done, blocked]);

  if (!drill) {
    return (
      <GameChrome>
        <div className="mx-auto w-full max-w-md">
          <GameNav title="Missing drill" subtitle="Skill lab" />
          <button onClick={() => navigate("/lab")} className="mt-6 min-h-12 w-full rounded-2xl bg-white font-black text-[#024fc0]">Back to lab</button>
        </div>
      </GameChrome>
    );
  }

  const score = correct * 120;

  function finish(nextCorrect) {
    if (doneRef.current) return;
    doneRef.current = true;
    const acc = Math.round((nextCorrect / total) * 100);
    setCorrect(nextCorrect);
    setDone(true);
    setPhase("done");
    (acc >= 70 ? celebrateClear({ intensity: acc >= 90 ? 3 : 2 }) : playTone("fail", soundOn()));
    haptic(acc >= 70 ? [12, 40, 18] : [40], hapticOn());
    if (!reported.current) {
      reported.current = true;
      for (const [bankId, keys] of Object.entries(bankRef.current.served)) {
        if (keys.length) markServed({ bank: bankId, bankIds: keys, bankSize: STUDIO_BANK_SIZES[bankId] || 0 });
      }
      recordGameResult(drill.statGame, {
        score: nextCorrect * 120,
        accuracy: acc,
        bestMs: samples.current.length ? Math.round(samples.current.reduce((a, b) => a + b, 0) / samples.current.length) : undefined,
        won: acc >= 70,
        xp: 55 + nextCorrect * 4,
        lab: true,
        slug: drill.slug,
      });
    }
  }

  function advance(ok) {
    if (doneRef.current) return true;
    const nextCorrect = correctRef.current + (ok ? 1 : 0);
    playTone(ok ? "place" : "fail", soundOn());
    haptic(ok ? 10 : [12, 24, 12], hapticOn());
    if (roundRef.current >= total) {
      finish(nextCorrect);
      return true;
    }
    const nextHistory = current?.nextHistory ? [...history, current.nextHistory] : history;
    setHistory(nextHistory);
    correctRef.current = nextCorrect;
    roundRef.current += 1;
    setCorrect(nextCorrect);
    setRound(roundRef.current);
    const upcoming = nextRound(drill, nextHistory, roundRef.current, bankRef.current);
    setCurrent(upcoming);
    if (isWatch) setPhase("watch");
    else if (!isSpeed) setPhase("play");
    setSeqIndex(0);
    return false;
  }

  function scoreSpeed(ok) {
    const finished = advance(ok);
    if (!finished) armSpeed();
  }

  function choose(value) {
    if (doneRef.current || phase === "watch") return;
    if (current?.warmup) {
      const nextHistory = current.nextHistory ? [...history, current.nextHistory] : history;
      setHistory(nextHistory);
      setCurrent(nextRound(drill, nextHistory, roundRef.current, bankRef.current));
      setPhase(isWatch ? "watch" : "play");
      return;
    }
    if (drill.type === "sequence") {
      const expected = current.sequence[seqIndex];
      if (value !== expected) {
        advance(false);
        return;
      }
      playTone("select", soundOn());
      if (seqIndex + 1 >= current.sequence.length) advance(true);
      else setSeqIndex(seqIndex + 1);
      return;
    }
    advance(value === current.answer);
  }

  function armSpeed() {
    clearTimeout(timer.current);
    if (drill.type === "go-nogo") {
      const nextCue = Math.random() < 0.7 ? "go" : "stop";
      setPhase("wait");
      timer.current = setTimeout(() => {
        startRef.current = performance.now();
        setPhase(nextCue);
        if (nextCue === "go") playTone("tick", soundOn());
        else {
          timer.current = setTimeout(() => scoreSpeed(true), 850);
        }
      }, 700 + Math.random() * 1400);
      return;
    }
    setPhase("wait");
    timer.current = setTimeout(() => {
      startRef.current = performance.now();
      setPhase("go");
      playTone("tick", soundOn());
    }, 800 + Math.random() * 1600);
  }

  function speedTap() {
    if (doneRef.current) return;
    if (phase === "idle") {
      playTone("start", soundOn());
      armSpeed();
      return;
    }
    if (phase === "wait" || phase === "stop") {
      scoreSpeed(false);
      return;
    }
    if (phase === "go") {
      samples.current.push(Math.max(80, Math.round(performance.now() - startRef.current)));
      scoreSpeed(true);
    }
  }

  function restart() {
    clearTimeout(timer.current);
    reported.current = false;
    samples.current = [];
    roundRef.current = 1;
    correctRef.current = 0;
    doneRef.current = false;
    setRound(1);
    setCorrect(0);
    setHistory([]);
    setCurrent(nextRound(drill, [], 1, bankRef.current));
    setDone(false);
    setSeqIndex(0);
    setLit(-1);
    setPhase(isSpeed ? "idle" : isWatch ? "watch" : "play");
  }

  const speedLabel = phase === "idle" ? "Start" : phase === "wait" ? "Wait…" : phase === "go" ? "TAP" : phase === "stop" ? "HOLD" : "Done";
  const gameTheme = studioGameTheme(drill.type);
  const nextVariant = studioNextVariant(drill);

  return (
    <GameChrome className={drill.world}>
      <div className="mx-auto w-full max-w-md">
        <GameNav title={`${score.toLocaleString()} pts`} subtitle={drill.title} />
        <section
          className={`skill-world ${drill.world} mt-4 overflow-hidden rounded-[32px] p-6 text-center`}
          style={{ "--world-from": gameTheme.from, "--world-to": gameTheme.to, "--world-glow": gameTheme.glow }}
        >
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-[.22em] text-white/70">{drill.gameTitle} · Level {drill.level} · round {Math.min(round, total)}/{total}</p>
            {!done && isSpeed && (
              <button onClick={speedTap} className={`mt-6 grid min-h-[360px] w-full place-items-center rounded-[28px] border text-white shadow-[inset_0_2px_6px_rgba(255,255,255,.14),inset_0_-18px_30px_rgba(0,0,0,.3),0_16px_32px_rgba(3,8,24,.35)] transition ${phase === "go" ? "border-emerald-200/60 bg-[radial-gradient(80%_60%_at_50%_38%,rgba(110,231,183,.4),rgba(5,46,32,.25)_70%)]" : phase === "stop" ? "border-rose-300/50 bg-[radial-gradient(80%_60%_at_50%_38%,rgba(253,164,175,.32),rgba(60,8,20,.25)_70%)]" : "border-white/15 bg-[radial-gradient(80%_60%_at_50%_38%,rgba(255,255,255,.1),rgba(0,0,0,.28)_72%)]"}`}>
                <div>
                  <p className="text-6xl font-black drop-shadow-[0_4px_14px_rgba(0,0,0,.5)]">{speedLabel}</p>
                  <p className="mt-3 text-sm text-white/70">{current?.hint}</p>
                </div>
              </button>
            )}
            {!done && drill.type === "sequence" && (
              <>
                <p className="mt-6 text-lg font-black text-white">{phase === "watch" ? "Watch" : "Replay"}</p>
                <div className="mt-6 grid grid-cols-2 gap-3">
                  {current.options.map((option) => (
                    <button key={option.value} onClick={() => choose(option.value)} className={`min-h-24 rounded-[22px] border text-2xl font-black text-white transition ${lit === option.value ? "border-white bg-white/30 shadow-[0_0_22px_rgba(255,255,255,.45),inset_0_2px_4px_rgba(255,255,255,.5)]" : "border-white/20 bg-gradient-to-b from-white/[.14] via-black/10 to-black/30 shadow-[inset_0_1px_0_rgba(255,255,255,.22),inset_0_-8px_14px_rgba(0,0,0,.25),0_10px_20px_rgba(3,8,24,.3)]"}`}>{option.label}</button>
                  ))}
                </div>
              </>
            )}
            {!done && !isSpeed && drill.type !== "sequence" && (
              <>
                {drill.type === "pair-flash" && phase === "watch" && <p className="mt-10 text-5xl font-black text-white drop-shadow-[0_4px_16px_rgba(255,255,255,.35)]">{current.flash}</p>}
                {(drill.type !== "pair-flash" || phase === "play") && (
                  <>
                    <p className="mt-8 text-xs font-bold uppercase tracking-wider text-white/55">{current.hint}</p>
                    <h2 className="mt-4 text-4xl font-black tracking-tight text-white" style={current.promptColor ? { color: current.promptColor } : undefined}>{current.prompt}</h2>
                    <div className={`mt-8 grid gap-3 ${current.options.length > 2 ? "grid-cols-2" : "grid-cols-1"}`}>
                      {current.options.map((option) => (
                        <button key={`${option.label}-${option.value}`} onClick={() => choose(option.value)} className="choice-pad min-h-16 rounded-2xl text-sm uppercase tracking-wide" style={option.color ? { boxShadow: `inset 0 0 0 2px ${option.color}, inset 0 1px 0 rgba(255,255,255,.28), inset 0 -8px 14px rgba(0,0,0,.22), 0 10px 20px rgba(3,8,24,.3)` } : undefined}>
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
            {done && (
              <>
                <h2 className="mt-10 text-3xl font-black text-white">Session complete</h2>
                <p className="mt-2 text-white/70">{correct}/{total} correct</p>
                {nextVariant ? (
                  <>
                    <button
                      onClick={() => navigate(`/lab/${nextVariant.slug}`, { state: { from: "/lab" } })}
                      className="mt-6 min-h-12 w-full rounded-2xl bg-white font-black text-[#024fc0]"
                    >
                      Next level · {nextVariant.title}
                    </button>
                    <div className="mt-3 flex gap-3">
                      <button onClick={restart} className="min-h-12 flex-1 rounded-2xl border border-white/15 font-black text-white">Play again</button>
                      <button onClick={() => navigate("/lab")} className="min-h-12 flex-1 rounded-2xl border border-white/15 font-black text-white">Done</button>
                    </div>
                  </>
                ) : (
                  <>
                    <button onClick={() => navigate("/lab")} className="mt-6 min-h-12 w-full rounded-2xl bg-white font-black text-[#024fc0]">Done</button>
                    <button onClick={restart} className="mt-3 min-h-12 w-full rounded-2xl border border-white/15 font-black text-white">Play again</button>
                    <p className="mt-3 text-[11px] font-bold text-white/50">That was the last {drill.gameTitle} level — nice climb.</p>
                  </>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </GameChrome>
  );
}
