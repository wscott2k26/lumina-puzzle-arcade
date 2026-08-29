import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Accessibility, Activity, BookOpen, Brain, Calculator, ChevronRight, Flame, Grid2X2, LayoutGrid, Lightbulb, Shapes, Sparkles, Star, Target, Trophy, Zap } from "lucide-react";
import AmbientBackground from "@/components/lumina/AmbientBackground";
import BottomNav from "@/components/lumina/BottomNav";
import ChallengeProgressRing from "@/components/lumina/ChallengeProgressRing";
import { usePlayer } from "@/context/PlayerContext";

const GAMES = [
  { key: "focus", path: "/focus", title: "Color Focus", desc: "Ignore the word. Read the color.", Icon: Target, glow: "from-[#5B8CFF]/35 via-[#8C7CFF]/16 to-transparent", icon: "from-[#7CB8FF] to-[#6DE1E2]" },
  { key: "speed", path: "/speed", title: "Quick Tap", desc: "React when the signal turns green.", Icon: Zap, glow: "from-[#FFD76A]/32 via-[#FF9C7A]/14 to-transparent", icon: "from-[#FFE08A] to-[#FF9C7A]" },
  { key: "memory", path: "/memory", title: "Memory Match", desc: "Find every pair with fewer moves.", Icon: Brain, glow: "from-[#8CE6C3]/32 via-[#63E6E2]/14 to-transparent", icon: "from-[#A8F0CF] to-[#63E6E2]" },
  { key: "tiles", path: "/tiles", title: "Tile Calm", desc: "Large tiles. No timer. Pure flow.", Icon: LayoutGrid, glow: "from-[#78E6D4]/30 via-[#8CE6C3]/14 to-transparent", icon: "from-[#91EBD9] to-[#8CE6C3]" },
  { key: "math", path: "/math", title: "Math Sprint", desc: "Fast mental math without the clutter.", Icon: Calculator, glow: "from-[#B79CFF]/34 via-[#7F8CFF]/15 to-transparent", icon: "from-[#C6B3FF] to-[#7F8CFF]" },
  { key: "word", path: "/word", title: "Word Spark", desc: "Unscramble words from smart clues.", Icon: BookOpen, glow: "from-[#FF8FC8]/33 via-[#C88CFF]/14 to-transparent", icon: "from-[#FFB0D8] to-[#C88CFF]" },
  { key: "block", path: "/block", title: "Block Flow", desc: "Clear lines. Build logic and flow.", Icon: Shapes, glow: "from-[#63E6E2]/30 via-[#5B8CFF]/14 to-transparent", icon: "from-[#7DE9E4] to-[#76A8FF]" },
  { key: "2048", path: "/2048", title: "2048", desc: "Merge with intention and planning.", Icon: Grid2X2, glow: "from-[#FFCB78]/32 via-[#FF8F8F]/14 to-transparent", icon: "from-[#FFD996] to-[#FF9696]" },
  { key: "quiz", path: "/quiz", title: "Quiz Planet", desc: "Knowledge rounds across eight topics.", Icon: Lightbulb, glow: "from-[#D18CFF]/32 via-[#FF8FC8]/14 to-transparent", icon: "from-[#D9A7FF] to-[#FF9BCB]" },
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
  const { player, challenges, challengeSource, challengeLoading, level, levelXp, user, cloudState, skillScores } = usePlayer();
  const completed = player.daily.completed.length;
  const total = challenges.length || 5;
  const nextChallenge = challenges.find((challenge) => !player.daily.completed.includes(challenge.id)) || challenges[0];
  const balance = Math.round(Object.values(skillScores).reduce((sum, value) => sum + value, 0) / Math.max(1, Object.values(skillScores).length));

  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-5 pb-32 pt-[max(20px,env(safe-area-inset-top))]">
      <AmbientBackground />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-[19px] border border-white/25 bg-gradient-to-br from-[#7CB8FF] via-[#B79CFF] to-[#FF8FC8] text-xl font-black text-white shadow-[0_14px_32px_rgba(91,140,255,.28)]">✦</div>
            <div><p className="text-[10px] font-black uppercase tracking-[.28em] text-[#8FF0E8]/70">Lumina</p><h1 className="text-lg font-black tracking-tight text-white">{user?.name ? `Hey, ${String(user.name).split(" ")[0]}` : "Brain Games"}</h1></div>
          </div>
          <button onClick={() => navigate("/profile")} className="premium-glass flex h-11 items-center gap-2 rounded-2xl px-3 text-xs font-black text-white"><Zap className="h-4 w-4 text-[#FFE08A]" />Lv {level}</button>
        </motion.header>

        <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .06 }} className="premium-glass premium-card lumina-hero relative mt-6 overflow-hidden rounded-[34px] p-5">
          <div className="absolute -right-12 -top-14 h-44 w-44 rounded-full bg-[#63E6E2]/14 blur-3xl" />
          <div className="absolute -bottom-20 left-10 h-48 w-48 rounded-full bg-[#FF8FC8]/14 blur-3xl" />
          <div className="relative flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.2em] text-[#BDF7F1]/75"><span className="ai-dot" />{challengeSource === "ai" ? "Lumina AI · Today" : challengeLoading ? "Tuning today’s workout" : "Smart daily workout"}</div>
              <h2 className="mt-3 text-[29px] font-black leading-[1.03] tracking-[-.04em] text-white">Your 5-minute<br />brain workout.</h2>
              <p className="mt-3 max-w-[245px] text-sm leading-5 text-white/62">Five short games, balanced around your recent performance. {cloudState === "synced" ? "Progress is synced." : "Guest play works offline."}</p>
            </div>
            <ChallengeProgressRing completed={completed} total={total} />
          </div>

          <div className="relative mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-white/12 bg-white/[.055] p-3"><Flame className="h-4 w-4 text-[#FFB07A]" /><p className="mt-2 text-xl font-black text-white">{player.streak}</p><p className="text-[9px] font-bold uppercase tracking-wider text-white/42">Day streak</p></div>
            <div className="rounded-2xl border border-white/12 bg-white/[.055] p-3"><Activity className="h-4 w-4 text-[#78E6D4]" /><p className="mt-2 text-xl font-black text-white">{balance}</p><p className="text-[9px] font-bold uppercase tracking-wider text-white/42">Balance</p></div>
            <div className="rounded-2xl border border-white/12 bg-white/[.055] p-3"><Star className="h-4 w-4 text-[#D1B7FF]" /><p className="mt-2 text-xl font-black text-white">{player.lumens}</p><p className="text-[9px] font-bold uppercase tracking-wider text-white/42">Lumens</p></div>
          </div>

          <button onClick={() => navigate("/daily")} className="relative mt-4 flex min-h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-[20px] bg-gradient-to-r from-[#F9FBFF] via-[#EEF4FF] to-[#FFF7E7] px-4 font-black text-[#1A2050] shadow-[0_18px_42px_rgba(7,8,30,.28)] transition active:scale-[.985]">
            <span className="shimmer-line absolute inset-y-0 w-1/3" />
            <Sparkles className="h-5 w-5" />{completed >= total ? "See today’s victory" : completed ? "Continue brain workout" : "Start today’s workout"}<ChevronRight className="h-5 w-5" />
          </button>
          {nextChallenge && completed < total && <p className="mt-3 text-center text-[10px] font-semibold text-white/42">Up next: {nextChallenge.title}</p>}
        </motion.section>

        <button onClick={() => navigate("/insights")} className="premium-glass premium-card mt-4 flex w-full items-center gap-4 rounded-[26px] p-4 text-left">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#B79CFF] via-[#8FB7FF] to-[#63E6E2] text-[#17183F] shadow-[0_12px_28px_rgba(126,140,255,.2)]"><Brain className="h-6 w-6" /></div>
          <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><span className="ai-dot" /><p className="text-[10px] font-black uppercase tracking-[.18em] text-[#BDF7F1]/65">Lumina insights</p></div><p className="mt-1 text-sm font-black text-white">See your strongest area and next focus</p></div>
          <ChevronRight className="h-5 w-5 text-white/30" />
        </button>

        {player.settings?.comfortMode && <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#8CE6C3]/20 bg-[#8CE6C3]/[.08] px-4 py-3 text-xs font-bold text-[#BDF5DB]"><Accessibility className="h-4 w-4" />Comfort Mode is on — larger controls and calmer pacing.</div>}

        <section className="mt-6">
          <div className="flex items-end justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.22em] text-white/38">Training library</p><h2 className="mt-1 text-xl font-black text-white">Choose your flow</h2></div><button onClick={() => navigate("/leaderboard")} className="flex min-h-11 items-center gap-1 rounded-xl px-2 text-[10px] font-black text-[#FFE08A]"><Trophy className="h-3.5 w-3.5" />Ranks</button></div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {GAMES.map((game, index) => (
              <motion.button key={game.key} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .12 + index * .035 }} whileTap={{ scale: .975 }} onClick={() => navigate(game.path)} className="premium-glass premium-card game-premium-card relative min-h-[166px] overflow-hidden rounded-[28px] p-4 text-left">
                <div className={`absolute inset-0 bg-gradient-to-br ${game.glow}`} />
                <div className="relative">
                  <div className={`grid h-12 w-12 place-items-center rounded-[17px] border border-white/20 bg-gradient-to-br ${game.icon} text-[#16183C] shadow-[0_12px_28px_rgba(9,10,34,.24)]`}><game.Icon className="h-6 w-6" /></div>
                  <h3 className="mt-5 text-lg font-black text-white">{game.title}</h3>
                  <p className="mt-1 min-h-8 text-xs leading-4 text-white/50">{game.desc}</p>
                  <div className="mt-3 flex items-center justify-between gap-2"><span className="text-[9px] font-black uppercase tracking-wider text-white/34">Best</span><span className="truncate text-xs font-black text-white/82">{bestLabel(game, player)}</span></div>
                </div>
              </motion.button>
            ))}
          </div>
        </section>

        <section className="premium-glass mt-5 rounded-[26px] p-4">
          <div className="flex items-center justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.18em] text-white/38">Level {level}</p><p className="mt-1 text-sm font-bold text-white">{levelXp.current.toLocaleString()} / {levelXp.needed.toLocaleString()} XP</p></div><span className="rounded-xl bg-[#63E6E2]/10 px-2.5 py-1 text-[10px] font-black text-[#BDF7F1]">{levelXp.percent}%</span></div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-gradient-to-r from-[#63E6E2] via-[#7F8CFF] to-[#FF8FC8] transition-all duration-700" style={{ width: `${levelXp.percent}%` }} /></div>
        </section>
      </div>
      <BottomNav />
    </main>
  );
}
