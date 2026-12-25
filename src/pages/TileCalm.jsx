import { useEffect, useMemo, useRef, useState } from "react";
import { Lightbulb, RotateCcw, Shuffle, Undo2 } from "lucide-react";
import EndActions from "@/components/game/EndActions";
import GameNav from "@/components/game/GameNav";
import DailyGoalBanner from "@/components/lumina/DailyGoalBanner";
import GameChrome from "@/components/lumina/GameChrome";
import { usePlayer } from "@/context/PlayerContext";
import { haptic, hapticOn, playTone, soundOn } from "@/lib/gameFeedback";import { celebrateClear } from "@/lib/celebrations";
import { triggerMascotReaction } from "@/lib/mascotReactions";

const SCENES = [
  { key: "dusk", name: "Dusk Garden", sceneClass: "tile-scene-dusk", mode: "echo", subtitle: "Match identical glass tiles", glyphs: ["🌙", "🌿", "🌸", "🍋", "🍀", "🦋", "⭐", "🍎", "🎵", "🐚"], colors: ["#7c3aed", "#fb7185", "#f59e0b", "#34d399", "#60a5fa", "#f472b6", "#a78bfa", "#fbbf24", "#22d3ee", "#4ade80"] },
  { key: "lagoon", name: "Lagoon Glass", sceneClass: "tile-scene-lagoon", mode: "hue", subtitle: "Match tiles that share a color", glyphs: ["🌊", "🫧", "🐚", "🐟", "🌴", "💎", "🌀", "🪸", "💧", "⛵"], colors: ["#06b6d4", "#0ea5e9", "#14b8a6", "#22c55e", "#38bdf8", "#2dd4bf", "#67e8f9", "#4ade80", "#0284c7", "#5eead4"] },
  { key: "aurora", name: "Aurora Vault", sceneClass: "tile-scene-aurora", mode: "constellation", subtitle: "Match related pairs", pairs: [["☀️", "🌙"], ["🌊", "🐚"], ["⭐", "✨"], ["🔥", "🕯️"], ["🎵", "🎧"], ["🌿", "🍀"], ["💎", "🔮"], ["🦋", "🌸"], ["🍋", "🍊"], ["⚡", "🌩️"]], colors: ["#38bdf8", "#a78bfa", "#34d399", "#fb923c", "#f472b6", "#22d3ee", "#818cf8", "#fbbf24", "#fb7185", "#4ade80"] },
  { key: "ember", name: "Ember Court", sceneClass: "tile-scene-ember", mode: "echo", subtitle: "Match identical stained glass", glyphs: ["🔥", "⭐", "🎵", "🍎", "🍊", "🍁", "🕯️", "💎", "🔔", "🦊"], colors: ["#f97316", "#ef4444", "#fbbf24", "#fb7185", "#c2410c", "#eab308", "#f43f5e", "#fdba74", "#fb923c", "#be123c"] },
];

function shuffle(items) { return [...items].sort(() => Math.random() - 0.5); }
function sceneForLevel(level) { return SCENES[(Math.max(1, level) - 1) % SCENES.length]; }
function buildTiles(level, pairCount) {
  const scene = sceneForLevel(level);
  if (scene.mode === "constellation") {
    const pairs = shuffle(scene.pairs).slice(0, pairCount); const tiles = [];
    pairs.forEach(([a, b], index) => { const color = scene.colors[index % scene.colors.length]; tiles.push({ id: `${Date.now()}-${index}-a-${Math.random()}`, glyph: a, matchKey: `c-${index}`, color, removed: false }); tiles.push({ id: `${Date.now()}-${index}-b-${Math.random()}`, glyph: b, matchKey: `c-${index}`, color, removed: false }); });
    return shuffle(tiles);
  }
  if (scene.mode === "hue") {
    const glyphs = shuffle(scene.glyphs); const tiles = [];
    for (let index = 0; index < pairCount; index += 1) { const color = scene.colors[index % scene.colors.length]; const first = glyphs[index % glyphs.length]; const second = glyphs[(index + 3) % glyphs.length]; tiles.push({ id: `${Date.now()}-${index}-a-${Math.random()}`, glyph: first, matchKey: `h-${index}`, color, removed: false }); tiles.push({ id: `${Date.now()}-${index}-b-${Math.random()}`, glyph: second, matchKey: `h-${index}`, color, removed: false }); }
    return shuffle(tiles);
  }
  const glyphs = shuffle(scene.glyphs).slice(0, pairCount);
  return shuffle([...glyphs, ...glyphs]).map((glyph, index) => ({ id: `${Date.now()}-${index}-${Math.random()}`, glyph, matchKey: glyph, color: scene.colors[glyphs.indexOf(glyph) % scene.colors.length], removed: false }));
}

