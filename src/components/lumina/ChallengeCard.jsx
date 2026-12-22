import { Check, Play } from "lucide-react";
import GameAvatar from "@/components/lumina/GameAvatar";
import { usePlayer } from "@/context/PlayerContext";
import { GAME_META, formatGoal, gameLevelFor } from "@/lib/playerProgress";
import { gameTheme } from "@/lib/gameThemes";

// A challenge card as an EVENT (Phase 2, owner-approved target):
// the game's art sits in a gold-ringed medallion with a red ribbon
// level banner, the challenge line rides a prize ribbon, rewards
// are object chips (rendered coin + gem), and the action is a
// chunky green play disc — not a chevron on a flat card.
export default function ChallengeCard({ challenge, completed, onPlay, index = 0 }) {
  const theme = gameTheme(challenge.game);
  const { player } = usePlayer();
  const level = gameLevelFor(player, challenge.game);
  return (
    <button
      onClick={onPlay}
      className={`skill-world ${theme.world} group relative w-full overflow-hidden rounded-[26px] p-4 text-left transition active:scale-[.985] ${completed ? "opacity-90" : ""}`}
      aria-label={`${challenge.title} — ${formatGoal(challenge)}${completed ? " (completed)" : ""}`}
    >
      <div className="relative z-10 flex items-center gap-3.5">
        <div className="relative shrink-0 pb-2.5">
          <div className="medal-ring" style={{ width: 78, height: 78 }}>
            <div
              className="medal-core grid h-full w-full place-items-center"
              style={{ background: `radial-gradient(circle at 32% 26%, ${theme.to}, ${theme.from} 78%)` }}
            >
              {completed
                ? <Check className="h-9 w-9 text-emerald-50" strokeWidth={3.2} />
                : <GameAvatar kind={challenge.game} size={58} />}
            </div>
          </div>
          <span className="ribbon-red absolute -bottom-0 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-[7px] px-2.5 py-[3px] font-display text-[10.5px] font-black uppercase tracking-wide text-white">
            Lv {level}
          </span>
          {completed && (
            <span className="absolute -right-1.5 -top-1.5 z-10 grid h-6 w-6 place-items-center rounded-full border-2 border-emerald-200 bg-emerald-500 shadow-[0_5px_12px_rgba(0,0,0,.4)]">
              <Check className="h-3.5 w-3.5 text-white" strokeWidth={3.5} />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[9.5px] font-extrabold uppercase tracking-[.18em] text-white/75">
            {String(index + 1).padStart(2, "0")} · {GAME_META[challenge.game]?.name || challenge.game}
            {completed && <span className="ml-2 rounded-full bg-emerald-400/25 px-2 py-0.5 text-[8.5px] font-black uppercase text-emerald-50">Done</span>}
          </p>
          <h3 className="mt-0.5 truncate font-display text-[19px] font-black leading-tight text-white">{challenge.title}</h3>
          <div className="ribbon-prize mt-2 w-fit max-w-full rounded-lg px-2.5 py-[5px]">
            <p className="tnum truncate font-display text-[11.5px] font-bold leading-none text-amber-50">{formatGoal(challenge)}</p>
          </div>
          <p className="mt-1.5 line-clamp-1 text-[11px] font-medium leading-4 text-white/65">{challenge.subtitle}</p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <div className="flex flex-col gap-1.5">
            <span className="reward-chip tnum flex items-center gap-1.5 py-1 pl-1 pr-2.5 font-display text-[11px] font-black text-white">
              <img src="/trophies/coin.webp" alt="" width={20} height={20} className="h-5 w-5 object-contain" draggable={false} />
              +{challenge.rewardXp}
            </span>
            <span className="reward-chip tnum flex items-center gap-1.5 py-1 pl-1 pr-2.5 font-display text-[11px] font-black text-white">
              <img src="/trophies/lumen.webp" alt="" width={20} height={20} className="h-5 w-5 object-contain" draggable={false} />
              +{challenge.rewardLumens}
            </span>
          </div>
          <span className={`${completed ? "play-disc-done" : "play-disc"} grid h-[52px] w-[52px] place-items-center transition group-active:scale-90`} aria-hidden="true">
            {completed
              ? <Check className="h-6 w-6 text-white" strokeWidth={3.2} />
              : <Play className="ml-0.5 h-6 w-6 fill-white text-white drop-shadow-[0_2px_2px_rgba(0,60,0,.5)]" />}
          </span>
        </div>
      </div>
    </button>
  );
}
