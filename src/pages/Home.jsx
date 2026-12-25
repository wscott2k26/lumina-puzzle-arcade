import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Accessibility, Activity, Brain, ChevronRight, Flame, Sparkles, Trophy, Zap } from "lucide-react";
import BottomNav from "@/components/lumina/BottomNav";
import GardenRoom from "@/components/lumina/GardenRoom";
import ChallengeProgressRing from "@/components/lumina/ChallengeProgressRing";
import GameAvatar from "@/components/lumina/GameAvatar";
import LeaderboardTeaser from "@/components/lumina/LeaderboardTeaser";
import ObjectCounters from "@/components/lumina/ObjectCounters";
import RoomEvents from "@/components/lumina/RoomEvents";
import SceneHeader from "@/components/lumina/SceneHeader";
import SignInCard from "@/components/lumina/SignInCard";
import StartSlab from "@/components/lumina/StartSlab";
import { usePlayer } from "@/context/PlayerContext";
import { gameTheme } from "@/lib/gameThemes";
import { GAME_META, gameLevelFor, workoutDayCount, workoutTierFor } from "@/lib/playerProgress";
import { speakStart } from "@/lib/mascotVoice";

const GAMES = [
  { key: "focus", path: "/focus", title: "Color Focus", desc: "Ignore the word. Read the color." },
  { key: "speed", path: "/speed", title: "Quick Tap", desc: "React when the signal turns green." },
  { key: "memory", path: "/memory", title: "Memory Match", desc: "Find every pair with fewer moves." },
  { key: "tiles", path: "/tiles", title: "Tile Calm", desc: "Stained-glass gardens. New puzzles each level." },
  { key: "math", path: "/math", title: "Math Sprint", desc: "Fast mental math without the clutter." },
  { key: "word", path: "/word", title: "Word Spark", desc: "Unscramble words from smart clues." },
  { key: "block", path: "/block", title: "Block Flow", desc: "Clear lines. Build logic and flow." },
  { key: "2048", path: "/2048", title: "2048", desc: "Merge with intention and planning." },
  { key: "quiz", path: "/quiz", title: "Quiz Planet", desc: "Knowledge rounds across ten topics." },
  { key: "eyes", path: "/eyes", title: "Sharp Eyes", desc: "Spot every difference in six living worlds." },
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
  const { player, challenges, challengeSource, challengeLoading, level, levelXp, user, cloudState, skillScores, shields, streakAtRiskNow, day2BonusActive, coachKind } = usePlayer();
  const completed = player.daily.completed.length;
  const total = challenges.length || 5;
  const workoutTier = workoutTierFor(player);
  const workoutDay = Math.max(1, workoutDayCount(player));
  const nextChallenge = challenges.find((challenge) => !player.daily.completed.includes(challenge.id)) || challenges[0];
  const balance = Math.round(Object.values(skillScores).reduce((sum, value) => sum + value, 0) / Math.max(1, Object.values(skillScores).length));

  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-5 pb-32 pt-[max(20px,env(safe-area-inset-top))]">
      <GardenRoom />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="grid h-11 w-11 place-items-center rounded-[16px] bg-gradient-to-br from-[#03bffc] via-[#024fc0] to-[#7c3aed] text-base font-black text-white shadow-[0_14px_32px_rgba(2,79,192,.35)]">L</div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[.28em] text-[#86d3ed]/80">Lumina</p>
              <p className="text-[13px] font-black leading-tight text-white">{user?.name ? `Hey, ${String(user.name).split(" ")[0]}` : "The night garden"}</p>
            </div>
          </div>
          <ObjectCounters xp={player.xp} lumens={player.lumens} />
        </motion.header>

        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .06 }} className="mt-5">
          <SceneHeader
            kicker={challengeSource === "ai" ? "Personalized · Today" : challengeLoading ? "Building today’s workout" : "Daily Brain Workout"}
            title="Train for five minutes."
            right={<ChallengeProgressRing completed={completed} total={total} size={64} />}
          >
            <div className="flex items-center justify-around text-center">
              <span className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-[#fb923c]" />
                <span className="tnum font-display text-lg font-black leading-none text-white">{player.streak}</span>
                <span className="text-left text-[8.5px] font-black uppercase leading-tight tracking-[.12em] text-white/65">Day streak<br /><span className="text-[#a8e063]">Shields ×{shields}</span></span>
              </span>
              <span className="h-8 w-px bg-white/12" aria-hidden="true" />
              <span className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-[#03bffc]" />
                <span className="tnum font-display text-lg font-black leading-none text-white">{balance}</span>
                <span className="text-left text-[8.5px] font-black uppercase leading-tight tracking-[.12em] text-white/65">Skill<br />balance</span>
              </span>
              <span className="h-8 w-px bg-white/12" aria-hidden="true" />
              <span className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-[#fbbf24]" />
                <span className="tnum font-display text-lg font-black leading-none text-white">{level}</span>
                <span className="text-left text-[8.5px] font-black uppercase leading-tight tracking-[.12em] text-white/65">Brain<br />level</span>
              </span>
            </div>
          </SceneHeader>
        </motion.div>

        {nextChallenge && (
          <div className="premium-glass mt-4 flex items-center gap-3 rounded-[24px] p-3.5">
            <div className="medal-ring shrink-0" style={{ width: 58, height: 58 }}>
              <div className="medal-core grid h-full w-full place-items-center" style={{ background: `radial-gradient(circle at 32% 26%, ${gameTheme(nextChallenge.game).to}, ${gameTheme(nextChallenge.game).from} 78%)` }}>
                <GameAvatar kind={coachKind || nextChallenge.game} size={50} />
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-black uppercase tracking-[.2em] text-white/55">{coachKind ? "Your coach" : "Today's coach"}</p>
              <p className="truncate text-sm font-black text-white">{nextChallenge.title}</p>
              <p className="text-[11px] font-semibold leading-snug text-white/60">{coachKind ? "Your personal coach is on duty — the workout below is ready when you are." : `Your ${GAME_META[nextChallenge.game]?.name || "brain"} coach is warmed up and waiting.`}</p>
            </div>
          </div>
        )}

        <div className="mt-4">
          <StartSlab
            done={completed >= total}
            label={completed >= total ? "See today’s victory" : completed ? "Continue workout" : "Start workout"}
            sublabel={completed >= total ? "Five games down — the garden applauds" : `Day ${workoutDay} · Tier ${workoutTier} challenges${nextChallenge && completed < total ? ` · Up next: ${nextChallenge.title}` : ""}`}
            onClick={() => { speakStart(); navigate("/daily"); }}
          />
          <p className="mt-2.5 text-center text-[10px] font-semibold text-white/45">{cloudState === "synced" ? "Progress is synced to your account." : "Guest play works offline — progress lives on this device."}</p>
        </div>

        <RoomEvents />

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
                      <div className="medal-ring" style={{ width: 62, height: 62 }}>
                        <div className="medal-core grid h-full w-full place-items-center" style={{ background: `radial-gradient(circle at 32% 26%, ${theme.to}, ${theme.from} 78%)` }}>
                          <GameAvatar kind={game.key} size={44} />
                        </div>
                      </div>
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
