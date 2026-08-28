import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Brain, ChevronRight, Flame, Grid2X2, Lightbulb, Shapes, Sparkles, Star, Trophy, Zap } from "lucide-react";
import AmbientBackground from "@/components/lumina/AmbientBackground";
import BottomNav from "@/components/lumina/BottomNav";
import ChallengeProgressRing from "@/components/lumina/ChallengeProgressRing";
import { usePlayer } from "@/context/PlayerContext";

const GAMES = [
  { key: "block", path: "/block", title: "Block Flow", desc: "Clear lines. Build flow.", Icon: Shapes, glow: "from-cyan-300/25 to-blue-500/5", icon: "from-cyan-300 to-blue-400" },
  { key: "2048", path: "/2048", title: "2048", desc: "Merge with intention.", Icon: Grid2X2, glow: "from-amber-300/25 to-rose-500/5", icon: "from-amber-300 to-rose-400" },
  { key: "memory", path: "/memory", title: "Memory Match", desc: "Find every pair.", Icon: Brain, glow: "from-emerald-300/25 to-cyan-500/5", icon: "from-emerald-300 to-cyan-400" },
  { key: "quiz", path: "/quiz", title: "Quiz Planet", desc: "Learn with every answer.", Icon: Lightbulb, glow: "from-fuchsia-300/25 to-violet-500/5", icon: "from-fuchsia-300 to-violet-400" },
];

function bestLabel(game, player) {
  if (game.key === "memory") return player.stats.memory.bestMoves ? `${player.stats.memory.bestMoves} moves` : "New";
  if (game.key === "2048") return player.stats["2048"].maxTile ? `Tile ${player.stats["2048"].maxTile}` : "New";
  const best = player.stats[game.key].best || 0;
  return best ? best.toLocaleString() : "New";
}

export default function Home() {
  const navigate = useNavigate();
  const { player, challenges, challengeSource, challengeLoading, level, levelXp, user, cloudState } = usePlayer();
  const completed = player.daily.completed.length;
  const nextChallenge = challenges.find((challenge) => !player.daily.completed.includes(challenge.id)) || challenges[0];

  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-5 pb-32 pt-[max(20px,env(safe-area-inset-top))]">
      <AmbientBackground />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-[18px] bg-gradient-to-br from-cyan-300 via-indigo-300 to-violet-400 text-xl font-black text-indigo-950 shadow-lg shadow-cyan-950/20">✦</div>
            <div><p className="text-[10px] font-black uppercase tracking-[.28em] text-cyan-100/55">Lumina</p><h1 className="text-lg font-black tracking-tight text-white">{user?.name ? `Hey, ${String(user.name).split(" ")[0]}` : "Puzzle Arcade"}</h1></div>
          </div>
          <button onClick={() => navigate("/profile")} className="premium-glass flex h-11 items-center gap-2 rounded-2xl px-3 text-xs font-black text-white"><Zap className="h-4 w-4 text-amber-300" />Lv {level}</button>
        </motion.header>

        <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .06 }} className="premium-glass premium-card relative mt-6 overflow-hidden rounded-[34px] p-5">
          <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-cyan-300/10 blur-3xl" />
          <div className="absolute -bottom-20 left-16 h-44 w-44 rounded-full bg-violet-400/10 blur-3xl" />
          <div className="relative flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.2em] text-cyan-100/65"><span className="ai-dot" />{challengeSource === "ai" ? "Lumina AI · Today" : challengeLoading ? "Preparing today’s deck" : "Smart daily deck"}</div>
              <h2 className="mt-3 text-[28px] font-black leading-[1.05] tracking-[-.035em] text-white">{challengeSource === "ai" ? <>AI created new<br />challenges for you.</> : <>New challenges<br />are ready for you.</>}</h2>
              <p className="mt-3 max-w-[245px] text-sm leading-5 text-white/55">Three quick runs, tuned around your recent play. {cloudState === "synced" ? "Your progress is synced." : "No account needed."}</p>
            </div>
            <ChallengeProgressRing completed={completed} total={3} />
          </div>

          <div className="relative mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-white/10 bg-black/10 p-3"><Flame className="h-4 w-4 text-orange-300" /><p className="mt-2 text-xl font-black text-white">{player.streak}</p><p className="text-[9px] font-bold uppercase tracking-wider text-white/35">Day streak</p></div>
            <div className="rounded-2xl border border-white/10 bg-black/10 p-3"><Star className="h-4 w-4 text-violet-300" /><p className="mt-2 text-xl font-black text-white">{player.lumens}</p><p className="text-[9px] font-bold uppercase tracking-wider text-white/35">Lumens</p></div>
            <div className="rounded-2xl border border-white/10 bg-black/10 p-3"><Trophy className="h-4 w-4 text-amber-300" /><p className="mt-2 text-xl font-black text-white">{player.unlocked.length}</p><p className="text-[9px] font-bold uppercase tracking-wider text-white/35">Badges</p></div>
          </div>

          <button onClick={() => navigate("/daily")} className="relative mt-4 flex min-h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-[20px] bg-white px-4 font-black text-indigo-950 shadow-xl shadow-black/20 transition active:scale-[.985]">
            <span className="shimmer-line absolute inset-y-0 w-1/3" />
            <Sparkles className="h-5 w-5" />{completed === 3 ? "See today’s victory" : completed ? "Continue today’s challenges" : "I’m ready — show me today’s 3"}<ChevronRight className="h-5 w-5" />
          </button>
          {nextChallenge && completed < 3 && <p className="mt-3 text-center text-[10px] font-semibold text-white/35">Up next: {nextChallenge.title}</p>}
        </motion.section>

        <section className="mt-6">
          <div className="flex items-end justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.22em] text-white/35">Arcade</p><h2 className="mt-1 text-xl font-black text-white">Choose your flow</h2></div><span className="text-[10px] font-semibold text-white/30">Best saves locally</span></div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {GAMES.map((game, index) => (
              <motion.button key={game.key} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .12 + index * .045 }} whileTap={{ scale: .975 }} onClick={() => navigate(game.path)} className="premium-glass premium-card relative min-h-[164px] overflow-hidden rounded-[28px] p-4 text-left">
                <div className={`absolute inset-0 bg-gradient-to-br ${game.glow}`} />
                <div className="relative">
                  <div className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${game.icon} text-indigo-950 shadow-lg`}><game.Icon className="h-6 w-6" /></div>
                  <h3 className="mt-5 text-lg font-black text-white">{game.title}</h3>
                  <p className="mt-1 text-xs text-white/45">{game.desc}</p>
                  <div className="mt-3 flex items-center justify-between"><span className="text-[9px] font-black uppercase tracking-wider text-white/30">Personal best</span><span className="text-xs font-black text-white/75">{bestLabel(game, player)}</span></div>
                </div>
              </motion.button>
            ))}
          </div>
        </section>

        <section className="premium-glass mt-5 rounded-[26px] p-4">
          <div className="flex items-center justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.18em] text-white/35">Level {level}</p><p className="mt-1 text-sm font-bold text-white">{levelXp.current.toLocaleString()} / {levelXp.needed.toLocaleString()} XP</p></div><span className="rounded-xl bg-cyan-300/10 px-2.5 py-1 text-[10px] font-black text-cyan-100">{levelXp.percent}%</span></div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-indigo-300 to-violet-400 transition-all duration-700" style={{ width: `${levelXp.percent}%` }} /></div>
        </section>
      </div>
      <BottomNav />
    </main>
  );
}
