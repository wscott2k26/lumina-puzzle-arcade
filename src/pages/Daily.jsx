import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Award, CalendarHeart, CheckCircle2, Flame, Gift, Share2, Shield, Sparkles, Star, Stars } from "lucide-react";
import BottomNav from "@/components/lumina/BottomNav";
import GardenRoom from "@/components/lumina/GardenRoom";
import ChallengeCard from "@/components/lumina/ChallengeCard";
import ChallengeProgressRing from "@/components/lumina/ChallengeProgressRing";
import GameAvatar from "@/components/lumina/GameAvatar";
import ObjectCounters from "@/components/lumina/ObjectCounters";
import RoomEvents from "@/components/lumina/RoomEvents";
import SceneHeader from "@/components/lumina/SceneHeader";
import SignInCard from "@/components/lumina/SignInCard";
import StartSlab from "@/components/lumina/StartSlab";
import WorkoutCertificate from "@/components/lumina/WorkoutCertificate";
import { usePlayer } from "@/context/PlayerContext";
import { GAME_META, dailyTheme, todayKey, workoutDayCount, workoutTierFor } from "@/lib/playerProgress";
import { isTunedToPlayer } from "@/lib/adaptive";
import { requestStoreReview } from "@/lib/review";
import { buildStatsShareText, shareText } from "@/lib/shareStats";
import { speakFinish, speakStart } from "@/lib/mascotVoice";
import { daypartFor } from "@/lib/livingMascot";

