import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Check, ChevronRight, Crown, Lock } from "lucide-react";
import AmbientBackground from "@/components/lumina/AmbientBackground";
import BottomNav from "@/components/lumina/BottomNav";
import GameAvatar, { avatarKindForSkill } from "@/components/lumina/GameAvatar";
import { usePlayer } from "@/context/PlayerContext";
import { FREE_LAB_DAILY_ALLOWANCE } from "@/lib/premium";
import { STUDIO_DRILLS, studioBySkill } from "@/lib/studioCatalog";

const LABELS = {
  focus: "Focus",
  speed: "Speed",
  memory: "Memory",
  math: "Math",
  logic: "Logic",
  words: "Words",
};

export default function StudioLab() {
  const navigate = useNavigate();
  const { isPremium, labAccess, labPlayedToday } = usePlayer();
  const groups = studioBySkill();
  const usedToday = labPlayedToday.length;
  const leftToday = Math.max(0, FREE_LAB_DAILY_ALLOWANCE - usedToday);
  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-5 pb-32 pt-[max(22px,env(safe-area-inset-top))]">
      <AmbientBackground />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <header>
          <p className="text-[10px] font-black uppercase tracking-[.24em] text-[#86d3ed]/70">Skill lab</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-white">{STUDIO_DRILLS.length} short games</h1>
          <p className="mt-2 text-sm leading-5 text-white/45">Micro workouts. One skill, one minute, a new color world each time.</p>
        </header>
        {isPremium ? (
          <div className="premium-glass mt-4 flex items-center gap-3 rounded-[22px] p-4">
            <Crown className="h-5 w-5 shrink-0 text-[#fbbf24]" />
            <p className="text-xs font-bold leading-5 text-white/70">Premium is on — every drill is unlimited, every day.</p>
          </div>
        ) : (
          <button onClick={() => navigate("/premium")} className="premium-glass mt-4 flex w-full items-center gap-3 rounded-[22px] p-4 text-left">
            <Crown className="h-5 w-5 shrink-0 text-[#fbbf24]" />
            <p className="min-w-0 flex-1 text-xs font-bold leading-5 text-white/70">
              {leftToday > 0
                ? <><span className="tnum text-white">{leftToday} of {FREE_LAB_DAILY_ALLOWANCE}</span> free drills left today. Drills you've played stay open. Premium makes the lab unlimited.</>
                : <>Today's free drills are used up — played drills stay open, and the rest unlock at midnight. Premium makes the lab unlimited.</>}
            </p>
            <ChevronRight className="h-4 w-4 shrink-0 text-white/35" />
          </button>
        )}
        {Object.keys(LABELS).map((skill) => (
          <section key={skill} className="mt-6">
            <div className="flex items-end justify-between">
              <h2 className="text-xl font-black text-white">{LABELS[skill]}</h2>
              <span className="text-[10px] font-black uppercase tracking-wider text-white/30">{groups[skill]?.length || 0} games</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {(groups[skill] || []).map((drill, index) => {
                const access = labAccess(drill.slug);
                const playedToday = labPlayedToday.includes(drill.slug);
                return (
                <motion.button
                  key={drill.slug}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                  whileTap={{ scale: 0.975 }}
                  onClick={() => (access.allowed ? navigate(`/lab/${drill.slug}`, { state: { from: "/lab" } }) : navigate("/premium"))}
                  className={`skill-world ${drill.world} min-h-[148px] rounded-[22px] p-4 text-left`}
                >
                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-2">
                      <GameAvatar kind={avatarKindForSkill(skill)} size={46} mode="svg" />
                      <span className="skill-chip">{LABELS[skill]}</span>
                    </div>
                    <h3 className="mt-3 text-base font-black leading-5 text-white">{drill.title}</h3>
                    <p className="mt-1 text-[11px] leading-4 text-white/70">{drill.desc}</p>
                    {access.allowed ? (
                      <p className="mt-3 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-white/80">
                        {playedToday ? <><Check className="h-3 w-3" /> Played · again</> : <>Play <ChevronRight className="h-3 w-3" /></>}
                      </p>
                    ) : (
                      <p className="mt-3 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-white/80"><Lock className="h-3 w-3" /> Premium</p>
                    )}
                  </div>
                </motion.button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <BottomNav />
    </main>
  );
}
