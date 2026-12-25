import { useLocation, useNavigate } from "react-router-dom";
import { usePlayer } from "@/context/PlayerContext";
import { GAME_META } from "@/lib/playerProgress";

// v3.2.1 — the end-screen law (Storm And Me Standard §4): every end
// screen offers exit AND continue. In the daily workout the primary
// action advances the player to the next uncompleted drill (or to
// the workout rewards when the deck is done); in free play it is
// Done, back to wherever the player came from. Play again is always
// secondary, never the only door.
export function useEndNavigation(game) {
  const navigate = useNavigate();
  const location = useLocation();
  const { player, challenges } = usePlayer();
  const from = location.state?.from || null;
  const challengeId = location.state?.challengeId || null;
  const inWorkout = from === "/daily";
  const completed = player.daily?.completed || [];
  const current =
    challenges.find((item) => item.id === challengeId) ||
    challenges.find((item) => item.game === game) ||
    null;
  const next = inWorkout
    ? challenges.find((item) => !completed.includes(item.id) && (!current || item.id !== current.id)) || null
    : null;
  const backTo = from || (location.pathname.startsWith("/lab") ? "/lab" : "/");
  const exitTo = inWorkout ? "/daily" : backTo;
  const goNext = () => {
    if (next) navigate(GAME_META[next.game].path, { state: { from: "/daily", challengeId: next.id } });
  };
  const goExit = () => navigate(exitTo);
  const primary = next
    ? { label: `Next drill · ${next.title}`, action: goNext }
    : inWorkout
      ? { label: "Workout complete · See your rewards", action: goExit }
      : { label: "Done", action: goExit };
  return { inWorkout, next, current, primary, goNext, goExit, exitTo };
}

const DEFAULT_PRIMARY = "mt-6 min-h-12 w-full rounded-2xl bg-white font-extrabold text-indigo-950";
const DEFAULT_SECONDARY = "mt-3 min-h-12 w-full rounded-2xl border border-white/15 bg-white/[.06] font-bold text-white";

export default function EndActions({
  game,
  onRestart = null,
  restartLabel = "Play again",
  primaryClassName = DEFAULT_PRIMARY,
  secondaryClassName = DEFAULT_SECONDARY,
  className = "",
}) {
  const { primary } = useEndNavigation(game);
  return (
    <div className={className}>
      <button onClick={primary.action} className={primaryClassName}>
        {primary.label}
      </button>
      {onRestart && (
        <button onClick={onRestart} className={secondaryClassName}>
          {restartLabel}
        </button>
      )}
    </div>
  );
}