function greeting() {
  // One clock, one voice: the title follows the living mascot's
  // daypart, so at bedtime the page says "Good night" too.
  switch (daypartFor(new Date())) {
    case "morning": return "Good morning";
    case "afternoon": return "Good afternoon";
    case "evening": return "Good evening";
    default: return "Good night";
  }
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
  const { player, challenges, challengeSource, challengeLoading, claimDaily, user, level, shieldUsedToday, day2BonusActive, day2BonusArmed, reviewEligible, markReviewAsked, snoozeReview } = usePlayer();
  const [certOpen, setCertOpen] = useState(false);
  const [statsShared, setStatsShared] = useState("");
  const completed = player.daily.completed.length;
  const total = challenges.length || 5;
  const allDone = completed >= total;
  const claimed = player.daily.claimed;
  const theme = dailyTheme(todayKey());
  const nextChallenge = challenges.find((c) => !player.daily.completed.includes(c.id)) || null;
  const play = (c) => navigate(GAME_META[c.game].path, { state: { from: "/daily", challengeId: c.id } });
  const rateNow = async () => { await requestStoreReview(); markReviewAsked(); };
  const shareStats = async () => {
    const result = await shareText({ title: "My Lumina stats", text: buildStatsShareText(player, level) });
    if (result === "clipboard") {
      setStatsShared("Stats copied — paste them anywhere.");
      setTimeout(() => setStatsShared(""), 2600);
    }
  };

  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-5 pb-32 pt-[max(22px,env(safe-area-inset-top))]">
      <GardenRoom />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <SceneHeader
            kicker="Daily Brain Workout"
            title={`${greeting()}${user?.name ? `, ${String(user.name).split(" ")[0]}` : ""}`}
            right={<ChallengeProgressRing completed={completed} total={total} size={64} />}
          >
            <div className="flex items-center justify-between gap-2">
              <ObjectCounters xp={player.xp} lumens={player.lumens} />
              <span className="tnum flex items-center gap-1.5 font-display text-sm font-black text-white">
                <Flame className="h-5 w-5 text-[#fb923c]" />{player.streak}
                <span className="font-body text-[9px] font-black uppercase tracking-[.14em] text-white/60">day streak</span>
              </span>
            </div>
          </SceneHeader>
        </motion.div>

        <div className="mt-5">
          {allDone ? (
            <StartSlab done label="Workout complete" sublabel="Your certificate is ready — come and see it" onClick={() => setCertOpen(true)} />
          ) : (
            <StartSlab
              label={completed ? "Continue" : "Start"}
              sublabel={nextChallenge ? `Game ${completed + 1} of ${total} · ${nextChallenge.title}` : "Five games · one focused session"}
              onClick={() => { if (nextChallenge) { speakStart(); play(nextChallenge); } }}
            />
          )}
        </div>

        <section className="premium-glass relative mt-4 overflow-hidden rounded-[24px] px-4 py-3.5">
          <div className="relative flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.18em] text-white/75">
              <span className="ai-dot" />
              {challengeLoading ? "Building today’s mix" : challengeSource === "ai" ? "Personalized workout" : "Smart workout · offline ready"}
            </span>
            <span className="text-[10px] font-black uppercase tracking-[.16em] text-white/40">Day {Math.max(1, workoutDayCount(player))} · Tier {workoutTierFor(player)} challenges{isTunedToPlayer(player) ? " · Tuned to you" : ""}</span>
            {theme && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/20 px-2.5 py-1 text-[9.5px] font-black uppercase tracking-[.14em] text-white/85">
                <CalendarHeart className="h-3.5 w-3.5" />{theme.name} — leans into {theme.skill}
              </span>
            )}
          </div>
        </section>

        <RoomEvents />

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
              <div className="flex justify-center"><GameAvatar kind={challenges[0]?.game || "quiz"} size={88} /></div>
              <Stars className="mx-auto mt-2 h-8 w-8 text-[#03bffc]" />
              <h3 className="tnum mt-3 font-display text-2xl font-black text-white">+350 XP · +{day2BonusActive ? 300 : 150} Lumens</h3>
              {day2BonusActive && <p className="mt-1 text-xs font-black uppercase tracking-[.14em] text-[#86d3ed]">Day-2 bonus — double Lumens today</p>}
              {shieldUsedToday && (
                <p className="mt-2 flex items-center justify-center gap-1.5 text-xs font-bold text-white/75">
                  <Shield className="h-4 w-4 text-[#86d3ed]" />A Streak Shield covered your missed day — the flame lives on.
                </p>
              )}
              {!claimed ? (
                <button onClick={() => { claimDaily(); speakFinish(); }} className="mt-4 min-h-14 w-full rounded-2xl bg-white font-display font-black text-[#024fc0]">
                  <Gift className="mr-2 inline h-5 w-5" />Claim workout reward
                </button>
              ) : (
                <div className="mt-4 flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 font-bold text-emerald-100">
                  <CheckCircle2 className="h-5 w-5" />Reward claimed
                </div>
              )}
              {day2BonusArmed && (
                <p className="mt-4 rounded-2xl border border-white/12 bg-black/15 px-4 py-3 text-xs font-bold leading-5 text-white/80">
                  Tomorrow's five are already picked. Come back tomorrow and your workout reward pays <span className="text-white">double Lumens</span>.
                </p>
              )}
              <div className="mt-4 grid grid-cols-2 gap-2 text-left">
                <button onClick={shareStats} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[.07] font-display text-sm font-black text-white transition active:scale-[.985]">
                  <Share2 className="h-4 w-4" />Share my stats
                </button>
                <button onClick={() => setCertOpen(true)} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-300 to-amber-500 font-display text-sm font-black text-amber-950 shadow-[0_14px_30px_rgba(217,154,31,.35)] transition active:scale-[.985]">
                  <Award className="h-4 w-4" />View certificate
                </button>
              </div>
              {statsShared && <p className="mt-2.5 flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-200"><CheckCircle2 className="h-4 w-4" />{statsShared}</p>}
            </div>
          </section>
        )}

        {allDone && <SignInCard variant="workout" />}

        {allDone && reviewEligible && (
          <section className="premium-glass relative mt-4 overflow-hidden rounded-[28px] p-5 text-center">
            <div className="relative">
              <div className="flex justify-center gap-1 text-[#fbbf24]">
                {Array.from({ length: 5 }, (_, i) => <Star key={i} className="h-5 w-5 fill-current" />)}
              </div>
              <h3 className="mt-3 text-xl font-black text-white">Enjoying Lumina?</h3>
              <p className="mt-1 text-sm leading-6 text-white/70">A quick rating helps other brains find their daily workout.</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button onClick={rateNow} className="min-h-12 rounded-2xl bg-white font-display text-sm font-black text-[#024fc0]">Rate Lumina</button>
                <button onClick={snoozeReview} className="min-h-12 rounded-2xl border border-white/15 bg-white/[.06] text-sm font-bold text-white/70">Not now</button>
              </div>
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
      <AnimatePresence>
        {certOpen && (
          <WorkoutCertificate player={player} user={user} challenges={challenges} onClose={() => setCertOpen(false)} />
        )}
      </AnimatePresence>
      <BottomNav />
    </main>
  );
}
