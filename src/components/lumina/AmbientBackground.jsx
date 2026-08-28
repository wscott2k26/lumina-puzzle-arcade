export default function AmbientBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <div className="lumina-grid" />
      <div className="lumina-noise" />
      <div className="lumina-orb lumina-orb-one" />
      <div className="lumina-orb lumina-orb-two" />
      <div className="lumina-orb lumina-orb-three" />
      <div className="lumina-starfield" />
    </div>
  );
}
