import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Brain, Crown, Grid2X2, Medal, RefreshCw, Shapes, Sparkles, Trophy } from "lucide-react";
import AmbientBackground from "@/components/lumina/AmbientBackground";
import BottomNav from "@/components/lumina/BottomNav";

const BOARDS = [
  { key: "overall", label: "Overall", Icon: Trophy },
  { key: "block", label: "Block", Icon: Shapes },
  { key: "2048", label: "2048", Icon: Grid2X2 },
  { key: "memory", label: "Memory", Icon: Brain },
  { key: "quiz", label: "Quiz", Icon: Sparkles },
];

function valueLabel(board, value) {
  if (board === "memory") return `${Number(value).toLocaleString()} moves`;
  if (board === "2048") return `Tile ${Number(value).toLocaleString()}`;
  return Number(value).toLocaleString();
}

export default function Leaderboard() {
  const [board, setBoard] = useState("overall");
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    fetch(`/api/leaderboard?board=${board}`, { signal: controller.signal })
      .then((r) => { if (!r.ok) throw new Error("Leaderboard unavailable"); return r.json(); })
      .then((d) => setEntries(Array.isArray(d.entries) ? d.entries : []))
      .catch((e) => { if (e.name !== "AbortError") setError("Community rankings are temporarily offline."); })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [board]);

  return <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-5 pb-32 pt-[max(22px,env(safe-area-inset-top))]">
    <AmbientBackground />
    <div className="relative z-10 mx-auto w-full max-w-md">
      <header><p className="text-[10px] font-black uppercase tracking-[.24em] text-cyan-100/50">Community glow</p><h1 className="mt-1 text-3xl font-black tracking-tight text-white">Leaderboard</h1><p className="mt-2 text-sm leading-5 text-white/40">Friendly rankings from synced Lumina profiles.</p></header>
      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">{BOARDS.map(({key,label,Icon}) => <button key={key} onClick={()=>setBoard(key)} className={`flex min-h-11 shrink-0 items-center gap-2 rounded-2xl border px-3 text-[10px] font-black uppercase tracking-wide transition ${board===key?'border-cyan-200/25 bg-cyan-200/12 text-cyan-100':'border-white/[.07] bg-white/[.04] text-white/35'}`}><Icon className="h-4 w-4" />{label}</button>)}</div>
      <section className="premium-glass mt-4 overflow-hidden rounded-[30px] p-3">
        {loading && <div className="grid min-h-64 place-items-center"><RefreshCw className="h-6 w-6 animate-spin text-cyan-200/60" /></div>}
        {!loading && error && <div className="grid min-h-64 place-items-center px-6 text-center text-sm text-white/40">{error}</div>}
        {!loading && !error && !entries.length && <div className="grid min-h-64 place-items-center px-6 text-center"><div><Crown className="mx-auto h-8 w-8 text-amber-200/60" /><p className="mt-3 text-sm font-black text-white">The board is waiting.</p><p className="mt-1 text-xs leading-5 text-white/35">Sign in, finish a game, and be one of Lumina’s first ranked players.</p></div></div>}
        {!loading && entries.map((entry,index)=><motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:index*.025}} key={`${entry.userId}-${entry.rank}`} className={`flex items-center gap-3 rounded-[20px] p-3 ${entry.rank<=3?'bg-white/[.055]':'border-t border-white/[.045]'}`}>
          <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-xs font-black ${entry.rank===1?'bg-amber-300/15 text-amber-200':entry.rank===2?'bg-slate-200/10 text-slate-200':entry.rank===3?'bg-orange-300/10 text-orange-200':'bg-white/[.04] text-white/35'}`}>{entry.rank<=3?<Medal className="h-5 w-5" />:entry.rank}</div>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-black text-white">{entry.name || "Lumina Player"}</p><p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-white/25">Rank #{entry.rank}</p></div>
          <p className="text-sm font-black text-cyan-100">{valueLabel(board,entry.value)}</p>
        </motion.div>)}
      </section>
      <p className="mt-3 text-center text-[9px] leading-4 text-white/25">Leaderboards are for friendly competition. Scores may be reviewed or removed if they appear impossible or automated.</p>
    </div>
    <BottomNav />
  </main>;
}
