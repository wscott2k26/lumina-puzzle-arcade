import AmbientBackground from "@/components/lumina/AmbientBackground";
import GameAvatar from "@/components/lumina/GameAvatar";

const WORLD_AVATAR = {
  "world-focus": "focus",
  "world-speed": "speed",
  "world-memory": "memory",
  "world-tiles": "tiles",
  "world-math": "math",
  "world-word": "word",
  "world-block": "block",
  "world-merge": "2048",
  "world-quiz": "quiz",
};

function avatarFromClass(className, avatar) {
  if (avatar) return avatar;
  const token = String(className || "").split(/\s+/).find((item) => WORLD_AVATAR[item]);
  return WORLD_AVATAR[token] || null;
}

export default function GameChrome({ children, className = "", avatar = null }) {
  const kind = avatarFromClass(className, avatar);
  return (
    <main className={`lumina-bg relative min-h-[100dvh] overflow-hidden px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-[max(18px,env(safe-area-inset-top))] ${className}`}>
      <AmbientBackground />
      {kind ? (
        <div className="play-mascot" aria-hidden="true">
          <GameAvatar kind={kind} size={84} />
        </div>
      ) : null}
      <div className="relative z-10">{children}</div>
    </main>
  );
}
