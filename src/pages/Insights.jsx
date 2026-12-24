import { useEffect, useMemo, useState } from "react";
import { Brain, ChevronRight, Crown, Lock, Sparkles, Target, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AmbientBackground from "@/components/lumina/AmbientBackground";
import BottomNav from "@/components/lumina/BottomNav";
import { usePlayer } from "@/context/PlayerContext";
import { SKILL_THEMES } from "@/lib/gameThemes";
import { addDaysKey, buildLocalInsights, GAME_META, mondayKey, SKILL_META, todayKey, weakestSkills } from "@/lib/playerProgress";

const SKILL_PLAY_GAMES = {
  memory: ["memory", "tiles"],
  focus: ["focus"],
  speed: ["speed"],
  math: ["math"],
  logic: ["block", "2048"],
  words: ["word", "quiz"],
};

function bestLabel(game, stat = {}) {
  if (game === "memory") return stat.bestMoves ? `${stat.bestMoves} moves` : "—";
  if (game === "2048") return stat.maxTile ? `${stat.maxTile} tile` : "—";
  if (game === "speed") return stat.bestMs ? `${stat.bestMs} ms` : "—";
  if (game === "tiles") return stat.level ? `Level ${stat.level}` : "—";
  return stat.best ? Number(stat.best).toLocaleString() : "—";
}

// Active days per week for the last `count` weeks (current week last).
// Built only from the activity dates the app already records.
function weekBuckets(player, count = 8) {
  const thisMonday = mondayKey(todayKey());
  const active = new Set(player.activeDates || []);
  const buckets = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const start = addDaysKey(thisMonday, -7 * i);
    let days = 0;
    for (let d = 0; d < 7; d += 1) if (active.has(addDaysKey(start, d))) days += 1;
    buckets.push({ start, days, current: i === 0 });
  }
  return buckets;
}

