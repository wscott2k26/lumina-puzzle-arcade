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
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

async function shareDaily(completed, total, streak) {
  const blocks = Array.from({ length: total }, (_, i) => (i < completed ? "🟦" : "⬛")).join("");
  const text = `Lumina Daily ${blocks}\n${completed}/${total} complete · 🔥 ${streak} day streak\n#LuminaBrainGames`;
  try {
    if (navigator.share) await navigator.share({ title: "Lumina Daily", text });
    else await navigator.clipboard.writeText(text);
  } catch { /* share is optional */ }
}

export default function Daily() {
  const navigate = useNavigate();
  const { player, challenges, challengeSource, challengeLoading, claimDaily, user } = usePlayer();
  const completed = player.daily.completed.length;
  const total = challenges.length || 5;
  const allDone = completed >= total;
  const claimed = player.daily.claimed;
  const play = (c) => navigate(GAME_META[c.game].path, { state: { from: "/daily", challengeId: c.id } });

  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-5 pb-32 pt-[max(22px,env(safe-area-inset-top))]">
      <AmbientBackground />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[.24em] text-[#86d3ed]/70">Daily brain workout</p>
            <h1 className="mt-1 text-3xl font-black tracking-tight text-white">{greeting()}{user?.name ? `, ${String(user.name).split(" ")[0]}` : ""}</h1>
          </div>
          <ChallengeProgressRing completed={completed} total={total} size={72} />
        </motion.header>

        <section className="premium-glass lumina-hero relative mt-5 overflow-hidden rounded-[28px] p-5">
          <div className="relative">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.2em] text-white/80">
              <span className="ai-dot" />
              {challengeLoading ? "Building today’s mix" : challengeSource === "ai" ? "Personalized workout" : "Smart workout · offline ready"}
            </div>
            <h2 className="mt-3 text-[26px] font-black leading-tight text-white">{allDone ? "Five minutes. Full spectrum. Done." : "Five games. One focused session."}</h2>
            <p className="mt-2 text-sm leading-6 text-white/75">Memory, focus, speed, math, logic and words rotate through a daily five-game mix. Your deck stays fixed once you start.</p>
          </div>
        </section>

        <div className="mt-4 space-y-3">
          {challenges.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .08 + i * .04 }}>
              <ChallengeCard challenge={c} index={i} completed={player.daily.completed.includes(c.id)} onPlay={() => play(c)} />
            </motion.div>
          ))}
        </div>

        {allDone && (
          <section className="premium-glass relative mt-4 overflow-hidden rounded-[28px] p-5 text-center">
            <div className="relative">
              <Stars className="mx-auto h-8 w-8 text-[#03bffc]" />
              <h3 className="mt-3 text-2xl font-black text-white">+350 XP · +150 Lumens</h3>
              {!claimed ? (
                <button onClick={claimDaily} className="mt-4 min-h-14 w-full rounded-2xl bg-white font-black text-[#024fc0]">
                  <Gift className="mr-2 inline h-5 w-5" />Claim workout reward
                </button>
              ) : (
                <div className="mt-4 flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 font-bold text-emerald-100">
                  <CheckCircle2 className="h-5 w-5" />Reward claimed
                </div>
              )}
            </div>
          </section>
        )}

        <button onClick={() => shareDaily(completed, total, player.streak)} className="premium-glass mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold text-white/75">
          <Share2 className="h-4 w-4" />Share today’s progress
        </button>
        <p className="mt-4 text-center text-[10px] leading-5 text-white/30">
          <Sparkles className="mr-1 inline h-3 w-3" />Personalization is based on Lumina gameplay only—not IQ, diagnosis or medical assessment.
        </p>
      </div>
      <BottomNav />
    </main>
  );
}
