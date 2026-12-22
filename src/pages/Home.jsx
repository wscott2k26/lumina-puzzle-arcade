import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Accessibility, Activity, Brain, ChevronRight, Flame, Shield, Sparkles, Star, Trophy, Zap } from "lucide-react";
import AmbientBackground from "@/components/lumina/AmbientBackground";
import BottomNav from "@/components/lumina/BottomNav";
import ChallengeProgressRing from "@/components/lumina/ChallengeProgressRing";
import GameAvatar from "@/components/lumina/GameAvatar";
import LeaderboardTeaser from "@/components/lumina/LeaderboardTeaser";
import SignInCard from "@/components/lumina/SignInCard";
import { usePlayer } from "@/context/PlayerContext";
import { gameTheme } from "@/lib/gameThemes";
import { gameLevelFor, workoutDayCount, workoutTierFor } from "@/lib/playerProgress";

const GAMES = [
  { key: "focus", path: "/focus", title: "Color Focus", desc: "Ignore the word. Read the color." },
  { key: "speed", path: "/speed", title: "Quick Tap", desc: "React when the signal turns green." },
  { key: "memory", path: "/memory", title: "Memory Match", desc: "Find every pair with fewer moves." },
  { key: "tiles", path: "/tiles", title: "Tile Calm", desc: "Stained-glass gardens. New puzzles each level." },
  { key: "math", path: "/math", title: "Math Sprint", desc: "Fast mental math without the clutter." },
  { key: "word", path: "/word", title: "Word Spark", desc: "Unscramble words from smart clues." },
  { key: "block", path: "/block", title: "Block Flow", desc: "Clear lines. Build logic and flow." },
  { key: "2048", path: "/2048", title: "2048", desc: "Merge with intention and planning." },
  { key: "quiz", path: "/quiz", title: "Quiz Planet", desc: "Knowledge rounds across eight topics." },
];

function bestLabel(game, player) {
  const stat = player.stats[game.key] || {};
  if (game.key === "memory") return stat.bestMoves ? `${stat.bestMoves} moves` : "New";
  if (game.key === "2048") return stat.maxTile ? `Tile ${stat.maxTile}` : "New";
  if (game.key === "speed") return stat.bestMs ? `${stat.bestMs} ms` : "New";
  if (game.key === "tiles") return stat.level ? `Level ${stat.level}` : "New";
  return stat.best ? Number(stat.best).toLocaleString() : "New";
}

