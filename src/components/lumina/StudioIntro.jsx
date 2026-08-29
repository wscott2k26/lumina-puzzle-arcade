import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const INTRO_KEY = "storm-and-me-studios-intro-v2";

export default function StudioIntro() {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    try { return sessionStorage.getItem(INTRO_KEY) !== "seen"; } catch { return true; }
  });

  useEffect(() => {
    if (!visible) return undefined;
    const duration = reducedMotion ? 420 : 1800;
    const timer = window.setTimeout(() => {
      try { sessionStorage.setItem(INTRO_KEY, "seen"); } catch { /* best effort */ }
      setVisible(false);
    }, duration);
    return () => window.clearTimeout(timer);
  }, [visible, reducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="sam-intro fixed inset-0 z-[9999] grid place-items-center overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? .18 : .32 }}
          aria-label="Storm And Me Studios presents Lumina"
        >
          <div className="sam-storm-glow" />
          {!reducedMotion && (
            <>
              <motion.div className="sam-cloud sam-cloud-left" initial={{ x: -90, opacity: 0 }} animate={{ x: 0, opacity: .9 }} transition={{ duration: .48, delay: .18 }} />
              <motion.div className="sam-cloud sam-cloud-right" initial={{ x: 90, opacity: 0 }} animate={{ x: 0, opacity: .82 }} transition={{ duration: .48, delay: .18 }} />
              <motion.div className="sam-lightning-flash" initial={{ opacity: 0 }} animate={{ opacity: [0, 0, .82, 0] }} transition={{ duration: .22, times: [0, .35, .5, 1], delay: .43 }} />
              <div className="sam-rain" />
            </>
          )}

          <motion.div
            className="relative z-10 flex flex-col items-center px-8 text-center"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: .94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: reducedMotion ? .18 : .42, delay: reducedMotion ? 0 : .28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="sam-mark" aria-hidden="true">
              <motion.div
                className="sam-ring"
                initial={{ scale: .72, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: reducedMotion ? .1 : .36, delay: reducedMotion ? 0 : .36 }}
              />
              <motion.svg
                className="sam-bolt"
                viewBox="0 0 100 120"
                initial={{ opacity: 0, scale: .7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: reducedMotion ? .12 : .16, delay: reducedMotion ? 0 : .48 }}
              >
                <path d="M58 4 18 68h29l-8 48 43-69H53L58 4Z" fill="currentColor" />
              </motion.svg>
            </div>

            <motion.p
              className="mt-6 text-[12px] font-black uppercase tracking-[.34em] text-white"
              initial={{ opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? .16 : .32, delay: reducedMotion ? .06 : .62 }}
            >
              Storm And Me
            </motion.p>
            <motion.p
              className="mt-1 text-[10px] font-bold uppercase tracking-[.52em] text-white/48"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reducedMotion ? .14 : .28, delay: reducedMotion ? .08 : .74 }}
            >
              Studios
            </motion.p>
            <motion.div
              className="sam-intro-line mt-4"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: reducedMotion ? .12 : .28, delay: reducedMotion ? .1 : .88 }}
            />
            <motion.p
              className="mt-3 text-[9px] font-black uppercase tracking-[.32em] text-[#f2c96a]/72"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reducedMotion ? .12 : .25, delay: reducedMotion ? .12 : .98 }}
            >
              Presents
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
