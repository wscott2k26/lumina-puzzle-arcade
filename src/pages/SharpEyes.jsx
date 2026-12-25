import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Compass, Eye, Lightbulb, Map, Sparkles } from "lucide-react";
import EndActions from "@/components/game/EndActions";
import GameNav from "@/components/game/GameNav";
import DailyGoalBanner from "@/components/lumina/DailyGoalBanner";
import GameChrome from "@/components/lumina/GameChrome";
import SpotScene from "@/components/lumina/SpotScene";
import { usePlayer } from "@/context/PlayerContext";
import { buildSpotPuzzle, checkSpotTap, flowThemeId, spotScore } from "@/lib/spotDiff";
import { SPOT_THEMES, themeById } from "@/lib/spotScenes";
import { gameLevelFor, todayKey } from "@/lib/playerProgress";
import { instanceSeed } from "@/lib/adaptive";
import { celebrateClear, celebrateSpark } from "@/lib/celebrations";
import { triggerMascotReaction } from "@/lib/mascotReactions";
import { haptic, hapticOn, playTone, soundOn } from "@/lib/gameFeedback";

const MODE_KEY = "lumina-eyes-mode-v1";
const MAX_HINTS = 3;

function loadMode() {
  try {
    const raw = JSON.parse(localStorage.getItem(MODE_KEY) || "null");
    if (raw?.type === "theme" && SPOT_THEMES.some((t) => t.id === raw.themeId)) return raw;
    if (raw?.type === "flow") return raw;
  } catch { /* private mode etc. — fall through to first-run picker */ }
  return null;
}

function saveMode(mode) {
  try { localStorage.setItem(MODE_KEY, JSON.stringify(mode)); } catch { /* best effort */ }
}

