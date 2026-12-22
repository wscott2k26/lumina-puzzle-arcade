import { motion } from "framer-motion";
import { Award, Play } from "lucide-react";

// The chunky START slab (Phase 2, owner-approved target): a big
// glossy physical button — thick border, gloss highlight, deep
// drop shadow, a shine streak as it lands, and a squashy press.
// `done` swaps it to the gold "workout complete" state.
export default function StartSlab({ label, sublabel, onClick, done = false }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.965, y: 5 }}
      transition={{ type: "spring", stiffness: 480, damping: 21 }}
      className={`start-slab ${done ? "start-slab-done" : ""} flex min-h-[78px] w-full items-center justify-center gap-3.5 px-6 font-display`}
      aria-label={label}
    >
      <span className="relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white shadow-[inset_0_-3px_0_rgba(0,0,0,.18),0_4px_10px_rgba(0,0,0,.3)]">
        {done
          ? <Award className="h-6 w-6 text-amber-600" />
          : <Play className="ml-0.5 h-6 w-6 fill-[#129c12] text-[#129c12]" />}
      </span>
      <span className="relative z-10 text-left">
        <span className="block text-[25px] font-black uppercase leading-none tracking-wide">{label}</span>
        {sublabel && (
          <span className="mt-1.5 block font-body text-[11px] font-bold normal-case leading-none text-white/90" style={{ textShadow: "none" }}>
            {sublabel}
          </span>
        )}
      </span>
    </motion.button>
  );
}
