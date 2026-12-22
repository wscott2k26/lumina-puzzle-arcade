// A trophy as a RENDERED object (owner's art-direction correction,
// Dec 22 2026): every piece is a dimensional, glossy, lit asset
// rendered in the app's art pipeline (scripts/render-trophies.py,
// Blender/Cycles) — chunky bevels, saturated metals, gem insets,
// soft shadows. Earned pieces sit in full warm color; unearned
// pieces are the SAME rendered asset desaturated and dimmed
// under frost — never a separate flat icon.
export default function TrophyImage({ id, earned = true, size = 84, className = "" }) {
  return (
    <span
      className={`trophy-img-wrap ${earned ? "trophy-img-earned-wrap" : "trophy-img-ghost-wrap"} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <img
        src={`/trophies/${id}.webp`}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={earned ? "trophy-img trophy-img-earned" : "trophy-img trophy-img-ghost"}
      />
      {!earned && <span className="trophy-frost" />}
    </span>
  );
}
