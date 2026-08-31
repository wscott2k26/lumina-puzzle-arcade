import { BookOpen, Brain, Calculator, Check, ChevronRight, Grid2X2, LayoutGrid, Lightbulb, Shapes, Sparkles, Target, Zap } from "lucide-react";
import { GAME_META, formatGoal } from "@/lib/playerProgress";
import { gameTheme } from "@/lib/gameThemes";

const ICONS = { block: Shapes, "2048": Grid2X2, memory: Brain, quiz: Lightbulb, focus: Target, speed: Zap, math: Calculator, word: BookOpen, tiles: LayoutGrid };

export default function ChallengeCard({ challenge, completed, onPlay, index = 0 }) {
  const Icon = ICONS[challenge.game] || Sparkles;
  const theme = gameTheme(challenge.game);
  return (
    <button onClick={onPlay} className={`skill-world ${theme.world} group relative w-full overflow-hidden rounded-[24px] p-4 text-left transition active:scale-[.985] ${completed ? "opacity-80" : ""}`}>
      <div className="relative z-10 flex items-center gap-4">
        <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border ${completed ? "border-emerald-300/40 bg-emerald-400/20 text-emerald-50" : "border-white/25 bg-white/16 text-white"}`}>
          {completed ? <Check className="h-6 w-6" /> : <Icon className="h-6 w-6" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-[.18em] text-white/75">{String(index + 1).padStart(2, "0")} · {GAME_META[challenge.game]?.name || challenge.game}</span>
            {completed && <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[9px] font-black uppercase text-emerald-50">Done</span>}
          </div>
          <h3 className="mt-1 truncate text-lg font-black text-white">{challenge.title}</h3>
          <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-white/70">{challenge.subtitle}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-xl border border-white/20 bg-black/20 px-2.5 py-1 text-[10px] font-bold text-white">{formatGoal(challenge)}</span>
            <span className="text-[10px] font-bold text-white/60">+{challenge.rewardXp} XP · +{challenge.rewardLumens} Lumens</span>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-white/50" />
      </div>
    </button>
  );
}