export default function TileCalm() {
  const { player, completeChallenge, recordGameResult } = usePlayer();
  const comfort = Boolean(player.settings?.comfortMode);
  // Start where the adaptive layer left off: repeated unfinished
  // sessions step the level DOWN (floored at 1), wins step it up.
  const initialLevel = Math.max(1, Number(player.adapt?.tilesLevel ?? (Number(player.stats.tiles.level || 0) + 1)));
  const [level, setLevel] = useState(initialLevel);
  const [relief, setRelief] = useState(0);
  const restartsRef = useRef(0);
  const reportedRef = useRef(false);
  const progressRef = useRef({ moves: 0, won: false, level: initialLevel });
  const pairsFor = (lvl, adj = relief) => (comfort ? 6 : Math.max(5, Math.min(10, 6 + Math.floor((lvl - 1) / 3)) - adj));
  const pairCount = pairsFor(level);
  const [tiles, setTiles] = useState(() => buildTiles(initialLevel, pairCount));
  const [selectedId, setSelectedId] = useState(null); const [locked, setLocked] = useState(false); const [moves, setMoves] = useState(0); const [matches, setMatches] = useState(0); const [score, setScore] = useState(0); const [won, setWon] = useState(false); const [history, setHistory] = useState([]); const [hinted, setHinted] = useState([]); const timerRef = useRef(null);
  const remaining = useMemo(() => tiles.filter((tile) => !tile.removed), [tiles]); const scene = sceneForLevel(level);
  useEffect(() => () => clearTimeout(timerRef.current), []);
  useEffect(() => { progressRef.current = { moves, won, level }; }, [moves, won, level]);
  // Leaving mid-board is the fail-streak signal: two unfinished
  // sessions in a row step the starting level down (context-side).
  useEffect(() => () => {
    const p = progressRef.current;
    if (!reportedRef.current && p.moves > 0 && !p.won) recordGameResult("tiles", { incomplete: true, level: p.level });
  }, [recordGameResult]);
  const resetBoard = (nextLevel = level, adj = relief) => { clearTimeout(timerRef.current); setTiles(buildTiles(nextLevel, pairsFor(nextLevel, adj))); setSelectedId(null); setLocked(false); setMoves(0); setMatches(0); setScore(0); setWon(false); setHistory([]); setHinted([]); };
  // Within-session relief: every second manual restart of the same
  // level deals one fewer pair (floor 5) — struggling gets easier.
  const handleRestart = () => { restartsRef.current += 1; if (!comfort && restartsRef.current % 2 === 0 && pairCount > 5) { const next = relief + 1; setRelief(next); resetBoard(level, next); return; } resetBoard(level); };
  const tapTile = (id) => {
    if (locked || won) return; const tile = tiles.find((item) => item.id === id); if (!tile || tile.removed) return;
    if (!selectedId) { playTone("select", soundOn()); setSelectedId(id); return; }
    if (selectedId === id) { setSelectedId(null); return; }
    const first = tiles.find((item) => item.id === selectedId); setMoves((value) => value + 1);
    if (first?.matchKey === tile.matchKey) { triggerMascotReaction("tiles"); playTone("clear", soundOn()); haptic(12, hapticOn()); const gain = 120 + Math.min(80, level * 5); const finalScore = score + gain; const nextMatches = matches + 1; setTiles((current) => current.map((item) => (item.id === first.id || item.id === tile.id ? { ...item, removed: true } : item))); setHistory((current) => [...current, [first.id, tile.id]]); setSelectedId(null); setMatches(nextMatches); setScore(finalScore); if (nextMatches >= pairCount) { reportedRef.current = true; completeChallenge("tiles", { score: finalScore }); recordGameResult("tiles", { score: finalScore, level, won: true, xp: 95 + Math.min(40, level * 3) }); celebrateClear({ intensity: level >= 3 ? 3 : 2 }); setWon(true); } return; }
    playTone("fail", soundOn()); haptic([12, 24, 12], hapticOn()); setLocked(true); timerRef.current = setTimeout(() => { setSelectedId(null); setLocked(false); }, comfort ? 700 : 450);
  };
  const hint = () => { const groups = new Map(); for (const tile of remaining) { const list = groups.get(tile.matchKey) || []; list.push(tile.id); groups.set(tile.matchKey, list); } const pair = [...groups.values()].find((ids) => ids.length >= 2); if (!pair) return; setHinted(pair.slice(0, 2)); clearTimeout(timerRef.current); timerRef.current = setTimeout(() => setHinted([]), 1200); };
  const undo = () => { if (!history.length || locked) return; const pair = history.at(-1); setTiles((current) => current.map((tile) => (pair.includes(tile.id) ? { ...tile, removed: false } : tile))); setHistory((current) => current.slice(0, -1)); setMatches((value) => Math.max(0, value - 1)); setScore((value) => Math.max(0, value - 120)); setSelectedId(null); };
  const reshuffle = () => { if (locked || won) return; const active = tiles.filter((tile) => !tile.removed); const mixed = shuffle(active); let cursor = 0; setTiles((current) => current.map((tile) => { if (tile.removed) return tile; const next = mixed[cursor]; cursor += 1; return { ...tile, glyph: next.glyph, matchKey: next.matchKey, color: next.color }; })); setSelectedId(null); setHinted([]); };
  const nextLevel = () => { const next = level + 1; setLevel(next); setRelief(0); restartsRef.current = 0; resetBoard(next, 0); };
  return <GameChrome className={scene.sceneClass} avatar="tiles"><div className="mx-auto w-full max-w-md"><GameNav title={`Level ${level}`} subtitle={scene.name}><button onClick={handleRestart} aria-label="Restart level" className="glass-button"><RotateCcw className="h-5 w-5" /></button></GameNav><div className="mt-4"><DailyGoalBanner game="tiles" /></div><section className="premium-glass mt-4 rounded-[30px] p-4"><div className="flex items-center justify-between gap-2"><div><p className="text-[10px] font-black uppercase tracking-[.18em] text-white/45">{scene.subtitle}</p><p className="mt-1 text-sm font-black text-white">{matches}/{pairCount} pairs · {moves} moves</p></div><p className="text-lg font-black text-[#86d3ed]">{score}</p></div><div className={`mt-4 grid gap-2.5 ${comfort ? "grid-cols-3" : "grid-cols-4"}`}>{tiles.map((tile) => { const selected = selectedId === tile.id; const isHinted = hinted.includes(tile.id); return <button key={tile.id} onClick={() => tapTile(tile.id)} disabled={tile.removed} aria-label={tile.removed ? "Cleared tile" : `Glass tile ${tile.glyph}`} style={{ "--tile-fill": tile.color }} className={`tile-glass aspect-square rounded-[22px] text-3xl transition active:scale-[.96] ${tile.removed ? "pointer-events-none opacity-0" : selected ? "is-selected" : isHinted ? "is-hinted" : ""}`}><span className="relative z-10 drop-shadow-[0_2px_8px_rgba(0,0,0,.35)]">{tile.removed ? "" : tile.glyph}</span></button>; })}</div><div className="mt-4 grid grid-cols-3 gap-2"><button onClick={hint} disabled={locked} className="min-h-11 rounded-2xl border border-white/10 bg-white/[.05] text-[10px] font-black text-white/60"><Lightbulb className="mr-1 inline h-4 w-4" />Hint</button><button onClick={undo} disabled={!history.length || locked} className="min-h-11 rounded-2xl border border-white/10 bg-white/[.05] text-[10px] font-black text-white/60 disabled:opacity-30"><Undo2 className="mr-1 inline h-4 w-4" />Undo</button><button onClick={reshuffle} disabled={locked} className="min-h-11 rounded-2xl border border-white/10 bg-white/[.05] text-[10px] font-black text-white/60"><Shuffle className="mr-1 inline h-4 w-4" />Shuffle</button></div><p className="mt-4 text-center text-xs leading-5 text-white/40">No timer. Each garden rotates a new puzzle and stained-glass palette.</p></section>{won && <section className="premium-glass mt-4 rounded-[28px] p-5 text-center"><p className="text-[10px] font-black uppercase tracking-[.2em] text-emerald-100/70">Board cleared</p><h2 className="mt-2 text-3xl font-black text-white">{scene.name}</h2><p className="mt-2 text-sm text-white/55">Level {level} · {moves} moves · {score} points</p><button onClick={nextLevel} className="mt-5 min-h-12 w-full rounded-2xl bg-white font-black text-[#024fc0]">Next garden</button><EndActions game="tiles" primaryClassName="mt-3 min-h-12 w-full rounded-2xl border border-white/15 bg-white/[.06] font-black text-white" /></section>}</div></GameChrome>;
}
