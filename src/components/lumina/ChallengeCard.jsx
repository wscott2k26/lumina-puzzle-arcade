import { Check, ChevronRight } from "lucide-react";
import GameAvatar from "@/components/lumina/GameAvatar";
import { usePlayer } from "@/context/PlayerContext";
import { GAME_META, formatGoal, gameLevelFor } from "@/lib/playerProgress";
import { gameTheme } from "@/lib/gameThemes";

export default function ChallengeCard({ challenge, completed, onPlay, index = 0 }) {
  const theme = gameTheme(challenge.game);
  const { player } = usePlayer();
  const level = gameLevelFor(player, challenge.game);
  return (
    <button onClick={onPlay} className={`skill-world ${theme.world} group relative w-full overflow-hidden rounded-[24px] p-4 text-left transition active:scale-[.985] ${completed ? "opacity-80" : ""}`}>
      <div className="relative z-10 flex items-center gap-4">
        <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${completed ? "bg-emerald-400/18" : ""}`}>
          {completed ? <Check className="h-7 w-7 text-emerald-50" /> : <GameAvatar kind={challenge.game} size={56} />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-[.18em] text-white/75">{String(index + 1).padStart(2, "0")} · {GAME_META[challenge.game]?.name || challenge.game}</span>
            {completed && <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[9px] font-black uppercase text-emerald-50">Done</span>}
          </div>
          <h3 className="mt-1 truncate text-lg font-black text-white">{challenge.title}</h3>
          <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-white/70">{challenge.subtitle}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="tnum rounded-xl border border-white/20 bg-black/20 px-2.5 py-1 font-display text-[11px] font-bold text-white">{formatGoal(challenge)}</span>
            <span className="tnum rounded-xl border border-white/20 bg-black/20 px-2.5 py-1 font-display text-[11px] font-bold text-white">{GAME_META[challenge.game]?.name || challenge.game} · Lv {level}</span>
            <span className="text-[10px] font-bold text-white/60">+{challenge.rewardXp} XP · +{challenge.rewardLumens} Lumens</span>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-white/50" />
      </div>
    </button>
  );
}
