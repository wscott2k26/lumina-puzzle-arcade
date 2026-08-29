import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

const INTRO_KEY = "storm-and-me-studios-intro-v1";

export default function StudioIntro() {
  const [visible, setVisible] = useState(() => {
    try { return sessionStorage.getItem(INTRO_KEY) !== "seen"; } catch { return true; }
  });

  useEffect(() => {
    if (!visible) return undefined;
    const timer = window.setTimeout(() => {
      try { sessionStorage.setItem(INTRO_KEY, "seen"); } catch { /* best effort */ }
      setVisible(false);
    }, 2550);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="studio-intro fixed inset-0 z-[9999] grid place-items-center overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.025, filter: "blur(6px)" }}
          transition={{ duration: .58, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Storm And Me Studios"
        >
          <div className="studio-intro-aurora" />
          <div className="studio-intro-grain" />
          <motion.div
            className="relative z-10 flex flex-col items-center px-8 text-center"
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: .7, delay: .18, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              className="studio-mark"
              initial={{ rotate: -12, scale: .72, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 170, damping: 16, delay: .15 }}
            >
              <span className="studio-mark-core">S</span>
              <span className="studio-mark-spark">✦</span>
            </motion.div>
            <motion.p
              className="mt-6 text-[11px] font-black uppercase tracking-[.42em] text-white/55"
              initial={{ opacity: 0, letterSpacing: ".62em" }}
              animate={{ opacity: 1, letterSpacing: ".42em" }}
              transition={{ duration: .75, delay: .45 }}
            >
              Storm And Me
            </motion.p>
            <motion.h1
              className="mt-2 text-[29px] font-black tracking-[-.04em] text-white"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: .6, delay: .56 }}
            >
              Studios
            </motion.h1>
            <motion.div
              className="studio-intro-line mt-5"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: .7, delay: .72, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.p
              className="mt-4 text-[10px] font-bold uppercase tracking-[.28em] text-white/35"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: .5, delay: .9 }}
            >
              Presents
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
