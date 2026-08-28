import { ArrowLeft, RotateCcw, Settings2 } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

export default function GameHeader({ score, best, canUndo, onUndo, onSettings }) {
  const navigate = useNavigate();
  const location = useLocation();
  const backTo = location.state?.from || "/";
  return (
    <header className="flex items-center justify-between gap-2">
      <button onClick={() => navigate(backTo)} aria-label="Back" className="glass-button"><ArrowLeft className="h-5 w-5" /></button>
      <div className="min-w-0 flex-1 text-center">
        <p className="text-[10px] font-black uppercase tracking-[.24em] text-white/45">Block Flow</p>
        <h1 className="text-2xl font-black tracking-tight text-white">{score.toLocaleString()}</h1>
        <p className="text-[9px] font-black uppercase tracking-wider text-amber-200/70">Best {best.toLocaleString()}</p>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={onUndo} disabled={!canUndo} aria-label="Undo move" className="glass-button"><RotateCcw className="h-5 w-5" /></button>
        <button onClick={onSettings} aria-label="Open settings" className="glass-button"><Settings2 className="h-5 w-5" /></button>
      </div>
    </header>
  );
}