export default function Home() {
  const navigate = useNavigate();
  const { player, challenges, challengeSource, challengeLoading, level, levelXp, user, cloudState, skillScores, shields, streakAtRiskNow, day2BonusActive } = usePlayer();
  const completed = player.daily.completed.length;
  const total = challenges.length || 5;
  const workoutTier = workoutTierFor(player);
  const workoutDay = Math.max(1, workoutDayCount(player));
  const nextChallenge = challenges.find((challenge) => !player.daily.completed.includes(challenge.id)) || challenges[0];
  const balance = Math.round(Object.values(skillScores).reduce((sum, value) => sum + value, 0) / Math.max(1, Object.values(skillScores).length));

  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-5 pb-32 pt-[max(20px,env(safe-area-inset-top))]">
      <AmbientBackground />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-[18px] bg-gradient-to-br from-[#03bffc] via-[#024fc0] to-[#7c3aed] text-lg font-black text-white shadow-[0_14px_32px_rgba(2,79,192,.35)]">L</div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[.28em] text-[#86d3ed]/80">Lumina</p>
              <h1 className="text-lg font-black tracking-tight text-white">{user?.name ? `Hey, ${String(user.name).split(" ")[0]}` : "Today’s workout"}</h1>
            </div>
          </div>
          <button onClick={() => navigate("/profile")} className="premium-glass flex h-11 items-center gap-2 rounded-2xl px-3 text-xs font-black text-white"><Zap className="h-4 w-4 text-[#03bffc]" />Lv {level}</button>
        </motion.header>

        <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .06 }} className="premium-glass lumina-hero relative mt-6 overflow-hidden rounded-[32px] p-5">
          <div className="relative flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.2em] text-white/80"><span className="ai-dot" />{challengeSource === "ai" ? "Personalized · Today" : challengeLoading ? "Building today’s workout" : "Daily brain workout"}</div>
              <h2 className="mt-3 text-[30px] font-black leading-[1.02] tracking-[-.04em] text-white">Train for<br />five minutes.</h2>
              <p className="mt-3 max-w-[250px] text-sm leading-5 text-white/78">One focused session. Five games. {cloudState === "synced" ? "Progress is synced." : "Guest play works offline."}</p>
            </div>
            <ChallengeProgressRing completed={completed} total={total} />
          </div>

          {nextChallenge && (
            <div className="relative mt-5 flex items-center gap-3">
              <GameAvatar kind={nextChallenge.game} size={64} />
              <div className="min-w-0">
                <p className="text-[9px] font-black uppercase tracking-[.2em] text-white/60">Today's coach</p>
                <p className="truncate text-sm font-black text-white">{nextChallenge.title}</p>
                <p className="text-[11px] font-semibold text-white/65">Your {gameTheme(nextChallenge.game).skill.toLowerCase()} mascot is warmed up and waiting.</p>
              </div>
            </div>
          )}

          <div className="relative mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-white/12 bg-black/15 p-3"><Flame className="h-4 w-4 text-[#fb7185]" /><p className="tnum mt-2 font-display text-xl font-black text-white">{player.streak}</p><p className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-white/55">Day streak<Shield className="h-3 w-3 text-[#86d3ed]" /><span className="tnum text-[#86d3ed]">×{shields}</span></p></div>
            <div className="rounded-2xl border border-white/12 bg-black/15 p-3"><Activity className="h-4 w-4 text-[#03bffc]" /><p className="tnum mt-2 font-display text-xl font-black text-white">{balance}</p><p className="text-[9px] font-bold uppercase tracking-wider text-white/55">Balance</p></div>
            <div className="rounded-2xl border border-white/12 bg-black/15 p-3"><Star className="h-4 w-4 text-[#fbbf24]" /><p className="tnum mt-2 font-display text-xl font-black text-white">{player.lumens}</p><p className="text-[9px] font-bold uppercase tracking-wider text-white/55">Lumens</p></div>
          </div>

          <button onClick={() => navigate("/daily")} className="relative mt-4 flex min-h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-[20px] bg-white px-4 font-black text-[#024fc0] shadow-[0_18px_42px_rgba(2,16,40,.28)] transition active:scale-[.985]">
            <span className="shimmer-line absolute inset-y-0 w-1/3" />
            <Sparkles className="h-5 w-5" />{completed >= total ? "See today’s victory" : completed ? "Continue workout" : "Start today’s workout"}<ChevronRight className="h-5 w-5" />
          </button>
          {nextChallenge && completed < total && <p className="mt-3 text-center text-[10px] font-semibold text-white/70">Up next: {nextChallenge.title}</p>}
          <p className="mt-3 text-center text-[10px] font-black uppercase tracking-[.18em] text-white/40">Day {workoutDay} · Tier {workoutTier} challenges</p>
        </motion.section>

        <SignInCard variant="home" />

        {streakAtRiskNow && (
          <button onClick={() => navigate("/daily")} className="mt-4 flex w-full items-center gap-3 rounded-[24px] border border-amber-300/25 bg-amber-400/10 p-4 text-left">
            <Flame className="h-6 w-6 shrink-0 text-amber-300" />
            <span className="min-w-0 flex-1 text-sm font-bold leading-5 text-amber-50">Your {player.streak}-day streak is on the line tonight. One quick game keeps it alive{shields > 0 ? " — and a Streak Shield has your back if today slips away." : "."}</span>
            <ChevronRight className="h-5 w-5 shrink-0 text-amber-200/60" />
          </button>
        )}

        {day2BonusActive && completed < total && (
          <div className="mt-4 flex items-center gap-3 rounded-[24px] border border-[#03bffc]/25 bg-[#024fc0]/15 p-4">
            <Sparkles className="h-6 w-6 shrink-0 text-[#03bffc]" />
            <p className="text-sm font-bold leading-5 text-white/85">Day-2 bonus is live: finish today's workout and the reward pays <span className="text-white">double Lumens</span>.</p>
          </div>
        )}

        <button onClick={() => navigate("/insights")} className="premium-glass mt-4 flex w-full items-center gap-4 rounded-[24px] p-4 text-left">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#7c3aed] to-[#03bffc] text-white"><Brain className="h-6 w-6" /></div>
          <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><span className="ai-dot" /><p className="text-[10px] font-black uppercase tracking-[.18em] text-[#86d3ed]/80">Insights</p></div><p className="mt-1 text-sm font-black text-white">Strongest skill and next focus</p></div>
          <ChevronRight className="h-5 w-5 text-white/30" />
        </button>

        <LeaderboardTeaser />

        {player.settings?.comfortMode && <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#86d3ed]/20 bg-[#024fc0]/20 px-4 py-3 text-xs font-bold text-[#86d3ed]"><Accessibility className="h-4 w-4" />Comfort Mode is on — larger controls and calmer pacing.</div>}

        <button onClick={() => navigate("/lab")} className="skill-world world-memory mt-4 flex w-full items-center gap-4 rounded-[24px] p-4 text-left">
          <div className="relative z-10"><GameAvatar kind="memory" size={48} /></div>
          <div className="relative z-10 min-w-0 flex-1"><p className="text-[10px] font-black uppercase tracking-[.18em] text-white/70">Skill lab</p><p className="mt-1 text-sm font-black text-white">108 micro games · a new drill every day</p></div>
          <ChevronRight className="relative z-10 h-5 w-5 text-white/70" />
        </button>

        <section className="mt-6">
          <div className="flex items-end justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.22em] text-white/38">Training library</p><h2 className="mt-1 text-xl font-black text-white">Choose a skill</h2></div><button onClick={() => navigate("/leaderboard")} className="flex min-h-11 items-center gap-1 rounded-xl px-2 text-[10px] font-black text-[#86d3ed]"><Trophy className="h-3.5 w-3.5" />Ranks</button></div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {GAMES.map((game, index) => {
              const theme = gameTheme(game.key);
              return (
                <motion.button key={game.key} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .12 + index * .035 }} whileTap={{ scale: .975 }} onClick={() => navigate(game.path)} className={`skill-world ${theme.world} relative min-h-[176px] rounded-[24px] p-4 text-left`}>
                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-2">
                      <GameAvatar kind={game.key} size={56} />
                      <span className="flex flex-col items-end gap-1.5">
                        <span className="skill-chip">{theme.skill}</span>
                        <span className="tnum rounded-full border border-white/25 bg-black/25 px-2 py-0.5 font-display text-[10px] font-bold text-white">Lv {gameLevelFor(player, game.key)}</span>
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-black text-white">{game.title}</h3>
                    <p className="mt-1 min-h-8 text-xs leading-4 text-white/72">{game.desc}</p>
                    <div className="mt-3 flex items-center justify-between gap-2"><span className="text-[9px] font-black uppercase tracking-wider text-white/50">Best</span><span className="truncate text-xs font-black text-white">{bestLabel(game, player)}</span></div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>

        <section className="premium-glass mt-5 rounded-[24px] p-4">
          <div className="flex items-center justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.18em] text-white/38">Level {level}</p><p className="mt-1 text-sm font-bold text-white">{levelXp.current.toLocaleString()} / {levelXp.needed.toLocaleString()} XP</p></div><span className="rounded-xl bg-[#024fc0]/40 px-2.5 py-1 text-[10px] font-black text-[#86d3ed]">{levelXp.percent}%</span></div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-gradient-to-r from-[#e11d48] via-[#024fc0] to-[#03bffc] transition-all duration-700" style={{ width: `${levelXp.percent}%` }} /></div>
        </section>
      </div>
      <BottomNav />
    </main>
  );
}