function AdvancedInsights({ player, skillScores, level }) {
  const buckets = useMemo(() => weekBuckets(player), [player]);
  const thisWeek = buckets[buckets.length - 1];
  const activeThisWeek = thisWeek?.days || 0;
  const totalActive = (player.activeDates || []).length;
  const maxDays = Math.max(1, ...buckets.map((bucket) => bucket.days));
  return (
    <section className="mt-5">
      <div className="flex items-end justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-white/30">Advanced insights</p><h2 className="mt-1 text-xl font-black text-white">Your last 8 weeks</h2></div><span className="flex items-center gap-1 text-[10px] font-black text-[#fbbf24]"><Crown className="h-3.5 w-3.5" />Premium</span></div>

      <div className="premium-glass mt-3 rounded-[28px] p-5">
        <div className="flex h-28 items-end gap-2">
          {buckets.map((bucket) => (
            <div key={bucket.start} className="flex flex-1 flex-col items-center gap-2">
              <div className={`w-full rounded-t-lg ${bucket.current ? "bg-gradient-to-t from-[#024fc0] to-[#03bffc]" : "bg-white/20"}`} style={{ height: `${Math.max(6, (bucket.days / maxDays) * 100)}%` }} />
              <span className={`text-[9px] font-black ${bucket.current ? "text-white" : "text-white/30"}`}>{bucket.days}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-center text-[10px] font-bold text-white/35">Active days per week · {totalActive} active days on record</p>
      </div>

      <div className="premium-glass mt-3 rounded-[28px] p-5">
        <p className="text-[10px] font-black uppercase tracking-[.2em] text-white/30">Weekly report card</p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-black/15 p-3"><p className="tnum text-xl font-black text-white">{activeThisWeek}/7</p><p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-white/45">Days trained</p></div>
          <div className="rounded-2xl bg-black/15 p-3"><p className="tnum text-xl font-black text-white">{player.streak}</p><p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-white/45">Day streak</p></div>
          <div className="rounded-2xl bg-black/15 p-3"><p className="tnum text-xl font-black text-white">{level}</p><p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-white/45">Level</p></div>
        </div>
        <p className="mt-3 text-xs leading-5 text-white/55">{activeThisWeek >= 5 ? "A strong week — consistency like this is what moves the scores." : activeThisWeek >= 2 ? "A steady week. One or two more short sessions would round it out." : "A light week so far. Even one five-minute session today keeps the rhythm."}</p>
      </div>

      <div className="premium-glass mt-3 rounded-[28px] p-5">
        <p className="text-[10px] font-black uppercase tracking-[.2em] text-white/30">Skill detail</p>
        <div className="mt-3 space-y-3">
          {SKILL_META.map((skill) => {
            const plays = (SKILL_PLAY_GAMES[skill.key] || []).reduce((sum, game) => sum + Number(player.stats?.[game]?.plays || 0), 0);
            return (
              <div key={skill.key} className="flex items-center justify-between gap-3">
                <span className="text-xs font-black text-white/70">{skill.label}</span>
                <span className="text-[11px] font-bold text-white/40"><span className="tnum text-white/80">{plays}</span> plays · index <span className="tnum text-white/80">{skillScores[skill.key] || 0}</span></span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="premium-glass mt-3 rounded-[28px] p-5">
        <p className="text-[10px] font-black uppercase tracking-[.2em] text-white/30">Record book</p>
        <div className="mt-3 space-y-2">
          {Object.keys(GAME_META).map((game) => (
            <div key={game} className="flex items-center justify-between gap-3 border-b border-white/[.05] pb-2 last:border-0 last:pb-0">
              <span className="text-xs font-black text-white/70">{GAME_META[game].name}</span>
              <span className="text-[11px] font-bold text-white/40">best <span className="tnum text-white/85">{bestLabel(game, player.stats?.[game])}</span> · <span className="tnum">{player.stats?.[game]?.plays || 0}</span> plays</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function LockedAdvancedInsights({ onUnlock }) {
  return (
    <section className="mt-5">
      <div className="flex items-end justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-white/30">Advanced insights</p><h2 className="mt-1 text-xl font-black text-white">Your last 8 weeks</h2></div><span className="flex items-center gap-1 text-[10px] font-black text-white/35"><Lock className="h-3.5 w-3.5" />Premium</span></div>
      <button onClick={onUnlock} className="premium-glass mt-3 block w-full rounded-[28px] p-5 text-left">
        <p className="text-sm leading-6 text-white/70">Premium turns this page into your training history: an 8-week activity chart, a weekly report card, per-skill detail, and your full record book.</p>
        <p className="mt-3 flex items-center gap-1 text-xs font-black text-[#86d3ed]">See Premium <ChevronRight className="h-4 w-4" /></p>
      </button>
    </section>
  );
}

function cacheKey(player) {
  return `lumina-insights-${todayKey()}-${Math.min(9999, Number(player.totalGames || 0))}`;
}

export default function Insights() {
  const navigate = useNavigate();
  const { player, skillScores, user, isPremium, level } = usePlayer();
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
    fetch("/api/insights", {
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
        <header><p className="text-[10px] font-black uppercase tracking-[.24em] text-[#86d3ed]/70">Performance insights</p><h1 className="mt-1 text-3xl font-black tracking-tight text-white">Your training spectrum</h1><p className="mt-2 text-sm leading-5 text-white/40">Six game-performance areas, one simple view.</p></header>

        <section className="premium-glass lumina-hero relative mt-5 overflow-hidden rounded-[28px] p-5">
          <div className="relative">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.2em] text-white/80"><span className="ai-dot" />{loading ? "Reviewing your recent play" : source === "ai" ? "Personalized insight" : "Smart insight"}</div>
            <h2 className="mt-3 text-2xl font-black leading-tight text-white">{insight.headline}</h2>
            <p className="mt-3 text-sm leading-6 text-white/75">{insight.summary}</p>
            <div className="mt-4 space-y-2">
              {insight.notes.slice(0, 3).map((note) => <div key={note} className="flex gap-3 rounded-2xl border border-white/12 bg-black/15 p-3"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#03bffc]" /><p className="text-xs leading-5 text-white/75">{note}</p></div>)}
            </div>
          </div>
        </section>

        <section className="mt-5">
          <div className="flex items-end justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-white/30">Game performance</p><h2 className="mt-1 text-xl font-black text-white">Skill balance</h2></div><span className="text-[10px] font-bold text-white/30">0–100 index</span></div>
          <div className="premium-glass mt-3 space-y-4 rounded-[28px] p-5">
            {SKILL_META.map((skill) => {
              const value = skillScores[skill.key] || 0;
              const theme = SKILL_THEMES[skill.key] || SKILL_THEMES.focus;
              return <div key={skill.key}><div className="flex items-center justify-between"><span className="text-xs font-black text-white/70">{skill.label}</span><span className="text-xs font-black text-white">{value}</span></div><div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/[.07]"><div className="h-full rounded-full transition-all duration-700" style={{ width: `${value}%`, background: `linear-gradient(90deg, ${theme.from}, ${theme.to})` }} /></div></div>;
            })}
          </div>
        </section>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <section className="premium-glass rounded-[24px] p-4"><TrendingUp className="h-5 w-5 text-emerald-200" /><p className="mt-4 text-[10px] font-black uppercase tracking-wider text-white/30">Leading</p><p className="mt-1 text-xl font-black text-white">{strongest.label}</p><p className="mt-1 text-xs text-white/40">{strongest.score}/100</p></section>
          <section className="premium-glass rounded-[24px] p-4"><Target className="h-5 w-5 text-amber-200" /><p className="mt-4 text-[10px] font-black uppercase tracking-wider text-white/30">Next focus</p><p className="mt-1 text-xl font-black text-white">{nextFocus.label}</p><p className="mt-1 text-xs text-white/40">Balanced into daily training</p></section>
        </div>

        {isPremium
          ? <AdvancedInsights player={player} skillScores={skillScores} level={level} />
          : <LockedAdvancedInsights onUnlock={() => navigate("/premium")} />}

        <button onClick={() => navigate("/daily")} className="mt-4 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-white font-black text-[#024fc0]"><Brain className="h-5 w-5" />Train the mix<ChevronRight className="h-5 w-5" /></button>
        <p className="mt-4 text-center text-[10px] leading-5 text-white/28">These scores summarize Lumina gameplay only. They are not IQ scores, medical assessments, diagnoses, or measures of cognitive health.</p>
      </div>
      <BottomNav />
    </main>
  );
}
