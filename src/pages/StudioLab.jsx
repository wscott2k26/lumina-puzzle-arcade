import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import AmbientBackground from "@/components/lumina/AmbientBackground";
import BottomNav from "@/components/lumina/BottomNav";
import GameAvatar, { avatarKindForSkill } from "@/components/lumina/GameAvatar";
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
  const groups = studioBySkill();
  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-5 pb-32 pt-[max(22px,env(safe-area-inset-top))]">
      <AmbientBackground />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <header>
          <p className="text-[10px] font-black uppercase tracking-[.24em] text-[#86d3ed]/70">Skill lab</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-white">{STUDIO_DRILLS.length} short games</h1>
          <p className="mt-2 text-sm leading-5 text-white/45">Peak-style micro workouts. One skill, one minute, a new color world each time.</p>
        </header>
        {Object.keys(LABELS).map((skill) => (
          <section key={skill} className="mt-6">
            <div className="flex items-end justify-between">
              <h2 className="text-xl font-black text-white">{LABELS[skill]}</h2>
              <span className="text-[10px] font-black uppercase tracking-wider text-white/30">{groups[skill]?.length || 0} games</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {(groups[skill] || []).map((drill, index) => (
                <motion.button
                  key={drill.slug}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                  whileTap={{ scale: 0.975 }}
                  onClick={() => navigate(`/lab/${drill.slug}`, { state: { from: "/lab" } })}
                  className={`skill-world ${drill.world} min-h-[148px] rounded-[22px] p-4 text-left`}
                >
                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-2">
                      <GameAvatar kind={avatarKindForSkill(skill)} size={46} mode="svg" />
                      <span className="skill-chip">{LABELS[skill]}</span>
                    </div>
                    <h3 className="mt-3 text-base font-black leading-5 text-white">{drill.title}</h3>
                    <p className="mt-1 text-[11px] leading-4 text-white/70">{drill.desc}</p>
                    <p className="mt-3 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-white/80">Play <ChevronRight className="h-3 w-3" /></p>
                  </div>
                </motion.button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <BottomNav />
    </main>
  );
}
