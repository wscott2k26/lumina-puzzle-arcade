export default function AmbientBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <div className="lumina-depth" />
      <div className="lumina-grid" />
      <div className="lumina-noise" />
      <div className="lumina-orb lumina-orb-one" />
      <div className="lumina-orb lumina-orb-two" />
      <div className="lumina-orb lumina-orb-three" />
      <div className="lumina-sphere lumina-sphere-a" />
      <div className="lumina-sphere lumina-sphere-b" />
      <div className="lumina-sphere lumina-sphere-c" />
      <div className="geo-shard geo-shard-a" />
      <div className="geo-shard geo-shard-b" />
      <div className="geo-shard geo-shard-c" />
      <div className="lumina-starfield" />
    </div>
  );
}
