import AmbientBackground from "@/components/lumina/AmbientBackground";
export default function GameChrome({ children, className = "" }) {
  return <main className={`lumina-bg relative min-h-[100dvh] overflow-hidden px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-[max(18px,env(safe-area-inset-top))] ${className}`}><AmbientBackground /><div className="relative z-10">{children}</div></main>;
}
