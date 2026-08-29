import { useEffect, useMemo, useRef, useState } from "react";
import { Lightbulb, RotateCcw, Shuffle, Undo2 } from "lucide-react";
import GameNav from "@/components/game/GameNav";
import DailyGoalBanner from "@/components/lumina/DailyGoalBanner";
import GameChrome from "@/components/lumina/GameChrome";
import { usePlayer } from "@/context/PlayerContext";

const SYMBOLS = ["🌙", "🌿", "☀️", "🌊", "🌸", "🍋", "🦋", "⭐", "🍀", "🐚", "🎵", "🍎"];

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function buildTiles(pairCount) {
  const symbols = shuffle(SYMBOLS).slice(0, pairCount);
  return shuffle([...symbols, ...symbols]).map((symbol, index) => ({ id: `${Date.now()}-${index}-${Math.random()}`, symbol, removed: false }));
}

export default function TileCalm() {
  const { player, completeChallenge, recordGameResult } = usePlayer();
  const comfort = Boolean(player.settings?.comfortMode);
  const initialLevel = Math.max(1, Number(player.stats.tiles.level || 0) + 1);
  const [level, setLevel] = useState(initialLevel);
  const pairCount = comfort ? 6 : Math.min(10, 6 + Math.floor((level - 1) / 3));
  const [tiles, setTiles] = useState(() => buildTiles(pairCount));
  const [selectedId, setSelectedId] = useState(null);
  const [locked, setLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [score, setScore] = useState(0);
  const [won, setWon] = useState(false);
  const [history, setHistory] = useState([]);
  const [hinted, setHinted] = useState([]);
  const timerRef = useRef(null);
  const remaining = useMemo(() => tiles.filter((tile) => !tile.removed), [tiles]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const resetBoard = (nextLevel = level) => {
    clearTimeout(timerRef.current);
    const pairs = comfort ? 6 : Math.min(10, 6 + Math.floor((nextLevel - 1) / 3));
    setTiles(buildTiles(pairs));
    setSelectedId(null);
    setLocked(false);
    setMoves(0);
    setMatches(0);
    setScore(0);
    setWon(false);
    setHistory([]);
    setHinted([]);
  };

  const tapTile = (id) => {
    if (locked || won) return;
    const tile = tiles.find((item) => item.id === id);
    if (!tile || tile.removed) return;
    if (!selectedId) {
      setSelectedId(id);
      return;
    }
    if (selectedId === id) {
      setSelectedId(null);
      return;
    }
    const first = tiles.find((item) => item.id === selectedId);
    setMoves((value) => value + 1);
    if (first?.symbol === tile.symbol) {
      const gain = 120 + Math.min(80, level * 5);
      const finalScore = score + gain;
      const nextMatches = matches + 1;
      setTiles((current) => current.map((item) => item.id === first.id || item.id === tile.id ? { ...item, removed: true } : item));
      setHistory((current) => [...current, [first.id, tile.id]]);
      setSelectedId(null);
      setMatches(nextMatches);
      setScore(finalScore);
      if (nextMatches >= pairCount) {
        completeChallenge("tiles", { score: finalScore });
        recordGameResult("tiles", { score: finalScore, level, won: true, xp: 95 + Math.min(40, level * 3) });
        setWon(true);
      }
      return;
    }
    setLocked(true);
    timerRef.current = setTimeout(() => {
      setSelectedId(null);
      setLocked(false);
    }, comfort ? 700 : 450);
  };

  const hint = () => {
    const groups = new Map();
    for (const tile of remaining) {
      const list = groups.get(tile.symbol) || [];
      list.push(tile.id);
      groups.set(tile.symbol, list);
    }
    const pair = [...groups.values()].find((ids) => ids.length >= 2);
    if (!pair) return;
    setHinted(pair.slice(0, 2));
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setHinted([]), 1200);
  };

  const undo = () => {
    if (!history.length || locked) return;
    const pair = history.at(-1);
    setTiles((current) => current.map((tile) => pair.includes(tile.id) ? { ...tile, removed: false } : tile));
    setHistory((current) => current.slice(0, -1));
    setMatches((value) => Math.max(0, value - 1));
    setScore((value) => Math.max(0, value - 120));
    setSelectedId(null);
  };

  const reshuffle = () => {
    if (locked || won) return;
    const active = tiles.filter((tile) => !tile.removed);
    const symbols = shuffle(active.map((tile) => tile.symbol));
    let cursor = 0;
    setTiles((current) => current.map((tile) => tile.removed ? tile : { ...tile, symbol: symbols[cursor++] }));
    setSelectedId(null);
    setHinted([]);
  };

  const nextLevel = () => {
    const next = level + 1;
    setLevel(next);
    resetBoard(next);
  };

  return (
    <GameChrome>
      <div className="mx-auto w-full max-w-md">
        <GameNav title={`Level ${level}`} subtitle="Tile Calm">
          <button onClick={() => resetBoard(level)} aria-label="Restart level" className="glass-button"><RotateCcw className="h-5 w-5" /></button>
        </GameNav>
        <div className="mt-4"><DailyGoalBanner game="tiles" /></div>
        <section className="premium-glass mt-4 rounded-[30px] p-4">
          <div className="flex items-center justify-between gap-2">
            <div><p className="text-[10px] font-black uppercase tracking-[.18em] text-white/35">Relaxed matching</p><p className="mt-1 text-sm font-black text-white">{matches}/{pairCount} pairs · {moves} moves</p></div>
            <p className="text-lg font-black text-cyan-100">{score}</p>
          </div>
          <div className={`mt-4 grid gap-2.5 ${comfort ? "grid-cols-3" : "grid-cols-4"}`}>
            {tiles.map((tile) => {
              const selected = selectedId === tile.id;
              const isHinted = hinted.includes(tile.id);
              return (
                <button key={tile.id} onClick={() => tapTile(tile.id)} disabled={tile.removed} aria-label={tile.removed ? "Cleared tile" : `Tile ${tile.symbol}`} className={`aspect-square rounded-2xl border text-3xl transition active:scale-[.96] ${tile.removed ? "pointer-events-none border-transparent bg-transparent opacity-0" : selected ? "border-cyan-200/50 bg-cyan-200/18 shadow-lg shadow-cyan-950/30" : isHinted ? "border-amber-200/50 bg-amber-200/16" : "border-white/10 bg-white/[.07]"}`}>{tile.symbol}</button>
              );
            })}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <button onClick={hint} disabled={locked} className="min-h-11 rounded-2xl border border-white/10 bg-white/[.05] text-[10px] font-black text-white/60"><Lightbulb className="mr-1 inline h-4 w-4" />Hint</button>
            <button onClick={undo} disabled={!history.length || locked} className="min-h-11 rounded-2xl border border-white/10 bg-white/[.05] text-[10px] font-black text-white/60 disabled:opacity-30"><Undo2 className="mr-1 inline h-4 w-4" />Undo</button>
            <button onClick={reshuffle} disabled={locked} className="min-h-11 rounded-2xl border border-white/10 bg-white/[.05] text-[10px] font-black text-white/60"><Shuffle className="mr-1 inline h-4 w-4" />Shuffle</button>
          </div>
          <p className="mt-4 text-center text-xs leading-5 text-white/35">Match two identical tiles. No timer. Hints and shuffle are always available.</p>
        </section>
        {won && <section className="premium-glass mt-4 rounded-[28px] p-5 text-center"><p className="text-[10px] font-black uppercase tracking-[.2em] text-emerald-100/55">Board cleared</p><h2 className="mt-2 text-3xl font-black text-white">Beautiful run ✦</h2><p className="mt-2 text-sm text-white/45">Level {level} · {moves} moves · {score} points</p><button onClick={nextLevel} className="mt-5 min-h-12 w-full rounded-2xl bg-white font-black text-indigo-950">Next garden</button></section>}
      </div>
    </GameChrome>
  );
}
