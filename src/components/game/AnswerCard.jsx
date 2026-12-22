import { motion } from "framer-motion";
import { Check, X } from "lucide-react";

const letters = ["A", "B", "C", "D"];

export default function AnswerCard({ text, index, state, onClick }) {
  const style = state === "correct"
    ? "border-emerald-300/70 bg-emerald-300/20 shadow-[0_0_16px_rgba(52,211,153,.35),inset_0_1px_0_rgba(255,255,255,.3)]"
    : state === "wrong"
      ? "border-rose-400/70 bg-rose-400/20 shadow-[inset_0_1px_0_rgba(255,255,255,.25)]"
      : state === "reveal"
        ? "border-emerald-300/70 bg-emerald-300/15"
        : "border-white/20 bg-gradient-to-b from-white/[.16] via-white/[.09] to-white/[.04] shadow-[inset_0_1px_0_rgba(255,255,255,.22),inset_0_-6px_12px_rgba(0,0,0,.18),0_8px_18px_rgba(3,8,24,.28)]";
  return (
    <motion.button whileTap={{ scale: state === "default" ? 0.97 : 1 }} onClick={onClick} disabled={state !== "default"} className={`relative flex items-center gap-3 rounded-2xl border p-4 text-left backdrop-blur-xl ${style}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-b from-white/30 to-white/10 text-sm font-black text-white shadow-[inset_0_1px_0_rgba(255,255,255,.4),0_3px_8px_rgba(0,0,0,.25)]">{letters[index]}</span>
      <span className="flex-1 font-semibold text-white">{text}</span>
      {state === "correct" && <Check className="h-5 w-5 text-emerald-300" />}
      {state === "wrong" && <X className="h-5 w-5 text-rose-300" />}
    </motion.button>
  );
}