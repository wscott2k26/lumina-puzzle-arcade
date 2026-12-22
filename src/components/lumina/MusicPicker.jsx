import { Check, RefreshCw } from "lucide-react";
import { MUSIC_MIX, MUSIC_TRACKS } from "@/lib/musicTracks";

function Row({ active, title, detail, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex min-h-11 w-full items-center gap-2 rounded-2xl border px-3 py-2 text-left transition ${active ? "border-cyan-200/50 bg-white/[.1]" : "border-white/[.08] bg-white/[.04]"}`}
    >
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-[11px] font-black ${active ? "text-white" : "text-white/55"}`}>{title}</span>
        {detail && <span className="block truncate text-[10px] font-semibold text-white/35">{detail}</span>}
      </span>
      {active && <Check className="h-3.5 w-3.5 shrink-0 text-cyan-200" />}
    </button>
  );
}

export default function MusicPicker({ value, onChange }) {
  return (
    <div className="space-y-2" role="group" aria-label="Relaxing music track">
      <Row
        active={value === MUSIC_MIX}
        title="Gentle Mix"
        detail="Every piece, one flowing into the next"
        onClick={() => onChange(MUSIC_MIX)}
      />
      {MUSIC_TRACKS.map((track) => (
        <Row
          key={track.id}
          active={value === track.id}
          title={`${track.title} — ${track.composer}`}
          detail={track.performer}
          onClick={() => onChange(track.id)}
        />
      ))}
      <p className="flex items-center gap-1.5 text-[10px] font-semibold text-white/30">
        <RefreshCw className="h-3 w-3" />
        {value === MUSIC_MIX
          ? "Real performances, crossfaded — piano, violin, cello."
          : "Your piece, looped softly until you change it."}
      </p>
    </div>
  );
}
