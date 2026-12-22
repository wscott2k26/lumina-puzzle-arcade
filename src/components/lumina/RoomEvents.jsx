import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, ChevronRight, Shield } from "lucide-react";
import GameAvatar from "@/components/lumina/GameAvatar";
import TrophyImage from "@/components/lumina/TrophyImage";
import { usePlayer } from "@/context/PlayerContext";
import { todayKey } from "@/lib/playerProgress";
import {
  GIFT_REWARD,
  WEEKLY_REWARD,
  formatCountdown,
  giftClaimedOn,
  msUntilMidnight,
  msUntilWeekEnd,
  nextTrophy,
  weeklyProgress,
} from "@/lib/gardenRoom";
import { celebrateClear, celebrateMilestone } from "@/lib/celebrations";

// ————————————————————————————————————————————————————————————————
// The room's shelves — density of want, honestly (owner, Dec 22
// 2026). Royal Match fills its throne room with glowing objects
// and countdowns; every object here is REAL:
//   • Her Daily Gift chest — one per real day, pays real Lumens
//     and XP into the player's balances, then counts down to the
//     real next midnight.
//   • The Weekly Challenge medallion — train 5 days this week
//     (real activeDates), ring + countdown to the real week end,
//     real reward on completion.
//   • The Next Trophy tracker — the player's actual closest
//     trophy with its actual progress.
//   • The Streak Shield medallion — the real shield count from
//     the shipped shield system.
// The game mascots gather on the shelves while she hosts.
// ————————————————————————————————————————————————————————————————

function useNow(stepMs = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), stepMs);
    return () => clearInterval(timer);
  }, [stepMs]);
  return now;
}

function WeeklyRing({ fraction }) {
  const size = 104;
  const r = 47;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="pointer-events-none absolute inset-0 -rotate-90" aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="6" />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke="#ffd34d" strokeWidth="6" strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.min(1, Math.max(0, fraction)))}
        style={{ transition: "stroke-dashoffset .8s ease", filter: "drop-shadow(0 0 6px rgba(255,211,77,.6))" }}
      />
    </svg>
  );
}

