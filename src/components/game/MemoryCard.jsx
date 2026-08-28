import { motion } from "framer-motion";

export default function MemoryCard({ card, onClick }) {
  const up = card.flipped || card.matched;
  return (
    <button onClick={onClick} aria-label={up ? card.emoji : "Hidden card"} className="relative aspect-square" style={{ perspective: 800 }}>
      <motion.div className="relative h-full w-full" style={{ transformStyle: "preserve-3d" }} animate={{ rotateY: up ? 180 : 0 }} transition={{ duration: 0.4, ease: "easeOut" }}>
        <div className="absolute inset-0 flex items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-xl" style={{ backfaceVisibility: "hidden" }}>
          <span className="text-xl font-black text-white/30">?</span>
        </div>
        <div className={`absolute inset-0 flex items-center justify-center rounded-2xl border text-3xl ${card.matched ? "border-cyan-300/60 bg-cyan-300/20" : "border-white/30 bg-white/25"}`} style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
          {card.emoji}
        </div>
      </motion.div>
    </button>
  );
}