import { Home, Sparkles, Trophy, UsersRound } from "lucide-react";
import { NavLink } from "react-router-dom";

const ITEMS = [
  { to: "/", label: "Home", Icon: Home },
  { to: "/daily", label: "Daily", Icon: Sparkles },
  { to: "/leaderboard", label: "Ranks", Icon: UsersRound },
  { to: "/profile", label: "Progress", Icon: Trophy },
];

export default function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(10px,env(safe-area-inset-bottom))]">
      <div className="bottom-dock premium-glass mx-auto flex max-w-md items-center justify-around rounded-[26px] px-2 py-2">
        {ITEMS.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `relative flex min-h-14 min-w-[72px] flex-col items-center justify-center gap-1 rounded-2xl text-[10px] font-bold transition ${isActive ? "bottom-dock-active text-white" : "text-white/45"}`}>
            {({ isActive }) => <><Icon className={`h-5 w-5 ${isActive ? "text-cyan-200" : ""}`} /><span>{label}</span>{isActive && <span className="absolute -bottom-0.5 h-1 w-5 rounded-full bg-cyan-300/80" />}</>}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
