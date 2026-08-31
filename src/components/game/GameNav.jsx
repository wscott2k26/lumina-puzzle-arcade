import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

export default function GameNav({ title, subtitle, children = null }) {
  const navigate = useNavigate();
  const location = useLocation();
  const backTo = location.state?.from || (location.pathname.startsWith("/lab") ? "/lab" : "/");
  return (
    <header className="flex items-center justify-between gap-3">
      <button onClick={() => navigate(backTo)} aria-label="Back" className="glass-button">
        <ArrowLeft className="h-5 w-5" />
      </button>
      <div className="min-w-0 flex-1 text-center">
        <p className="truncate text-[10px] font-black uppercase tracking-[.24em] text-white/45">{subtitle}</p>
        <h1 className="truncate text-2xl font-black tracking-tight text-white">{title}</h1>
      </div>
      <div className="flex min-w-11 items-center justify-end gap-2">{children}</div>
    </header>
  );
}
