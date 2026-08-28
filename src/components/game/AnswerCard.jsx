import { motion } from "framer-motion";
import { Check, X } from "lucide-react";

const letters = ["A", "B", "C", "D"];

export default function AnswerCard({ text, index, state, onClick }) {
  const style = state === "correct"
    ? "border-emerald-300/70 bg-emerald-300/20"
    : state === "wrong"
      ? "border-rose-400/70 bg-rose-400/20"
      : state === "reveal"
        ? "border-emerald-300/70 bg-emerald-300/15"
        : "border-white/20 bg-white/10";
  return (
    <motion.button whileTap={{ scale: state === "default" ? 0.97 : 1 }} onClick={onClick} disabled={state !== "default"} className={`relative flex items-center gap-3 rounded-2xl border p-4 text-left backdrop-blur-xl ${style}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-sm font-black text-white">{letters[index]}</span>
      <span className="flex-1 font-semibold text-white">{text}</span>
      {state === "correct" && <Check className="h-5 w-5 text-emerald-300" />}
      {state === "wrong" && <X className="h-5 w-5 text-rose-300" />}
    </motion.button>
  );
}