export default function RoomEvents() {
  const navigate = useNavigate();
  const { player, claimDailyGift, claimWeeklyReward, shields, streakAtRiskNow } = usePlayer();
  const now = useNow();
  const date = todayKey(now);
  const giftClaimed = giftClaimedOn(player, date);
  const weekly = weeklyProgress(player, date);
  const next = nextTrophy(player);

  const onGift = () => {
    if (giftClaimed) return;
    claimDailyGift();
    celebrateClear({ intensity: 2 });
  };
  const onWeekly = () => {
    claimWeeklyReward();
    celebrateMilestone({ kind: "achievement", label: "Weekly challenge complete" });
  };

  return (
    <section aria-label="In the garden room" className="relative mt-5">
      <div className="flex justify-center">
        <span className="name-plate rounded-full px-4 py-1.5 font-display text-[11px] font-black uppercase tracking-[.22em] text-amber-100">
          The Garden Room
        </span>
      </div>

      {/* ——— Top shelf: her gift + the weekly challenge ——— */}
      <div className="relative mt-3">
        <div className="pointer-events-none absolute -top-7 right-0 z-10 hidden min-[380px]:block">
          <div className="room-perch">
            <GameAvatar kind="quiz" size={46} />
          </div>
        </div>
        <div className="flex items-end gap-2 px-1">
          <motion.button
            type="button"
            whileTap={giftClaimed ? undefined : { scale: 0.95 }}
            onClick={onGift}
            disabled={giftClaimed}
            className="relative flex w-[124px] shrink-0 flex-col items-center text-center"
            aria-label={giftClaimed ? "Daily gift claimed — next gift at midnight" : `Open her daily gift: ${GIFT_REWARD.lumens} Lumens and ${GIFT_REWARD.xp} XP`}
          >
            <img
              src="/trophies/gift-chest.webp"
              alt=""
              width={104}
              height={104}
              draggable={false}
              className={giftClaimed ? "opacity-75 saturate-[.6]" : "gift-invite"}
            />
            {giftClaimed ? (
              <>
                <span className="mt-1 flex items-center gap-1 text-[10px] font-black uppercase tracking-[.14em] text-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" />Gift claimed
                </span>
                <span className="timer-ribbon tnum mt-1.5 px-2.5 py-1 font-display text-[11px] font-black">
                  Next {formatCountdown(msUntilMidnight(now))}
                </span>
              </>
            ) : (
              <>
                <span className="ribbon-red rounded-full px-3 py-1 font-display text-[11px] font-black uppercase tracking-wide text-white">
                  Daily gift
                </span>
                <span className="mt-1.5 text-[10px] font-bold leading-tight text-white/65">
                  +{GIFT_REWARD.lumens} Lumens · +{GIFT_REWARD.xp} XP
                </span>
              </>
            )}
          </motion.button>

          <div className="min-w-0 flex-1 pb-0.5">
            <div className="flex items-center gap-2.5">
              <div className="relative shrink-0" style={{ width: 104, height: 104 }}>
                <img src="/trophies/weekly-medal.webp" alt="" width={104} height={104} draggable={false} className="h-full w-full object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,.5)]" />
                <WeeklyRing fraction={weekly.fraction} />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-black uppercase tracking-[.2em] text-[#a8e063]/90">Weekly challenge</p>
                <p className="mt-0.5 font-display text-[15px] font-black leading-tight text-white">Train {weekly.goal} days this week</p>
                <p className="tnum mt-1 text-[11px] font-bold text-white/70">
                  {weekly.done} of {weekly.goal} days
                </p>
                <span className="timer-ribbon tnum mt-1.5 inline-block px-2.5 py-0.5 font-display text-[10.5px] font-black">
                  Ends {formatCountdown(msUntilWeekEnd(date, now))}
                </span>
              </div>
            </div>
            {weekly.complete && !weekly.claimed && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={onWeekly}
                className="mt-2 min-h-11 w-full rounded-2xl bg-gradient-to-b from-[#5fe85c] to-[#1db954] font-display text-[13px] font-black text-white shadow-[inset_0_2px_0_rgba(255,255,255,.5),inset_0_-4px_0_rgba(0,60,0,.35),0_5px_0_#0a5c0a,0_12px_20px_rgba(0,0,0,.4)]"
              >
                Claim +{WEEKLY_REWARD.lumens} Lumens · +{WEEKLY_REWARD.xp} XP
              </motion.button>
            )}
            {weekly.claimed && (
              <p className="mt-2 flex items-center gap-1.5 text-[11px] font-black text-emerald-200">
                <CheckCircle2 className="h-4 w-4" />Weekly reward claimed — see you Monday
              </p>
            )}
          </div>
        </div>
        <div className="shelf-plank mt-1 h-3.5" aria-hidden="true" />
      </div>

      {/* ——— Lower shelf: next trophy + streak shields ——— */}
      <div className="relative mt-4">
        <div className="pointer-events-none absolute -top-6 left-1 z-10">
          <div className="room-perch room-perch-slow">
            <GameAvatar kind="memory" size={42} />
          </div>
        </div>
        <div className="flex items-end gap-2 px-1">
          {next ? (
            <button
              type="button"
              onClick={() => navigate("/trophies")}
              className="flex min-w-0 flex-1 items-center gap-2.5 pb-0.5 text-left"
              aria-label={`Next trophy: ${next.name}. ${next.label}. Open the trophy case.`}
            >
              <TrophyImage id={next.id} earned={false} size={62} className="shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-[9px] font-black uppercase tracking-[.2em] text-white/50">Next trophy</span>
                <span className="block truncate font-display text-[15px] font-black leading-tight text-white">{next.name}</span>
                <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-white/10">
                  <span className="block h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-700" style={{ width: `${Math.round(next.fraction * 100)}%` }} />
                </span>
                <span className="tnum mt-1 block text-[11px] font-bold text-amber-100/85">{next.label}</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-white/30" />
            </button>
          ) : (
            <div className="flex min-w-0 flex-1 items-center gap-2.5 pb-0.5">
              <TrophyImage id="seal" earned size={62} className="shrink-0" />
              <span className="min-w-0">
                <span className="block text-[9px] font-black uppercase tracking-[.2em] text-white/50">Trophy case</span>
                <span className="block font-display text-[15px] font-black leading-tight text-white">Every trophy earned</span>
                <span className="mt-1 block text-[11px] font-bold text-amber-100/85">The case is full — legendary.</span>
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="flex w-[86px] shrink-0 flex-col items-center pb-0.5 text-center"
            aria-label={`${shields} Streak Shields ready. Open your profile to manage shields.`}
          >
            <span className={`medal-ring ${streakAtRiskNow ? "animate-pulse" : ""}`} style={{ width: 56, height: 56 }}>
              <span className="medal-core grid h-full w-full place-items-center" style={{ background: "radial-gradient(circle at 32% 26%, #7dd3fc, #0369a1 78%)" }}>
                <Shield className="h-6 w-6 text-white" />
              </span>
            </span>
            <span className="tnum mt-1.5 font-display text-[13px] font-black leading-none text-white">×{shields} shields</span>
            <span className={`mt-1 text-[9.5px] font-black uppercase leading-tight tracking-[.1em] ${streakAtRiskNow ? "text-amber-300" : "text-white/50"}`}>
              {streakAtRiskNow ? "Streak at risk tonight" : `${player.streak}-day streak`}
            </span>
          </button>
        </div>
        <div className="shelf-plank mt-1 h-3.5" aria-hidden="true" />
      </div>
    </section>
  );
}
