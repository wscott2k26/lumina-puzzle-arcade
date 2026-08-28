import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Gift, Share2, Sparkles, Stars } from "lucide-react";
import AmbientBackground from "@/components/lumina/AmbientBackground";
import BottomNav from "@/components/lumina/BottomNav";
import ChallengeCard from "@/components/lumina/ChallengeCard";
import ChallengeProgressRing from "@/components/lumina/ChallengeProgressRing";
import { usePlayer } from "@/context/PlayerContext";
import { GAME_META } from "@/lib/playerProgress";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

async function shareDaily(completed, streak) {
  const blocks = [0, 1, 2].map((i) => i < completed ? "🟦" : "⬛").join("");
  const text = `Lumina Daily ${blocks}\n${completed}/3 complete · 🔥 ${streak} day streak\n#LuminaPuzzle`;
  try {
    if (navigator.share) await navigator.share({ title: "Lumina Daily", text });
    else await navigator.clipboard.writeText(text);
  } catch { /* share dismissed */ }
}

export default function Daily() {
  const navigate = useNavigate();
  const { player, challenges, challengeSource, challengeLoading, claimDaily, user } = usePlayer();
  const completed = player.daily.completed.length;
  const allDone = completed === 3;
  const claimed = player.daily.claimed;

  const play = (challenge) => navigate(GAME_META[challenge.game].path, { state: { from: "/daily", challengeId: challenge.id } });

  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-5 pb-32 pt-[max(22px,env(safe-area-inset-top))]">
      <AmbientBackground />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div><p className="text-[10px] font-black uppercase tracking-[.24em] text-cyan-100/50">Daily ritual</p><h1 className="mt-1 text-3xl font-black tracking-tight text-white">{greeting()}{user?.name ? `, ${String(user.name).split(" ")[0]}` : ""} ✦</h1></div>
          <ChallengeProgressRing completed={completed} total={3} size={72} />
        </motion.header>

        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .06 }} className="premium-glass premium-card relative mt-5 overflow-hidden rounded-[32px] p-5">
          <div className="absolute -right-14 -top-20 h-52 w-52 rounded-full bg-violet-400/12 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.2em] text-cyan-100/65"><span className="ai-dot" />{challengeLoading ? "Tuning today’s mix" : challengeSource === "ai" ? "Lumina AI crafted this deck" : "Lumina smart deck · offline ready"}</div>
            <h2 className="mt-3 text-[26px] font-black leading-tight tracking-[-.025em] text-white">{allDone ? "You cleared today’s light." : challengeSource === "ai" ? "AI created 3 new challenges for you." : "Three fresh challenges are waiting."}</h2>
            <p className="mt-2 text-sm leading-6 text-white/55">{allDone ? "That’s the whole daily pack. Claim the finish reward and come back tomorrow for a new mix." : "Built to be quick, achievable, and a little different every day. Today’s deck stays fixed until midnight."}</p>
          </div>
        </motion.section>

        <div className="mt-4 space-y-3">
          {challenges.map((challenge, index) => (
            <motion.div key={challenge.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .10 + index * .05 }}>
              <ChallengeCard challenge={challenge} index={index} completed={player.daily.completed.includes(challenge.id)} onPlay={() => play(challenge)} />
            </motion.div>
          ))}
        </div>

        {allDone && (
          <motion.section initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} className="premium-glass relative mt-4 overflow-hidden rounded-[30px] p-5 text-center">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-300/10 via-transparent to-violet-400/10" />
            <div className="relative">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-300/15 text-amber-200"><Stars className="h-7 w-7" /></div>
              <p className="mt-3 text-[10px] font-black uppercase tracking-[.2em] text-amber-100/55">Daily clean sweep</p>
              <h3 className="mt-1 text-2xl font-black text-white">+250 XP · +100 Lumens</h3>
              {!claimed ? <button onClick={claimDaily} className="mt-4 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-white font-black text-indigo-950"><Gift className="h-5 w-5" />Claim finish reward</button> : <div className="mt-4 flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 font-bold text-emerald-100"><CheckCircle2 className="h-5 w-5" />Reward claimed</div>}
            </div>
          </motion.section>
        )}

        <button onClick={() => shareDaily(completed, player.streak)} className="premium-glass mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold text-white/75"><Share2 className="h-4 w-4" />Share today’s progress</button>
        <p className="mt-4 text-center text-[10px] leading-5 text-white/30"><Sparkles className="mr-1 inline h-3 w-3" />Daily challenges personalize from gameplay stats only. Core games remain playable without AI or an account.</p>
      </div>
      <BottomNav />
    </main>
  );
}
