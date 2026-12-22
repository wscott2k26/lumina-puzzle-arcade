import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Crown, Medal, Sparkles, Trophy } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

// A front-door window onto the community board. Shows the real top of
// the overall board; when nobody has posted yet it says so honestly
// and invites the player to be the first name up there — no fake
// names, no invented scores, ever. If the board can't be reached the
// teaser quietly stays off Home rather than showing an error.
export default function LeaderboardTeaser() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [state, setState] = useState({ status: "loading", entries: [] });

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/leaderboard?board=overall", { signal: controller.signal })
      .then((res) => { if (!res.ok) throw new Error(); return res.json(); })
      .then((data) => setState({ status: "ready", entries: Array.isArray(data.entries) ? data.entries.slice(0, 3) : [] }))
      .catch((err) => { if (err.name !== "AbortError") setState({ status: "error", entries: [] }); });
    return () => controller.abort();
  }, []);

  if (state.status !== "ready") return null;
  const { entries } = state;
  const mine = isAuthenticated && user?.name ? entries.find((entry) => entry.name === user.name) : null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="premium-glass mt-4 overflow-hidden rounded-[24px] p-4"
      aria-label="Community leaderboard"
    >
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-300/80 to-amber-500/70 text-white shadow-[0_10px_24px_rgba(217,154,31,.35)]">
          <Trophy className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-amber-200/80">Community board</p>
          <p className="mt-0.5 text-sm font-black text-white">{entries.length ? "The race is on" : "The board is waiting"}</p>
        </div>
        <button onClick={() => navigate("/leaderboard")} className="flex min-h-11 items-center gap-1 rounded-xl px-2 text-[10px] font-black text-[#86d3ed]">
          All ranks <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {entries.length > 0 ? (
        <div className="mt-3 space-y-1.5">
          {entries.map((entry, index) => {
            const isMine = mine && entry.rank === mine.rank && entry.name === mine.name;
            return (
              <motion.div
                key={`${entry.rank}-${entry.name}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + index * 0.07 }}
                className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${isMine ? "border border-[#03bffc]/40 bg-[#024fc0]/25" : "bg-black/15"}`}
              >
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-xs font-black ${entry.rank === 1 ? "bg-amber-300/20 text-amber-200" : "bg-white/[.05] text-white/50"}`}>
                  {entry.rank <= 3 ? <Medal className="h-4 w-4" /> : entry.rank}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-bold text-white">{entry.name}{isMine ? " · you" : ""}</span>
                <span className="tnum text-sm font-black text-[#86d3ed]">{Number(entry.value).toLocaleString()}</span>
              </motion.div>
            );
          })}
          <p className="pt-1 text-center text-[10px] font-semibold text-white/35">
            {isAuthenticated
              ? mine ? "That's you up there. Defend the spot." : "Your signed-in games post here automatically."
              : "Sign in and your games post to the board."}
          </p>
        </div>
      ) : (
        <div className="mt-3 rounded-2xl bg-black/15 px-4 py-3 text-center">
          <Crown className="mx-auto h-6 w-6 text-amber-200/70" />
          <p className="mt-2 text-sm font-bold leading-5 text-white/80">No names on the board yet — the #1 spot is wide open.</p>
          <button
            onClick={() => navigate(isAuthenticated ? "/daily" : "/login")}
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-2xl bg-white px-4 text-xs font-black text-[#024fc0] transition active:scale-[.985]"
          >
            <Sparkles className="h-4 w-4" /> {isAuthenticated ? "Play a game to claim it" : "Sign in to claim it"}
          </button>
        </div>
      )}
    </motion.section>
  );
}
