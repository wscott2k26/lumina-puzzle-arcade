import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import GameNav from "@/components/game/GameNav";
import MemoryCard from "@/components/game/MemoryCard";
import DailyGoalBanner from "@/components/lumina/DailyGoalBanner";
import GameChrome from "@/components/lumina/GameChrome";
import { usePlayer } from "@/context/PlayerContext";
import useMemory from "@/hooks/useMemory";
import { todayKey } from "@/lib/playerProgress";
import { daySeed, instanceSeed } from "@/lib/adaptive";
import { MEMORY_SETS } from "@/lib/memorySets";
import { triggerMascotReaction } from "@/lib/mascotReactions";import { celebrateClear } from "@/lib/celebrations";

export default function MemoryMatch() {
  const { player, completeChallenge, recordGameResult, markServed } = usePlayer();
  const today = todayKey();
  const { cards, flip, moves, matches, won, restart: restartGame, deckFingerprint, deckSet } = useMemory(8, {
    seed: instanceSeed(player.freshness?.seedKey, today, "memory"),
    setIndex: daySeed(today) % MEMORY_SETS.length,
    seen: player.freshness?.seen?.memory || [],
  });
  const reported = useRef(false);
  const previousMatches = useRef(0);

  useEffect(() => {
    if (matches > previousMatches.current) triggerMascotReaction("memory");
    previousMatches.current = matches;
  }, [matches]);

  useEffect(() => {
    if (!won || reported.current) return;
    reported.current = true;
    celebrateClear({ intensity: moves <= 14 ? 3 : moves <= 20 ? 2 : 1 });
    completeChallenge("memory", { moves });
    recordGameResult("memory", { moves, won: true, xp: Math.max(55, 130 - moves * 3) });
    if (deckFingerprint) markServed({ game: "memory", fingerprints: [deckFingerprint] });
  }, [won, moves, completeChallenge, recordGameResult, markServed, deckFingerprint]);

  const restart = () => {
    reported.current = false;
    previousMatches.current = 0;
    restartGame();
  };

  const best = player.stats.memory.bestMoves;

  return (
    <GameChrome className="world-memory">
      <div className="mx-auto flex min-h-[calc(100dvh-38px)] w-full max-w-md flex-col gap-4">
        <GameNav title={`${moves} moves`} subtitle="Memory Match">
          <button onClick={restart} aria-label="Restart" className="glass-button"><RotateCcw className="h-5 w-5" /></button>
        </GameNav>
        <DailyGoalBanner game="memory" />
        <div className="flex items-center justify-between px-1 text-xs font-semibold text-white/45"><span>{matches} of 8 pairs found{deckSet ? ` · ${deckSet.name}` : ""}</span><span>{best ? `Best ${best} moves` : "First run"}</span></div>
        <div className="grid grid-cols-4 gap-3">
          {cards.map((card) => <MemoryCard key={card.id} card={card} onClick={() => flip(card.id)} />)}
        </div>
        <p className="text-center text-xs font-medium text-white/35">Tap two cards to find matching pairs</p>
      </div>
      <AnimatePresence>
        {won && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-40 flex items-center justify-center bg-indigo-950/70 p-6 backdrop-blur-xl">
            <motion.div initial={{ scale: .92, y: 18 }} animate={{ scale: 1, y: 0 }} className="premium-glass w-full max-w-sm rounded-[34px] p-7 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-emerald-300/10 text-2xl">🧠</div>
              <p className="mt-4 text-[10px] font-black uppercase tracking-[.2em] text-emerald-100/55">Perfect match</p>
              <h2 className="mt-2 text-5xl font-black text-white">{moves}</h2>
              <p className="mt-3 text-sm text-white/55">moves to clear the entire board</p>
              <button onClick={restart} className="mt-6 min-h-12 w-full rounded-2xl bg-white font-extrabold text-indigo-950">Play again</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </GameChrome>
  );
}