export default function SharpEyes() {
  const { player, completeChallenge, recordGameResult, markServed } = usePlayer();
  const level = gameLevelFor(player, "eyes");
  const plays = Number(player.stats?.eyes?.plays || 0);
  const [mode, setMode] = useState(loadMode);
  const [screen, setScreen] = useState(() => (loadMode() ? "play" : "pick"));
  const [round, setRound] = useState(0);
  const seenRef = useRef(null);
  if (!seenRef.current) seenRef.current = new Set(player.freshness?.seen?.eyes || []);
  const baseOffsetRef = useRef((player.freshness?.seen?.eyes || []).length);

  const themeId = useMemo(() => {
    if (!mode) return SPOT_THEMES[0].id;
    if (mode.type === "theme") return mode.themeId;
    return flowThemeId(level, plays + round);
  }, [mode, level, plays, round]);
  const theme = themeById(themeId);

  const puzzle = useMemo(() => {
    if (screen === "pick") return null;
    const seed = instanceSeed(player.freshness?.seedKey, todayKey(), `eyes:${themeId}`) + (baseOffsetRef.current + round) * 104729;
    return buildSpotPuzzle({ themeId, seed, level, seenFingerprints: seenRef.current });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, themeId, round, level]);

  const [found, setFound] = useState([]);
  const [misses, setMisses] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintId, setHintId] = useState(null);
  const [shake, setShake] = useState(0);
  const [lastMiss, setLastMiss] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startedRef = useRef(Date.now());
  const reportedRef = useRef(false);
  const hintTimer = useRef(null);

  const done = Boolean(puzzle) && found.length >= puzzle.count;
  const score = puzzle ? spotScore({ count: puzzle.count, misses, hintsUsed }) : 0;
  const accuracy = Math.round((found.length / Math.max(1, found.length + misses)) * 100);

  useEffect(() => {
    if (screen !== "play" || done) return undefined;
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startedRef.current) / 1000)), 500);
    return () => clearInterval(id);
  }, [screen, done, puzzle]);

  const resetRound = () => {
    setFound([]);
    setMisses(0);
    setHintsUsed(0);
    setHintId(null);
    setLastMiss(false);
    setElapsed(0);
    startedRef.current = Date.now();
    reportedRef.current = false;
  };

  useEffect(() => {
    if (!done || !puzzle || reportedRef.current) return;
    reportedRef.current = true;
    seenRef.current.add(puzzle.fingerprint);
    markServed({ game: "eyes", fingerprints: [puzzle.fingerprint] });
    completeChallenge("eyes", { score });
    recordGameResult("eyes", { score, accuracy, won: true, xp: 70 + puzzle.count * 6 });
    celebrateClear({ intensity: accuracy >= 90 && hintsUsed === 0 ? 3 : accuracy >= 70 ? 2 : 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const chooseMode = (next) => {
    setMode(next);
    saveMode(next);
    setRound(0);
    resetRound();
    setScreen("play");
  };

  const handleTap = (side) => (nx, ny) => {
    if (!puzzle || done) return;
    const hit = checkSpotTap(puzzle, side, nx, ny, new Set(found));
    if (hit) {
      const next = [...found, hit.id];
      setFound(next);
      setLastMiss(false);
      playTone("place", soundOn());
      haptic(10, hapticOn());
      triggerMascotReaction("eyes");
      celebrateSpark();
    } else {
      setMisses((m) => m + 1);
      setLastMiss(true);
      setShake((s) => s + 1);
      playTone("fail", soundOn());
      haptic([10, 30, 10], hapticOn());
    }
  };

  const useHint = () => {
    if (!puzzle || done || hintsUsed >= MAX_HINTS) return;
    const remaining = puzzle.differences.filter((d) => !found.includes(d.id));
    if (!remaining.length) return;
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    setHintsUsed((h) => h + 1);
    setHintId(pick.id);
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setHintId(null), 2000);
  };

  const nextRound = () => {
    setRound((r) => r + 1);
    resetRound();
  };

  if (screen === "pick" || !mode) {
    return (
      <GameChrome className="world-eyes">
        <div className="mx-auto w-full max-w-md">
          <GameNav title="Sharp Eyes" subtitle="Spot the Difference" />
          <div className="premium-glass mt-4 rounded-[26px] p-4">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[#a21caf] text-white"><Eye className="h-5 w-5" /></div>
              <div>
                <p className="text-sm font-black text-white">Choose your world</p>
                <p className="mt-0.5 text-xs text-white/45">Every scene hides differences. Find them all — new puzzles every time, never the same one twice.</p>
              </div>
            </div>
          </div>
          <button onClick={() => chooseMode({ type: "flow" })} className="premium-glass mt-4 flex w-full items-center gap-3 rounded-[26px] p-4 text-left">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#c026d3] to-[#f0abfc] text-white"><Compass className="h-5 w-5" /></div>
            <div className="min-w-0">
              <p className="text-sm font-black text-white">Go with the flow</p>
              <p className="mt-0.5 text-xs text-white/45">Worlds rotate as you level up — the full tour, in order.</p>
            </div>
            <Sparkles className="ml-auto h-4 w-4 shrink-0 text-fuchsia-200/70" />
          </button>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {SPOT_THEMES.map((t) => {
              const thumb = buildSpotPuzzle({ themeId: t.id, seed: 7, level: 3 });
              return (
                <button key={t.id} onClick={() => chooseMode({ type: "theme", themeId: t.id })} className="overflow-hidden rounded-[22px] border border-white/10 bg-white/[.04] text-left">
                  <div className="pointer-events-none">
                    <SpotScene themeId={t.id} placements={thumb.placements} uid={`pick-${t.id}`} />
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-black text-white">{t.name}</p>
                    <p className="mt-0.5 text-[11px] leading-4 text-white/45">{t.tagline}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </GameChrome>
    );
  }

  return (
    <GameChrome className="world-eyes">
      <div className="mx-auto w-full max-w-md">
        <GameNav title="Sharp Eyes" subtitle={`${theme.name} · Level ${level}`} />
        <div className="mt-4"><DailyGoalBanner game="eyes" /></div>

        <div className="mt-4 flex items-center gap-2">
          <div className="glass-pill flex h-11 flex-1 items-center justify-center gap-2 px-3">
            <Eye className="h-4 w-4 text-fuchsia-300" />
            <span className="text-sm font-black text-white">{found.length}<span className="text-white/40">/{puzzle?.count || 0}</span></span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/40">found</span>
          </div>
          <div className="glass-pill flex h-11 items-center gap-1.5 px-3 text-xs font-black text-white">
            {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}
          </div>
          <button onClick={useHint} disabled={hintsUsed >= MAX_HINTS || done} className="glass-pill flex h-11 items-center gap-1.5 px-3 text-xs font-black text-amber-200 disabled:opacity-40">
            <Lightbulb className="h-4 w-4" /> Hint {MAX_HINTS - hintsUsed}
          </button>
          <button onClick={() => setScreen("pick")} className="glass-pill flex h-11 items-center gap-1.5 px-3 text-xs font-black text-white/80">
            <Map className="h-4 w-4" /> Worlds
          </button>
        </div>

        {puzzle && !done && (
          <>
            <p className="mt-4 text-[11px] font-black uppercase tracking-[.18em] text-white/45">Original</p>
            <motion.div key={`orig-${shake}`} animate={shake ? { x: [0, -5, 5, -3, 3, 0] } : {}} transition={{ duration: 0.3 }} className="premium-glass mt-1.5 overflow-hidden rounded-[22px]">
              <SpotScene themeId={themeId} placements={puzzle.placements} side="original" differences={puzzle.differences} foundIds={found} hintId={hintId} uid="orig" onTap={handleTap("original")} />
            </motion.div>
            <p className="mt-4 text-[11px] font-black uppercase tracking-[.18em] text-fuchsia-200/60">Spot the changes</p>
            <motion.div className="premium-glass mt-1.5 overflow-hidden rounded-[22px]">
              <SpotScene themeId={themeId} placements={puzzle.variantPlacements} side="variant" differences={puzzle.differences} foundIds={found} hintId={hintId} uid="var" onTap={handleTap("variant")} />
            </motion.div>
            <p className={`mt-3 text-center text-xs font-bold ${lastMiss ? "text-rose-200/80" : "text-white/35"}`} aria-live="polite">
              {lastMiss ? "Not there — keep looking, no rush." : `Find ${puzzle.count} differences in ${theme.name}. Tap a spot in either picture.`}
            </p>
          </>
        )}

        {puzzle && done && (
          <motion.section initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="premium-glass mt-4 rounded-[30px] p-7 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-[#c026d3] to-[#f0abfc] text-white"><Check className="h-7 w-7" /></div>
            <h2 className="mt-4 text-3xl font-black text-white">Every difference found!</h2>
            <p className="mt-2 text-sm text-white/60">{theme.name} · {puzzle.count} differences · {accuracy}% accuracy{misses ? ` · ${misses} miss${misses === 1 ? "" : "es"}` : " · flawless"}</p>
            <p className="mt-4 text-5xl font-black text-white">{score.toLocaleString()}</p>
            <p className="mt-1 text-[10px] font-black uppercase tracking-[.2em] text-fuchsia-200/60">points</p>
            <div className="mt-6 flex gap-3">
              <button onClick={nextRound} className="min-h-12 flex-1 rounded-2xl bg-white font-extrabold text-[#701a75]">Next puzzle</button>
              <button onClick={() => setScreen("pick")} className="min-h-12 flex-1 rounded-2xl border border-white/15 bg-white/[.06] font-bold text-white">Change world</button>
            </div>
            <EndActions game="eyes" primaryClassName="mt-3 min-h-12 w-full rounded-2xl border border-white/15 bg-white/[.06] font-black text-white" />
          </motion.section>
        )}
      </div>
    </GameChrome>
  );
}
