import { Sparkles } from "lucide-react";

export default function CoachBar({ hint, selected, combo }) {
  const message = combo > 1
    ? `${combo}× flow — keep the board open and protect the combo.`
    : selected === null
      ? "Pick a prism, then tap its landing spot."
      : hint
        ? `Adaptive hint: row ${hint.row + 1}, column ${hint.col + 1} scores well from here.`
        : "Open space is valuable here — avoid boxing in the center.";
  return (
    <div className="premium-glass flex min-h-14 items-center gap-3 rounded-2xl px-4 py-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300 to-violet-400 text-indigo-950"><Sparkles className="h-4 w-4" /></span>
      <div><p className="text-[9px] font-black uppercase tracking-[.18em] text-cyan-100/55">Adaptive Coach</p><p className="text-sm font-medium leading-5 text-white/80">{message}</p></div>
    </div>
  );
}
