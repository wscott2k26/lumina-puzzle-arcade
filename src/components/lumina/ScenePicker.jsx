import { Check, RefreshCw } from "lucide-react";
import { LIVING_SCENES, SCENE_ROTATE } from "@/lib/livingScenes";

// Little painted swatches that hint at each place — gradients only,
// no image assets.
const SWATCHES = {
  rotate: "linear-gradient(135deg,#0a2e1e,#062544 55%,#131a3a)",
  garden: "linear-gradient(160deg,#04140f,#0a2e1e 60%,#123f27)",
  ocean: "linear-gradient(165deg,#030b1e,#0a3a5c 58%,#0a4a6e)",
  rain: "linear-gradient(160deg,#0a1420,#0d2b26 60%,#274d3d)",
  aurora: "linear-gradient(160deg,#050818,#173a2e 55%,#3a2a18)",
};

function Chip({ active, label, swatch, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex min-h-11 items-center gap-2 rounded-2xl border px-2.5 py-2 text-left transition ${active ? "border-cyan-200/50 bg-white/[.1]" : "border-white/[.08] bg-white/[.04]"}`}
    >
      <span className="h-7 w-9 shrink-0 rounded-lg border border-white/15" style={{ background: swatch }} aria-hidden="true" />
      <span className={`min-w-0 flex-1 truncate text-[11px] font-black ${active ? "text-white" : "text-white/55"}`}>{label}</span>
      {active && <Check className="h-3.5 w-3.5 shrink-0 text-cyan-200" />}
    </button>
  );
}

export default function ScenePicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Living background scene">
      <Chip
        active={value === SCENE_ROTATE}
        label="Rotate daily"
        swatch={SWATCHES.rotate}
        onClick={() => onChange(SCENE_ROTATE)}
      />
      {LIVING_SCENES.map((scene) => (
        <Chip
          key={scene.id}
          active={value === scene.id}
          label={scene.name}
          swatch={SWATCHES[scene.id]}
          onClick={() => onChange(scene.id)}
        />
      ))}
      <p className="col-span-2 flex items-center gap-1.5 text-[10px] font-semibold text-white/30">
        <RefreshCw className="h-3 w-3" />
        {value === SCENE_ROTATE
          ? "Scenes rotate by game and by day."
          : "Your favorite stays behind every puzzle."}
      </p>
    </div>
  );
}
