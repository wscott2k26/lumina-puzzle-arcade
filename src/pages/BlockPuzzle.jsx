import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import EndActions, { useEndNavigation } from "@/components/game/EndActions";
import CoachBar from "@/components/game/CoachBar";
import GameBoard from "@/components/game/GameBoard";
import GameHeader from "@/components/game/GameHeader";
import GameSettings from "@/components/game/GameSettings";
import PieceTray from "@/components/game/PieceTray";
import DailyGoalBanner from "@/components/lumina/DailyGoalBanner";
import GameChrome from "@/components/lumina/GameChrome";
import { usePlayer } from "@/context/PlayerContext";
import useBlockFlow from "@/hooks/useBlockFlow";
import { triggerMascotReaction } from "@/lib/mascotReactions";

export default function BlockPuzzle() {
  const game = useBlockFlow(); const { completeChallenge, recordGameResult } = usePlayer(); const [settings, setSettings] = useState(false); const reported = useRef(false); const previousCombo = useRef(0);
  useEffect(() => { if (game.combo > 0 && game.combo !== previousCombo.current) triggerMascotReaction("block"); previousCombo.current = game.combo; }, [game.combo]);
  useEffect(() => { if (game.score > 0) completeChallenge("block", { score: game.score }); }, [game.score, completeChallenge]);
  useEffect(() => { if (!game.gameOver || reported.current) return; reported.current = true; recordGameResult("block", { score: game.score, won: game.score >= 500 }); completeChallenge("block", { score: game.score }); }, [game.gameOver, game.score, completeChallenge, recordGameResult]);
  const restart = () => { if (game.score > 0 && !reported.current) recordGameResult("block", { score: game.score, won: game.score >= 500 }); reported.current = false; previousCombo.current = 0; game.restart(); };
  const { primary } = useEndNavigation("block");
  useEffect(() => { if (!game.gameOver) return undefined; const onKey = (event) => { if (event.key === "Escape") primary.action(); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [game.gameOver, primary]);
  return <GameChrome className="world-block"><div className="mx-auto flex min-h-[calc(100dvh-38px)] w-full max-w-md flex-col gap-4"><GameHeader score={game.score} best={game.best} canUndo={game.canUndo} onUndo={game.undo} onSettings={() => setSettings(true)} /><DailyGoalBanner game="block" /><CoachBar hint={game.hint} selected={game.selected} combo={game.combo} /><GameBoard board={game.board} selected={game.selected} hint={game.hint} onPlace={game.place} /><PieceTray pieces={game.pieces} selected={game.selected} choose={game.choose} /><p className="text-center text-xs font-medium text-white/35">Fill a complete row or column to clear it</p></div><AnimatePresence>{game.gameOver && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-40 flex items-center justify-center bg-indigo-950/70 p-6 backdrop-blur-xl"><motion.div initial={{ scale: 0.92, y: 18 }} animate={{ scale: 1, y: 0 }} className="premium-glass relative w-full max-w-sm rounded-[34px] p-7 text-center"><button onClick={primary.action} aria-label="Close" className="glass-button absolute right-4 top-4"><X className="h-5 w-5" /></button><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-cyan-300/10 text-2xl">✦</div><p className="mt-4 text-[10px] font-black uppercase tracking-[.2em] text-cyan-100/55">Run complete</p><h2 className="mt-2 text-5xl font-black text-white">{game.score.toLocaleString()}</h2><p className="mt-3 text-sm text-white/55">No more prisms fit. Personal best: {game.best.toLocaleString()}.</p><EndActions game="block" onRestart={restart} /></motion.div></motion.div>}</AnimatePresence><GameSettings open={settings} onClose={() => setSettings(false)} sound={game.sound} vibration={game.vibration} toggleSound={game.toggleSound} toggleVibration={game.toggleVibration} restart={restart} /></GameChrome>;
}
