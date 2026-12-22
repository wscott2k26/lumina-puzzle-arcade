import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Share2, Sparkles } from "lucide-react";
import AmbientBackground from "@/components/lumina/AmbientBackground";
import BottomNav from "@/components/lumina/BottomNav";
import TrophyImage from "@/components/lumina/TrophyImage";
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

function chunk(list, size) {
  const rows = [];
  for (let i = 0; i < list.length; i += size) rows.push(list.slice(i, i + size));
  return rows;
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

  // The hero of the room: the freshest trophy if one just landed,
  // else the most recent addition to the case.
  const hero = fresh[0]
    || [...earned].sort((a, b) => String(records[b.id]?.date || "").localeCompare(String(records[a.id]?.date || "")))[0]
    || null;
  const heroIsFresh = Boolean(hero && freshIds.has(hero.id));
  const shelves = chunk(trophies, 3);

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

        {/* ——— The stage: the newest piece under the lights ——— */}
        <section className="scene-arch relative mt-5 px-5 pb-5 pt-4 text-center">
          <div className="relative flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[.22em] text-amber-200/85">
            <Sparkles className="h-3.5 w-3.5" />
            {heroIsFresh ? "Just landed" : hero ? "Latest addition" : "The case is waiting"}
          </div>
          <p className="tnum relative mt-1 font-display text-lg font-black text-white">
            {earned.length} <span className="text-white/50">of {trophies.length} trophies</span>
          </p>
          <div className="relative mx-auto mt-1 h-2 w-44 overflow-hidden rounded-full bg-black/30">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${trophies.length ? (earned.length / trophies.length) * 100 : 0}%` }}
              transition={{ duration: 0.9, ease: "easeOut", delay: 0.25 }}
              className="h-full rounded-full bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500"
            />
          </div>

          <div className="relative mx-auto mt-2 grid h-52 place-items-center">
            <div className="trophy-rays" aria-hidden="true" />
            <div className="absolute h-44 w-44 rounded-full bg-[radial-gradient(closest-side,rgba(255,178,44,.34),transparent)] blur-md" aria-hidden="true" />
            {hero ? (
              <motion.div
                initial={{ scale: 0.55, y: 26, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 170, damping: 15, delay: 0.15 }}
                className="relative"
              >
                <TrophyImage id={hero.id} earned size={188} />
                <span className="absolute inset-0 overflow-hidden" aria-hidden="true">
                  <span className="trophy-shine-bar" style={{ animationDelay: "0.7s" }} />
                </span>
              </motion.div>
            ) : (
              <div className="relative opacity-90">
                <TrophyImage id={trophies[0]?.id || "first-steps"} earned={false} size={168} />
              </div>
            )}
          </div>

          {hero ? (
            <>
              <h2 className="relative font-display text-[26px] font-black leading-tight text-white" style={{ textShadow: "0 2.5px 0 rgba(3,20,50,.85)" }}>
                {hero.name}
              </h2>
              <p className="relative mt-1 text-xs font-bold text-amber-100/85">
                {hero.goal} · {records[hero.id]?.date ? `Earned ${formatDate(records[hero.id].date)}` : "In your case"}
                {fresh.length > 1 ? ` · +${fresh.length - 1} more just landed` : ""}
              </p>
            </>
          ) : (
            <>
              <h2 className="relative font-display text-[24px] font-black leading-tight text-white" style={{ textShadow: "0 2.5px 0 rgba(3,20,50,.85)" }}>
                {trophies[0]?.name || "First Steps"}
              </h2>
              <p className="relative mt-1 text-xs font-bold text-white/60">{trophies[0]?.goal || "Play your first game"} — your first trophy is waiting.</p>
            </>
          )}
          <div className="shelf-plank relative mx-auto mt-4 h-4 w-64 max-w-full" aria-hidden="true" />
        </section>

        {/* ——— The shelves ——— */}
        <div className="mt-7 space-y-7">
          {shelves.map((row, shelfIndex) => (
            <section key={shelfIndex} aria-label={`Trophy shelf ${shelfIndex + 1}`}>
              <div className="flex items-end justify-center gap-1 px-1">
                {row.map((trophy, i) => {
                  const isFresh = trophy.earned && freshIds.has(trophy.id);
                  const record = records[trophy.id];
                  return (
                    <motion.div
                      key={trophy.id}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + shelfIndex * 0.08 + i * 0.05 }}
                      className="relative w-1/3 text-center"
                    >
                      <div className="relative mx-auto grid h-[104px] place-items-end justify-items-center">
                        {trophy.earned && (
                          <div className="absolute bottom-1 h-20 w-20 rounded-full bg-[radial-gradient(closest-side,rgba(255,178,44,.3),transparent)] blur-[3px]" aria-hidden="true" />
                        )}
                        <motion.div
                          initial={trophy.earned ? { scale: 0.6, rotate: -5 } : false}
                          animate={trophy.earned ? { scale: 1, rotate: 0 } : {}}
                          transition={{ type: "spring", stiffness: 220, damping: 15, delay: 0.2 + shelfIndex * 0.08 + i * 0.05 }}
                          className={`relative ${isFresh ? "trophy-fresh-img" : ""}`}
                        >
                          <TrophyImage id={trophy.id} earned={trophy.earned} size={96} />
                          {trophy.earned && (
                            <span className="absolute inset-0 overflow-hidden" aria-hidden="true">
                              <span className="trophy-shine-bar" style={{ animationDelay: `${0.5 + (shelfIndex * 3 + i) * 0.13}s` }} />
                            </span>
                          )}
                        </motion.div>
                        {isFresh && (
                          <span className="absolute -top-1 right-1 z-10 rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-950 shadow-[0_6px_16px_rgba(217,154,31,.5)]">
                            New
                          </span>
                        )}
                      </div>
                      <div className={`name-plate relative z-10 mx-auto mt-1.5 w-fit max-w-full rounded-lg px-2 py-1 ${trophy.earned ? "" : "name-plate-dim"}`}>
                        <p className={`truncate text-[10.5px] font-black leading-tight ${trophy.earned ? "text-amber-50" : "text-white/50"}`}>{trophy.name}</p>
                      </div>
                      {trophy.earned ? (
                        <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-amber-200/70">
                          {record?.date ? formatDate(record.date) : "Earned"} · {trophy.metal}
                        </p>
                      ) : (
                        <p className="mx-auto mt-1 max-w-[110px] text-[9.5px] font-semibold leading-tight text-white/38">{trophy.goal}</p>
                      )}
                    </motion.div>
                  );
                })}
                {row.length < 3 && Array.from({ length: 3 - row.length }, (_, i) => <div key={`empty-${i}`} className="w-1/3" />)}
              </div>
              <div className="shelf-plank relative z-0 mx-1 mt-2 h-[15px]" aria-hidden="true" />
            </section>
          ))}
        </div>

        <p className="mt-6 text-center text-[10px] leading-5 text-white/30">
          Trophies are earned by playing — streaks, levels, records and full workouts. Nothing here can be bought.
        </p>
      </div>
      <BottomNav />
    </main>
  );
}
