import { apiUrl } from "@/lib/api";
import { useEffect, useMemo, useState } from "react";
import { Brain, ChevronRight, Sparkles, Target, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AmbientBackground from "@/components/lumina/AmbientBackground";
import BottomNav from "@/components/lumina/BottomNav";
import { usePlayer } from "@/context/PlayerContext";
import { buildLocalInsights, SKILL_META, todayKey, weakestSkills } from "@/lib/playerProgress";

function cacheKey(player) {
  return `lumina-insights-${todayKey()}-${Math.min(9999, Number(player.totalGames || 0))}`;
}

export default function Insights() {
  const navigate = useNavigate();
  const { player, skillScores, user } = usePlayer();
  const local = useMemo(() => buildLocalInsights(player), [player]);
  const [insight, setInsight] = useState(local);
  const [source, setSource] = useState("local");
  const [loading, setLoading] = useState(Boolean(user?.id));
  const ordered = useMemo(() => weakestSkills(player), [player]);

  useEffect(() => {
    setInsight(local);
    setSource("local");
    if (!user?.id) { setLoading(false); return undefined; }
    const key = cacheKey(player);
    try {
      const cached = JSON.parse(localStorage.getItem(key) || "null");
      if (cached?.headline && Array.isArray(cached?.notes)) {
        setInsight(cached);
        setSource("ai");
        setLoading(false);
        return undefined;
      }
    } catch { /* cache is optional */ }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    setLoading(true);
    fetch(apiUrl("/api/insights"), {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        skills: skillScores,
        totalGames: player.totalGames,
        streak: player.streak,
        stats: {
          memoryMoves: player.stats.memory.bestMoves,
          focusBest: player.stats.focus.best,
          speedMs: player.stats.speed.bestMs,
          mathBest: player.stats.math.best,
          wordBest: player.stats.word.best,
          tilesLevel: player.stats.tiles.level,
          blockBest: player.stats.block.best,
          maxTile: player.stats["2048"].maxTile,
        },
      }),
      signal: controller.signal,
    })
      .then((response) => { if (!response.ok) throw new Error("Insights unavailable"); return response.json(); })
      .then((data) => {
        const next = data?.insight;
        if (!next?.headline || !next?.summary || !Array.isArray(next?.notes)) throw new Error("Invalid insight");
        setInsight(next);
        setSource("ai");
        try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* cache is optional */ }
      })
      .catch(() => { setInsight(local); setSource("local"); })
      .finally(() => { clearTimeout(timer); setLoading(false); });
    return () => { clearTimeout(timer); controller.abort(); };
  }, [local, player, skillScores, user?.id]);

  const strongest = [...ordered].sort((a, b) => b.score - a.score)[0];
  const nextFocus = ordered[0];

  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-5 pb-32 pt-[max(22px,env(safe-area-inset-top))]">
      <AmbientBackground />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <header><p className="text-[10px] font-black uppercase tracking-[.24em] text-cyan-100/50">Performance insights</p><h1 className="mt-1 text-3xl font-black tracking-tight text-white">Your training spectrum</h1><p className="mt-2 text-sm leading-5 text-white/40">Six game-performance areas, one simple view.</p></header>

        <section className="premium-glass premium-card relative mt-5 overflow-hidden rounded-[32px] p-5">
          <div className="absolute -right-12 -top-16 h-44 w-44 rounded-full bg-violet-400/12 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.2em] text-cyan-100/60"><span className="ai-dot" />{loading ? "Reviewing your recent play" : source === "ai" ? "Lumina AI insight" : "Lumina smart insight"}</div>
            <h2 className="mt-3 text-2xl font-black leading-tight text-white">{insight.headline}</h2>
            <p className="mt-3 text-sm leading-6 text-white/55">{insight.summary}</p>
            <div className="mt-4 space-y-2">
              {insight.notes.slice(0, 3).map((note) => <div key={note} className="flex gap-3 rounded-2xl border border-white/[.07] bg-white/[.035] p-3"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-cyan-200" /><p className="text-xs leading-5 text-white/60">{note}</p></div>)}
            </div>
          </div>
        </section>

        <section className="mt-5">
          <div className="flex items-end justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-white/30">Game performance</p><h2 className="mt-1 text-xl font-black text-white">Skill balance</h2></div><span className="text-[10px] font-bold text-white/30">0–100 index</span></div>
          <div className="premium-glass mt-3 space-y-4 rounded-[28px] p-5">
            {SKILL_META.map((skill) => {
              const value = skillScores[skill.key] || 0;
              return <div key={skill.key}><div className="flex items-center justify-between"><span className="text-xs font-black text-white/70">{skill.label}</span><span className="text-xs font-black text-cyan-100">{value}</span></div><div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-indigo-300 to-violet-400 transition-all duration-700" style={{ width: `${value}%` }} /></div></div>;
            })}
          </div>
        </section>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <section className="premium-glass rounded-[24px] p-4"><TrendingUp className="h-5 w-5 text-emerald-200" /><p className="mt-4 text-[10px] font-black uppercase tracking-wider text-white/30">Leading</p><p className="mt-1 text-xl font-black text-white">{strongest.label}</p><p className="mt-1 text-xs text-white/40">{strongest.score}/100</p></section>
          <section className="premium-glass rounded-[24px] p-4"><Target className="h-5 w-5 text-amber-200" /><p className="mt-4 text-[10px] font-black uppercase tracking-wider text-white/30">Next focus</p><p className="mt-1 text-xl font-black text-white">{nextFocus.label}</p><p className="mt-1 text-xs text-white/40">Balanced into daily training</p></section>
        </div>

        <button onClick={() => navigate("/daily")} className="mt-4 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-white font-black text-indigo-950"><Brain className="h-5 w-5" />Train the mix<ChevronRight className="h-5 w-5" /></button>
        <p className="mt-4 text-center text-[10px] leading-5 text-white/28">These scores summarize Lumina gameplay only. They are not IQ scores, medical assessments, diagnoses, or measures of cognitive health.</p>
      </div>
      <BottomNav />
    </main>
  );
}
