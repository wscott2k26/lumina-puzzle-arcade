import { Check, Sparkles } from "lucide-react";
import { usePlayer } from "@/context/PlayerContext";
import { formatGoal } from "@/lib/playerProgress";

export default function DailyGoalBanner({ game }) {
  const { challenges, player } = usePlayer();
  const challenge = challenges.find((item) => item.game === game);
  if (!challenge) return null;
  const done = player.daily.completed.includes(challenge.id);
  return (
    <div className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${done ? "border-emerald-300/20 bg-emerald-300/[.08]" : "border-cyan-300/15 bg-cyan-300/[.07]"}`}>
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${done ? "bg-emerald-300/15 text-emerald-200" : "bg-cyan-300/15 text-cyan-200"}`}>{done ? <Check className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}</span>
      <div className="min-w-0"><p className="text-[9px] font-black uppercase tracking-[.2em] text-white/40">Today’s challenge</p><p className="truncate text-xs font-bold text-white/80">{done ? "Complete — reward secured" : formatGoal(challenge)}</p></div>
    </div>
  );
}
