import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Share2, Sparkles, Trophy } from "lucide-react";
import AmbientBackground from "@/components/lumina/AmbientBackground";
import BottomNav from "@/components/lumina/BottomNav";
import TrophyArt from "@/components/lumina/TrophyArt";
import { usePlayer } from "@/context/PlayerContext";
import {
  evaluateTrophies,
  loadTrophyCase,
  markTrophyCaseSeen,
  recordTrophyAwards,
} from "@/lib/trophies";
import { buildTrophyShareText, shareText } from "@/lib/shareStats";
import { todayKey } from "@/lib/playerProgress";

function formatDate(key) {
  if (!key) return "";
  const [y, m, d] = key.split("-").map(Number);
  if (!y || !m || !d) return "";
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function TrophyCase() {
  const navigate = useNavigate();
  const { player } = usePlayer();
  const [shared, setShared] = useState("");
  // Fresh trophies (awarded, not yet seen in the case) are captured on
  // first render so they gleam through this whole visit; the seen flag
  // is then cleared so the next visit opens calm.
  const [freshIds] = useState(() => {
    const records = loadTrophyCase();
    return new Set(Object.entries(records).filter(([, r]) => r && !r.seen).map(([id]) => id));
  });

  const trophies = useMemo(() => evaluateTrophies(player), [player]);
  const records = useMemo(() => loadTrophyCase(), [player]);
  const earned = trophies.filter((trophy) => trophy.earned);
  const fresh = earned.filter((trophy) => freshIds.has(trophy.id));

  useEffect(() => {
    // Backfill safety net: if the watcher hasn't recorded an earned
    // trophy yet (deep link, first case visit), record it now — as
    // already-seen when it predates this visit's fresh set.
    const missing = earned
      .map((trophy) => trophy.id)
      .filter((id) => !loadTrophyCase()[id]);
    if (missing.length) recordTrophyAwards(missing, todayKey(), { seen: true });
    const timer = setTimeout(() => markTrophyCaseSeen(), 4000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const share = async () => {
    const result = await shareText({ title: "My Lumina Trophy Case", text: buildTrophyShareText(player, trophies) });
    if (result === "clipboard") {
      setShared("Copied — paste it anywhere.");
      setTimeout(() => setShared(""), 2600);
    }
  };

  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-5 pb-32 pt-[max(22px,env(safe-area-inset-top))]">
      <AmbientBackground />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <header className="flex items-center gap-3">
          <button onClick={() => navigate("/profile")} aria-label="Back to profile" className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/[.05] text-white/70">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase tracking-[.24em] text-amber-200/80">The trophy case</p>
            <h1 className="mt-0.5 text-3xl font-black tracking-tight text-white">Your shelf</h1>
          </div>
          <button onClick={share} className="flex min-h-11 items-center gap-2 rounded-2xl bg-white px-3.5 text-xs font-black text-[#024fc0] transition active:scale-[.97]">
            <Share2 className="h-4 w-4" /> Share
          </button>
        </header>
        {shared && <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-emerald-200"><CheckCircle2 className="h-4 w-4" />{shared}</p>}

        <section className="premium-glass lumina-hero relative mt-5 overflow-hidden rounded-[28px] p-5">
          <div className="relative flex items-end justify-between gap-4">
            <div>
              <p className="tnum font-display text-5xl font-black leading-none text-white">{earned.length}<span className="text-2xl text-white/45"> of {trophies.length}</span></p>
              <p className="mt-2 text-sm font-bold text-white/70">trophies earned — every one of them real play.</p>
            </div>
            <Trophy className="h-10 w-10 shrink-0 text-amber-300/80" />
          </div>
          <div className="relative mt-4 h-2.5 overflow-hidden rounded-full bg-black/25">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${trophies.length ? (earned.length / trophies.length) * 100 : 0}%` }}
              transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
              className="h-full rounded-full bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500"
            />
          </div>
          {fresh.length > 0 && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative mt-3 flex items-center gap-2 rounded-2xl border border-amber-300/25 bg-amber-400/10 px-3.5 py-2.5 text-xs font-bold text-amber-100"
            >
              <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
              Just landed: {fresh.map((trophy) => trophy.name).join(" · ")} — still warm on the shelf.
            </motion.p>
          )}
        </section>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {trophies.map((trophy, index) => {
            const isFresh = trophy.earned && freshIds.has(trophy.id);
            const record = records[trophy.id];
            return (
              <motion.div
                key={trophy.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + index * 0.04 }}
                className={`premium-glass relative overflow-hidden rounded-[26px] p-4 text-center ${isFresh ? "trophy-fresh border border-amber-300/35" : ""}`}
              >
                {trophy.earned && (
                  <span
                    aria-hidden="true"
                    className="trophy-shine-bar"
                    style={{ animationDelay: `${0.35 + index * 0.12}s` }}
                  />
                )}
                {isFresh && (
                  <span className="absolute right-3 top-3 z-10 rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-950 shadow-[0_6px_16px_rgba(217,154,31,.5)]">
                    New
                  </span>
                )}
                <div className="relative mx-auto grid h-24 place-items-center">
                  <motion.div
                    initial={trophy.earned ? { scale: 0.6, rotate: -6 } : false}
                    animate={trophy.earned ? { scale: 1, rotate: 0 } : {}}
                    transition={{ type: "spring", stiffness: 220, damping: 15, delay: 0.15 + index * 0.04 }}
                  >
                    <TrophyArt art={trophy.art} metal={trophy.metal} earned={trophy.earned} size={84} />
                  </motion.div>
                </div>
                <h3 className={`relative mt-1 text-sm font-black ${trophy.earned ? "text-white" : "text-white/45"}`}>{trophy.name}</h3>
                {trophy.earned ? (
                  <p className="relative mt-1 text-[10px] font-bold uppercase tracking-wider text-amber-200/80">
                    {record?.date ? `Earned ${formatDate(record.date)}` : "In your case"}
                  </p>
                ) : (
                  <p className="relative mt-1 text-[11px] font-semibold leading-4 text-white/40">{trophy.goal}</p>
                )}
                <p className="relative mt-2 text-[9px] font-black uppercase tracking-[.18em] text-white/25">{trophy.metal}</p>
              </motion.div>
            );
          })}
        </div>

        <p className="mt-5 text-center text-[10px] leading-5 text-white/30">
          Trophies are earned by playing — streaks, levels, records and full workouts. Nothing here can be bought.
        </p>
      </div>
      <BottomNav />
    </main>
  );
}
