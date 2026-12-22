import { Check, RefreshCw } from "lucide-react";
import { AMBIENCE_CHOICE_SCENE, NATURE_SOUNDS } from "@/lib/natureSounds";

function Chip({ active, label, sub, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex min-h-11 items-center gap-2 rounded-2xl border px-2.5 py-2 text-left transition ${active ? "border-cyan-200/50 bg-white/[.1]" : "border-white/[.08] bg-white/[.04]"}`}
    >
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-[11px] font-black ${active ? "text-white" : "text-white/55"}`}>{label}</span>
        {sub && <span className="block truncate text-[9px] font-semibold italic text-white/30">{sub}</span>}
      </span>
      {active && <Check className="h-3.5 w-3.5 shrink-0 text-cyan-200" />}
    </button>
  );
}

export default function NatureSoundPicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Nature sound">
      <Chip
        active={value === AMBIENCE_CHOICE_SCENE}
        label="Match the scene"
        onClick={() => onChange(AMBIENCE_CHOICE_SCENE)}
      />
      {NATURE_SOUNDS.map((sound) => (
        <Chip
          key={sound.id}
          active={value === sound.id}
          label={sound.name}
          sub={sound.species}
          onClick={() => onChange(sound.id)}
        />
      ))}
      <p className="col-span-2 flex items-center gap-1.5 text-[10px] font-semibold text-white/30">
        <RefreshCw className="h-3 w-3" />
        {value === AMBIENCE_CHOICE_SCENE
          ? "The soundscape follows the background on screen."
          : "Your sound, over any scene — your app, your choice."}
      </p>
    </div>
  );
}
