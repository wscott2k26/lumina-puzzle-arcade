import { motion } from "framer-motion";

export default function MemoryCard({ card, onClick }) {
  const up = card.flipped || card.matched;
  return (
    <button onClick={onClick} aria-label={up ? card.emoji : "Hidden card"} className="relative aspect-square" style={{ perspective: 800 }}>
      <motion.div className="relative h-full w-full" style={{ transformStyle: "preserve-3d" }} animate={{ rotateY: up ? 180 : 0 }} transition={{ duration: 0.4, ease: "easeOut" }}>
        <div className="absolute inset-0 flex items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br from-[#6d28d9]/70 to-[#1e1b4b] shadow-[inset_0_1px_0_rgba(255,255,255,.25)]" style={{ backfaceVisibility: "hidden" }}>
          <span className="text-xl font-black text-white/40">?</span>
        </div>
        <div className={`absolute inset-0 flex items-center justify-center rounded-2xl border text-3xl ${card.matched ? "border-emerald-200/70 bg-emerald-300/25" : "border-white/35 bg-gradient-to-br from-[#c4b5fd] to-[#6d28d9]"}`} style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
          {card.emoji}
        </div>
      </motion.div>
    </button>
  );
}
