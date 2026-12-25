import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Binary,
  Calculator,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Crown,
  Hand,
  Hash,
  History,
  Layers,
  ListOrdered,
  Lock,
  Music,
  Palette,
  Puzzle,
  Scale,
  Shapes,
  Shuffle,
  Split,
  SwatchBook,
  Timer,
  Type,
  Zap,
} from "lucide-react";
import AmbientBackground from "@/components/lumina/AmbientBackground";
import BottomNav from "@/components/lumina/BottomNav";
import { usePlayer } from "@/context/PlayerContext";
import { studioGameTheme } from "@/lib/gameThemes";
import { FREE_LAB_DAILY_ALLOWANCE } from "@/lib/premium";
import { STUDIO_DRILLS, STUDIO_GAMES, studioGamesBySkill } from "@/lib/studioCatalog";

const LABELS = {
  focus: "Focus",
  speed: "Speed",
  memory: "Memory",
  math: "Math",
  logic: "Logic",
  words: "Words",
};

// One glyph per game — a game's face is its own (Standard §2).
const GAME_ICONS = {
  palette: Palette,
  swatch: SwatchBook,
  shapes: Shapes,
  compass: Compass,
  hash: Hash,
  hand: Hand,
  timer: Timer,
  "list-ordered": ListOrdered,
  zap: Zap,
  history: History,
  calculator: Calculator,
  scale: Scale,
  binary: Binary,
  puzzle: Puzzle,
  layers: Layers,
  split: Split,
  type: Type,
  shuffle: Shuffle,
  music: Music,
};

export function GameGlyph({ type, className = "h-6 w-6" }) {
  const theme = studioGameTheme(type);
  const Icon = GAME_ICONS[theme.icon] || Palette;
  return <Icon className={className} />;
}

export default function StudioLab() {
  const navigate = useNavigate();
  const { isPremium, labAccess, labPlayedToday } = usePlayer();
  const groups = studioGamesBySkill();
  const [expanded, setExpanded] = useState(null);
  const usedToday = labPlayedToday.length;
  const leftToday = Math.max(0, FREE_LAB_DAILY_ALLOWANCE - usedToday);
  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-5 pb-32 pt-[max(22px,env(safe-area-inset-top))]">
      <AmbientBackground />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <header>
          <p className="text-[10px] font-black uppercase tracking-[.24em] text-[#86d3ed]/70">Skill lab</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-white">
            {STUDIO_GAMES.length} games · {STUDIO_DRILLS.length} levels
          </h1>
          <p className="mt-2 text-sm leading-5 text-white/45">
            Nineteen real games, every one plays different. Open a game and climb its levels.
          </p>
        </header>
        {isPremium ? (
          <div className="premium-glass mt-4 flex items-center gap-3 rounded-[22px] p-4">
            <Crown className="h-5 w-5 shrink-0 text-[#fbbf24]" />
            <p className="text-xs font-bold leading-5 text-white/70">Premium is on — every level is unlimited, every day.</p>
          </div>
        ) : (
          <button onClick={() => navigate("/premium")} className="premium-glass mt-4 flex w-full items-center gap-3 rounded-[22px] p-4 text-left">
            <Crown className="h-5 w-5 shrink-0 text-[#fbbf24]" />
            <p className="min-w-0 flex-1 text-xs font-bold leading-5 text-white/70">
              {leftToday > 0
                ? <><span className="tnum text-white">{leftToday} of {FREE_LAB_DAILY_ALLOWANCE}</span> free drills left today. Levels you've played stay open. Premium makes the lab unlimited.</>
                : <>Today's free drills are used up — played levels stay open, and the rest unlock at midnight. Premium makes the lab unlimited.</>}
            </p>
            <ChevronRight className="h-4 w-4 shrink-0 text-white/35" />
          </button>
        )}
        {Object.keys(LABELS).map((skill) => {
          const skillGames = groups[skill] || [];
          return (
            <section key={skill} className="mt-6">
              <div className="flex items-end justify-between">
                <h2 className="text-xl font-black text-white">{LABELS[skill]}</h2>
                <span className="text-[10px] font-black uppercase tracking-wider text-white/30">
                  {skillGames.length} {skillGames.length === 1 ? "game" : "games"}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {skillGames.map(({ game, variants }, index) => {
                  const theme = studioGameTheme(game.id);
                  const playedCount = variants.filter((drill) => labPlayedToday.includes(drill.slug)).length;
                  const isOpen = expanded === `${skill}:${game.id}`;
                  return (
                    <motion.button
                      key={game.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.02 }}
                      whileTap={{ scale: 0.975 }}
                      onClick={() => setExpanded(isOpen ? null : `${skill}:${game.id}`)}
                      aria-expanded={isOpen}
                      className="skill-world min-h-[148px] rounded-[22px] p-4 text-left"
                      style={{ "--world-from": theme.from, "--world-to": theme.to, "--world-glow": theme.glow }}
                    >
                      <div className="relative z-10">
                        <div className="flex items-start justify-between gap-2">
                          <span className="grid h-[46px] w-[46px] place-items-center rounded-2xl border border-white/25 bg-black/25 text-white shadow-[inset_0_1px_0_rgba(255,255,255,.25)]">
                            <GameGlyph type={game.id} />
                          </span>
                          <span className="skill-chip">{LABELS[skill]}</span>
                        </div>
                        <h3 className="mt-3 text-base font-black leading-5 text-white">{game.title}</h3>
                        <p className="mt-1 text-[11px] leading-4 text-white/70">{game.blurb}</p>
                        <p className="mt-3 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-white/80">
                          {playedCount > 0 && <><Check className="h-3 w-3" /> {playedCount}/{variants.length} today · </>}
                          {variants.length} levels
                          <ChevronDown className={`h-3 w-3 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
              <AnimatePresence initial={false}>
                {skillGames
                  .filter(({ game }) => expanded === `${skill}:${game.id}`)
                  .map(({ game, variants }) => {
                    const theme = studioGameTheme(game.id);
                    return (
                      <motion.div
                        key={`levels-${game.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3 space-y-2">
                          {variants.map((drill) => {
                            const access = labAccess(drill.slug);
                            const playedToday = labPlayedToday.includes(drill.slug);
                            return (
                              <button
                                key={drill.slug}
                                onClick={() => (access.allowed ? navigate(`/lab/${drill.slug}`, { state: { from: "/lab" } }) : navigate("/premium"))}
                                className="flex w-full items-center gap-3 rounded-2xl border border-white/12 bg-white/[.05] px-4 py-3 text-left transition active:scale-[.99]"
                              >
                                <span
                                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[11px] font-black text-white"
                                  style={{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }}
                                >
                                  {drill.level}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-sm font-black text-white">
                                    Level {drill.level} · {drill.title}
                                  </span>
                                  <span className="block truncate text-[11px] text-white/50">{drill.desc}</span>
                                </span>
                                {access.allowed ? (
                                  playedToday ? (
                                    <span className="flex shrink-0 items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-200"><Check className="h-3 w-3" /> Played</span>
                                  ) : (
                                    <ChevronRight className="h-4 w-4 shrink-0 text-white/40" />
                                  )
                                ) : (
                                  <span className="flex shrink-0 items-center gap-1 text-[10px] font-black uppercase tracking-wider text-white/60"><Lock className="h-3 w-3" /> Premium</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    );
                  })}
              </AnimatePresence>
            </section>
          );
        })}
      </div>
      <BottomNav />
    </main>
  );
}
