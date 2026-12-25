import { ArrowRight, Check, Sparkles } from "lucide-react";
import { usePlayer } from "@/context/PlayerContext";
import { useEndNavigation } from "@/components/game/EndActions";
import { formatGoal } from "@/lib/playerProgress";
import { gameTheme } from "@/lib/gameThemes";

export default function DailyGoalBanner({ game }) {
  const { challenges, player } = usePlayer();
  const { inWorkout, next, primary } = useEndNavigation(game);
  const challenge = challenges.find((item) => item.game === game);
  if (!challenge) return null;
  const done = player.daily.completed.includes(challenge.id);
  const theme = gameTheme(game);
  return (
    <div className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${done ? "border-emerald-300/20 bg-emerald-300/[.08]" : `skill-world ${theme.world}`}`}>
      <span className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-xl ${done ? "bg-emerald-300/15 text-emerald-200" : "bg-white/18 text-white"}`}>{done ? <Check className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}</span>
      <div className="relative z-10 min-w-0 flex-1"><p className="text-[9px] font-black uppercase tracking-[.2em] text-white/70">Today’s challenge</p><p className="truncate text-xs font-bold text-white">{done ? "Complete — reward secured" : formatGoal(challenge)}</p></div>
      {done && inWorkout && (
        <button
          onClick={primary.action}
          className="relative z-10 flex shrink-0 items-center gap-1 rounded-xl bg-white px-3 py-2 text-[10px] font-black uppercase tracking-wider text-indigo-950 transition active:scale-[.97]"
        >
          {next ? "Next drill" : "Rewards"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
