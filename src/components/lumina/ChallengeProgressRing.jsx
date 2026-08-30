export default function ChallengeProgressRing({ completed = 0, total = 3, size = 82 }) {
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const percent = total ? Math.min(1, completed / total) : 0;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }} aria-label={`${completed} of ${total} daily challenges complete`}>
      <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90">
        <circle cx="40" cy="40" r={radius} fill="none" stroke="rgba(255,255,255,.10)" strokeWidth="7" />
        <circle cx="40" cy="40" r={radius} fill="none" stroke="url(#luminaRing)" strokeWidth="7" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - percent)} className="transition-all duration-700" />
        <defs>
          <linearGradient id="luminaRing" x1="0" x2="1"><stop stopColor="#03bffc" /><stop offset="1" stopColor="#86d3ed" /></linearGradient>
        </defs>
      </svg>
      <div className="text-center"><span className="text-2xl font-black text-white">{completed}</span><span className="text-xs font-bold text-white/40">/{total}</span></div>
    </div>
  );
}
