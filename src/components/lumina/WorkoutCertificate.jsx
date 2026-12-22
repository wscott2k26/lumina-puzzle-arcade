import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Share2, X } from "lucide-react";
import { formatGoal, levelFromXp, todayKey } from "@/lib/playerProgress";
import { buildCertificateShareText, shareText } from "@/lib/shareStats";

// The Daily Workout Certificate — a real award document, presented
// like one: it arrives with a small ceremony (settle-in spring, a
// sweep of light across the seal), reads like a document you'd frame,
// and carries only numbers the player actually earned today.
export default function WorkoutCertificate({ player, user, challenges, onClose }) {
  const [shared, setShared] = useState("");
  const completedIds = new Set(player?.daily?.completed || []);
  const todays = (challenges || []).filter((challenge) => completedIds.has(challenge.id));
  const gamesCompleted = todays.length || completedIds.size;
  const totalGames = (challenges || []).length || 5;
  const challengeXp = todays.reduce((sum, challenge) => sum + Number(challenge.rewardXp || 0), 0);
  const xpEarned = challengeXp + (player?.daily?.claimed ? 350 : 0);
  const level = levelFromXp(player?.xp || 0);
  const name = user?.name || "Brain Athlete";
  const dateKey = player?.daily?.date || todayKey();
  const [y, m, d] = dateKey.split("-").map(Number);
  const dateLabel = new Date(y, (m || 1) - 1, d || 1).toLocaleDateString(undefined, {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  });

  const share = async () => {
    const result = await shareText({
      title: "Lumina Daily Workout Certificate",
      text: buildCertificateShareText({
        name, dateLabel, gamesCompleted, totalGames, xpEarned, streak: player?.streak || 0, level,
      }),
    });
    if (result === "clipboard") {
      setShared("Copied — paste it anywhere.");
      setTimeout(() => setShared(""), 2600);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#050914]/85 px-4 py-8 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Daily workout certificate"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 34, scale: 0.92, rotate: -1.6 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 190, damping: 19 }}
        className="w-full max-w-md"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="cert-doc relative overflow-hidden rounded-[22px] bg-[#faf5e9] p-2.5 shadow-[0_40px_90px_rgba(0,0,0,.55)]">
          <span aria-hidden="true" className="cert-shine" />
          <div className="relative rounded-[16px] border-2 border-[#c9a227] px-5 py-6 text-center text-[#1d2a4a]">
            <div className="pointer-events-none absolute inset-1.5 rounded-[12px] border border-[#c9a227]/50" />
            <div className="relative">
              <div className="flex items-center justify-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-[11px] bg-gradient-to-br from-[#03bffc] via-[#024fc0] to-[#7c3aed] font-display text-base font-black text-white">L</span>
                <div className="text-left">
                  <p className="font-display text-[13px] font-black uppercase leading-none tracking-[.14em]">Lumina</p>
                  <p className="mt-1 text-[8.5px] font-bold uppercase leading-none tracking-[.24em] text-[#1d2a4a]/55">Brain Games · Storm And Me Studios</p>
                </div>
              </div>

              <p className="mt-5 text-[10px] font-black uppercase tracking-[.34em] text-[#97791c]">Certificate of Achievement</p>
              <p className="mt-4 text-[11px] font-semibold text-[#1d2a4a]/60">Proudly presented to</p>
              <h2 className="mt-1 font-display text-[34px] font-black leading-tight text-[#13203f]">{name}</h2>
              <p className="mx-auto mt-2 max-w-[290px] text-[12px] leading-5 text-[#1d2a4a]/70">
                for completing the full Lumina Daily Workout — five games, one focused mind — on {dateLabel}.
              </p>

              <div className="mx-auto mt-5 grid max-w-[320px] grid-cols-3 gap-2">
                <div className="rounded-xl border border-[#c9a227]/35 bg-white/60 px-2 py-2.5">
                  <p className="tnum font-display text-lg font-black leading-none">{gamesCompleted}/{totalGames}</p>
                  <p className="mt-1 text-[8.5px] font-black uppercase tracking-[.14em] text-[#1d2a4a]/50">Games</p>
                </div>
                <div className="rounded-xl border border-[#c9a227]/35 bg-white/60 px-2 py-2.5">
                  <p className="tnum font-display text-lg font-black leading-none">+{xpEarned.toLocaleString()}</p>
                  <p className="mt-1 text-[8.5px] font-black uppercase tracking-[.14em] text-[#1d2a4a]/50">XP earned</p>
                </div>
                <div className="rounded-xl border border-[#c9a227]/35 bg-white/60 px-2 py-2.5">
                  <p className="tnum font-display text-lg font-black leading-none">{Number(player?.streak || 0)} days</p>
                  <p className="mt-1 text-[8.5px] font-black uppercase tracking-[.14em] text-[#1d2a4a]/50">Streak · Lv {level}</p>
                </div>
              </div>

              {todays.length > 0 && (
                <div className="mx-auto mt-4 max-w-[320px] text-left">
                  <p className="text-center text-[8.5px] font-black uppercase tracking-[.22em] text-[#1d2a4a]/45">Today&rsquo;s events</p>
                  <ul className="mt-2 space-y-1">
                    {todays.map((challenge) => (
                      <li key={challenge.id} className="flex items-baseline justify-between gap-3 text-[11px]">
                        <span className="font-bold text-[#1d2a4a]/85">{challenge.title}</span>
                        <span className="shrink-0 font-semibold text-[#1d2a4a]/50">{formatGoal(challenge)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 flex items-end justify-between gap-4 px-1">
                <div className="text-left">
                  <p className="font-display text-[15px] font-black italic leading-none text-[#13203f]/80">The Lumina Coaching Team</p>
                  <p className="mt-1.5 border-t border-[#1d2a4a]/25 pt-1 text-[8.5px] font-bold uppercase tracking-[.18em] text-[#1d2a4a]/45">Coaching staff</p>
                </div>
                <svg viewBox="0 0 72 72" className="h-16 w-16 shrink-0" role="img" aria-label="Lumina gold seal">
                  <circle cx="36" cy="36" r="24" fill="#c9a227" />
                  <circle cx="36" cy="36" r="24" fill="none" stroke="#97791c" strokeWidth="2" />
                  <circle cx="36" cy="36" r="18.5" fill="none" stroke="#faf5e9" strokeWidth="1.4" opacity="0.8" />
                  {Array.from({ length: 12 }, (_, i) => {
                    const angle = (i * 30 * Math.PI) / 180;
                    return <circle key={i} cx={36 + 21 * Math.cos(angle)} cy={36 + 21 * Math.sin(angle)} r="1.6" fill="#97791c" />;
                  })}
                  <text x="36" y="44" textAnchor="middle" fontSize="24" fontWeight="900" fill="#faf5e9" fontFamily="'Baloo 2', sans-serif">L</text>
                  <path d="M24 56l-4 12 9-5 4 6M48 56l4 12-9-5-4 6" fill="#b03a2e" opacity="0.9" transform="translate(0 -4)" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {shared && <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs font-bold text-emerald-200"><CheckCircle2 className="h-4 w-4" />{shared}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button onClick={share} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white font-display text-sm font-black text-[#024fc0] transition active:scale-[.985]">
            <Share2 className="h-4 w-4" /> Share certificate
          </button>
          <button onClick={onClose} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[.07] text-sm font-bold text-white/80 transition active:scale-[.985]">
            <X className="h-4 w-4" /> Back to today
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
