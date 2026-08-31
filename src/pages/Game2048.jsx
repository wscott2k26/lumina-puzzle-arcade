import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import GameNav from "@/components/game/GameNav";
import DailyGoalBanner from "@/components/lumina/DailyGoalBanner";
import GameChrome from "@/components/lumina/GameChrome";
import { usePlayer } from "@/context/PlayerContext";
import use2048 from "@/hooks/use2048";

const tileColors = {
  2: "bg-[#fff7ed] text-[#7c2d12]", 4: "bg-[#fed7aa] text-[#7c2d12]", 8: "bg-[#fdba74] text-[#7c2d12]",
  16: "bg-[#fb923c] text-white", 32: "bg-[#f97316] text-white", 64: "bg-[#ea580c] text-white",
  128: "bg-[#fbbf24] text-[#78350f]", 256: "bg-[#f59e0b] text-white", 512: "bg-[#d97706] text-white",
  1024: "bg-[#b45309] text-white", 2048: "bg-gradient-to-br from-[#fde68a] via-[#f59e0b] to-[#b45309] text-white",
};

export default function Game2048() {
  const game = use2048();
  const { completeChallenge, recordGameResult } = usePlayer();
  const touch = useRef(null);
  const reported = useRef(false);

  useEffect(() => {
    completeChallenge("2048", { score: game.score, maxTile: game.maxTile });
  }, [game.maxTile, game.score, completeChallenge]);

  useEffect(() => {
    if (!game.over || reported.current) return;
    reported.current = true;
    recordGameResult("2048", { score: game.score, maxTile: game.maxTile, won: game.won });
  }, [game.over, game.score, game.maxTile, game.won, recordGameResult]);

  useEffect(() => {
    const onKey = (event) => {
      const map = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
      const dir = map[event.key];
      if (dir) { event.preventDefault(); game.move(dir); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [game.move]);

  const onTouchStart = (event) => { touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; };
  const onTouchEnd = (event) => {
    if (!touch.current) return;
    const dx = event.changedTouches[0].clientX - touch.current.x;
    const dy = event.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) game.move(dx > 0 ? "right" : "left");
    else game.move(dy > 0 ? "down" : "up");
  };

  const finishAndRestart = () => {
    if (game.score > 0 && !reported.current) recordGameResult("2048", { score: game.score, maxTile: game.maxTile, won: game.won });
    reported.current = false;
    game.restart();
  };

  return (
    <GameChrome className="world-merge">
      <div className="mx-auto flex min-h-[calc(100dvh-38px)] w-full max-w-md flex-col gap-4" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <GameNav title={game.score.toLocaleString()} subtitle="2048">
          <div className="glass-pill flex h-11 items-center gap-1.5 px-3 text-xs font-black text-white"><span className="text-white/40">Best</span>{game.best.toLocaleString()}</div>
        </GameNav>
        <DailyGoalBanner game="2048" />
        <p className="text-center text-sm text-white/45">Swipe or use arrow keys to merge</p>
        <div className="premium-glass relative mx-auto aspect-square w-full max-w-[430px] rounded-[30px] p-3">
          <div className="grid h-full grid-cols-4 gap-3">
            {game.grid.flatMap((row, r) => row.map((val, c) => (
              <div key={`${r}-${c}`} className="relative flex items-center justify-center rounded-2xl bg-white/[.055]">
                <AnimatePresence>
                  {val > 0 && (
                    <motion.span key={`${r}-${c}-${val}`} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ type: "spring", stiffness: 260, damping: 18 }} className={`absolute inset-0 flex items-center justify-center rounded-2xl text-2xl font-black shadow-lg ${tileColors[val] || "bg-white text-indigo-950"}`}>
                      {val}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            )))}
          </div>
        </div>
        <div className="flex items-center justify-center gap-3"><span className="glass-pill px-4 py-2 text-xs font-bold text-white/55">Max tile <b className="text-white">{game.maxTile}</b></span><button onClick={finishAndRestart} className="glass-pill flex min-h-11 items-center gap-2 px-4 py-2 text-xs font-bold text-white/70"><RotateCcw className="h-4 w-4" />New game</button></div>
      </div>

      <AnimatePresence>
        {(game.showWin || game.over) && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-40 flex items-center justify-center bg-indigo-950/70 p-6 backdrop-blur-xl">
            <motion.div initial={{ scale: .92, y: 18 }} animate={{ scale: 1, y: 0 }} className="premium-glass w-full max-w-sm rounded-[34px] p-7 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-amber-300/10 text-2xl">{game.showWin ? "🏆" : "✦"}</div>
              <p className="mt-4 text-[10px] font-black uppercase tracking-[.2em] text-amber-100/55">{game.showWin ? "2048 reached" : "Run complete"}</p>
              <h2 className="mt-2 text-5xl font-black text-white">{game.score.toLocaleString()}</h2>
              <p className="mt-3 text-sm text-white/55">{game.showWin ? "You hit the signature tile. Keep climbing or bank this run." : `Max tile ${game.maxTile} · Best score ${game.best.toLocaleString()}`}</p>
              {game.showWin && !game.over && <button onClick={game.continueGame} className="mt-6 min-h-12 w-full rounded-2xl bg-white font-extrabold text-indigo-950">Keep going</button>}
              <button onClick={finishAndRestart} className={`${game.showWin && !game.over ? "mt-3" : "mt-6"} min-h-12 w-full rounded-2xl border border-white/15 bg-white/[.07] font-bold text-white`}>New game</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </GameChrome>
  );
}
