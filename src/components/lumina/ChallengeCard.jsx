import { Brain, Check, ChevronRight, Grid2X2, Lightbulb, Shapes, Sparkles } from "lucide-react";
import { GAME_META, formatGoal } from "@/lib/playerProgress";

const ICONS = { block: Shapes, "2048": Grid2X2, memory: Brain, quiz: Lightbulb };
const GLOWS = {
  block: "from-cyan-300/25 to-blue-500/10",
  "2048": "from-amber-300/25 to-rose-500/10",
  memory: "from-emerald-300/25 to-cyan-500/10",
  quiz: "from-fuchsia-300/25 to-violet-500/10",
};

export default function ChallengeCard({ challenge, completed, onPlay, index = 0 }) {
  const Icon = ICONS[challenge.game] || Sparkles;
  return (
    <button onClick={onPlay} className="premium-glass premium-card group relative w-full overflow-hidden rounded-[28px] p-4 text-left transition active:scale-[.985]">
      <div className={`absolute inset-0 bg-gradient-to-br ${GLOWS[challenge.game]} opacity-90`} />
      <div className="relative flex items-center gap-4">
        <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border ${completed ? "border-emerald-300/30 bg-emerald-300/15 text-emerald-200" : "border-white/10 bg-white/[.09] text-white"}`}>
          {completed ? <Check className="h-6 w-6" /> : <Icon className="h-6 w-6" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2"><span className="text-[10px] font-extrabold uppercase tracking-[.18em] text-white/40">0{index + 1} · {GAME_META[challenge.game].name}</span>{completed && <span className="rounded-full bg-emerald-300/15 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-emerald-200">Done</span>}</div>
          <h3 className="mt-1 truncate text-lg font-black text-white">{challenge.title}</h3>
          <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-white/55">{challenge.subtitle}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-xl border border-white/10 bg-black/10 px-2.5 py-1 text-[10px] font-bold text-cyan-100">{formatGoal(challenge)}</span>
            <span className="text-[10px] font-bold text-white/35">+{challenge.rewardXp} XP · +{challenge.rewardLumens} Lumens</span>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-white/25 transition group-hover:translate-x-1" />
      </div>
    </button>
  );
}
