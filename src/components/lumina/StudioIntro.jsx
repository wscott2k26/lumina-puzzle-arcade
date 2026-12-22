import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { soundOn } from "@/lib/gameFeedback";

const INTRO_KEY = "storm-and-me-studios-intro-v1";
// The lightning strike lands at 27% of the 2.3s card animation (see
// @keyframes studio-strike / studio-flash in index.css) — the thunder
// is scheduled for the same instant.
const STRIKE_MS = 620;
const HOLD_MS = 2300;
const REDUCED_HOLD_MS = 900;

export default function StudioIntro() {
  const [visible, setVisible] = useState(() => {
    try { return sessionStorage.getItem(INTRO_KEY) !== "seen"; } catch { return true; }
  });
  const audioRef = useRef(null);
  const timersRef = useRef([]);

  const dismiss = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    if (audioRef.current) {
      // Skipping also silences a thunder hit that has not landed yet,
      // so a tap can never trigger a delayed blast.
      try { audioRef.current.pause(); audioRef.current.currentTime = 0; } catch { /* best effort */ }
      audioRef.current = null;
    }
    try { sessionStorage.setItem(INTRO_KEY, "seen"); } catch { /* best effort */ }
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    const reduced = typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

    if (!reduced && soundOn()) {
      try {
        // Real recorded thunderclap — see public/sounds/CREDITS.md.
        const audio = new Audio("/sounds/storm-thunder.mp3");
        audio.preload = "auto";
        audio.volume = 0.9;
        audioRef.current = audio;
        timersRef.current.push(window.setTimeout(() => {
          try {
            const played = audio.play();
            // WKWebView / browsers may block audio before the first user
            // interaction. That is fine: fail silently, card still plays.
            if (played && typeof played.catch === "function") played.catch(() => {});
          } catch { /* silent by design */ }
        }, STRIKE_MS));
      } catch { /* sound is a garnish, never a blocker */ }
    }

    timersRef.current.push(window.setTimeout(dismiss, reduced ? REDUCED_HOLD_MS : HOLD_MS));
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
  }, [visible, dismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="studio-intro fixed inset-0 z-[9999] grid cursor-pointer place-items-center overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.025, filter: "blur(6px)" }}
          transition={{ duration: .55, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Storm And Me Studios"
          role="button"
          onClick={dismiss}
        >
          <div className="studio-intro-grain" />
          <div className="studio-intro-flash" />
          <div className="studio-intro-stage relative z-10 flex flex-col items-center px-8 text-center">
            <img
              className="studio-intro-logo"
              src="/storm-and-me-logo.webp"
              alt=""
              draggable="false"
            />
            <h1 className="studio-intro-word mt-1 font-display text-[34px] font-black leading-none tracking-[.08em] text-white">
              STORM AND ME
            </h1>
            <p className="studio-intro-sub mt-2.5 font-display text-[15px] font-extrabold uppercase tracking-[.58em] text-[#ffcf3f]">
              Studios
            </p>
            <div className="studio-intro-line mt-5" />
            <p className="studio-intro-presents mt-4 text-[10px] font-bold uppercase tracking-[.3em] text-white/40">
              Presents
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
