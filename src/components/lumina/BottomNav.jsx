import { Home, LayoutGrid, Sparkles, Trophy, UsersRound } from "lucide-react";
import { NavLink } from "react-router-dom";

const ITEMS = [
  { to: "/", label: "Home", Icon: Home },
  { to: "/daily", label: "Daily", Icon: Sparkles },
  { to: "/lab", label: "Lab", Icon: LayoutGrid },
  { to: "/leaderboard", label: "Ranks", Icon: UsersRound },
  { to: "/profile", label: "Me", Icon: Trophy },
];

// Bottom nav as chunky object buttons on a curved stone bar
// (Phase 2 target): each stop is a dimensional medallion; the
// active one rises, turns garden-green, and wears a gold ring.
export default function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(10px,env(safe-area-inset-bottom))]">
      <div className="nav-stone mx-auto flex max-w-md items-end justify-around px-2 pb-2 pt-2.5">
        {ITEMS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className="flex min-w-[56px] flex-col items-center gap-1"
            aria-label={label}
          >
            {({ isActive }) => (
              <>
                <span className={`nav-medal ${isActive ? "nav-medal-active" : ""} grid h-[52px] w-[52px] place-items-center transition-transform duration-200`}>
                  <Icon className={`h-[26px] w-[26px] ${isActive ? "text-white drop-shadow-[0_2px_2px_rgba(0,60,0,.5)]" : "text-[#a9c3ee]"}`} strokeWidth={2.4} />
                </span>
                <span className={`text-[10px] font-black ${isActive ? "text-white" : "text-white/45"}`}>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
