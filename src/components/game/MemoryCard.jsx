import { motion } from "framer-motion";

// Card art (app-wide art pass, Dec 22): the back is a deep-violet
// keepsake card — engraved sprout medallion in a ring, corner stars,
// a sheen sweep — and the face is a lit lavender slab with a radial
// glow behind the symbol. Matched pairs get a warm emerald halo.
function CardBackEmblem() {
  return (
    <svg viewBox="0 0 48 48" className="h-10 w-10" aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="none" stroke="rgba(255,255,255,.4)" strokeWidth="1.6" />
      <circle cx="24" cy="24" r="13.5" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.22)" strokeWidth="1" />
      <path d="M24 33 v-9" stroke="#d8b4fe" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M24 26 q-6.4.4 -8.4 -5.4 q6 -.6 8.4 5.4 Z" fill="#c4b5fd" />
      <path d="M24 23.4 q.4 -6.4 6 -8 q.4 6 -6 8 Z" fill="#e9d5ff" />
      <path d="M8 9 l1 2.4 L11.4 12.4 L9 13.4 L8 15.8 L7 13.4 L4.6 12.4 L7 11.4 Z M40 33 l.8 2 2 .8 -2 .8 -.8 2 -.8 -2 -2 -.8 2 -.8 Z" fill="rgba(255,255,255,.5)" />
    </svg>
  );
}

export default function MemoryCard({ card, onClick }) {
  const up = card.flipped || card.matched;
  return (
    <button onClick={onClick} aria-label={up ? card.emoji : "Hidden card"} className="relative aspect-square" style={{ perspective: 800 }}>
      <motion.div className="relative h-full w-full" style={{ transformStyle: "preserve-3d" }} animate={{ rotateY: up ? 180 : 0 }} transition={{ duration: 0.4, ease: "easeOut" }}>
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-2xl border border-violet-200/30 bg-gradient-to-br from-[#7c3aed] via-[#4c1d95] to-[#1e1b4b] shadow-[inset_0_2px_4px_rgba(255,255,255,.35),inset_0_-8px_14px_rgba(0,0,0,.45),0_10px_20px_rgba(30,10,60,.45)]" style={{ backfaceVisibility: "hidden" }}>
          <span className="absolute inset-x-[14%] top-[6%] h-[26%] rounded-full bg-white/25 blur-[6px]" aria-hidden="true" />
          <CardBackEmblem />
        </div>
        <div className={`absolute inset-0 flex items-center justify-center overflow-hidden rounded-2xl border text-3xl ${card.matched ? "border-emerald-200/80 bg-gradient-to-br from-[#a7f3d0] via-[#34d399] to-[#059669] shadow-[0_0_18px_rgba(52,211,153,.55),inset_0_2px_4px_rgba(255,255,255,.6),inset_0_-8px_14px_rgba(4,60,40,.35)]" : "border-violet-100/50 bg-gradient-to-br from-[#ede9fe] via-[#c4b5fd] to-[#7c3aed] shadow-[inset_0_2px_4px_rgba(255,255,255,.8),inset_0_-8px_14px_rgba(46,16,101,.35),0_10px_20px_rgba(30,10,60,.4)]"}`} style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
          <span className="absolute h-14 w-14 rounded-full bg-white/35 blur-[10px]" aria-hidden="true" />
          <span className="relative drop-shadow-[0_2px_5px_rgba(30,10,60,.45)]">{card.emoji}</span>
        </div>
      </motion.div>
    </button>
  );
}
