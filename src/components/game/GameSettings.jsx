import { RotateCcw, Volume2, Waves, X } from "lucide-react";

function Toggle({label,on,action,icon:Icon}){return <button onClick={action} className="flex min-h-14 w-full items-center justify-between rounded-2xl bg-white/10 px-4 text-left"><span className="flex items-center gap-3 font-semibold text-white"><Icon className="h-5 w-5 text-cyan-200"/>{label}</span><span className={`h-7 w-12 rounded-full p-1 transition ${on?"bg-cyan-300":"bg-white/20"}`}><span className={`block h-5 w-5 rounded-full bg-white shadow transition ${on?"translate-x-5":""}`}/></span></button>}

export default function GameSettings({ open, onClose, sound, vibration, toggleSound, toggleVibration, restart }) {
  if(!open)return null;
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-indigo-950/55 p-3 backdrop-blur-md" onClick={onClose}>
    <section onClick={e=>e.stopPropagation()} className="w-full max-w-md rounded-[32px] border border-white/20 bg-[#171744]/90 p-5 shadow-2xl">
      <div className="mb-5 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-white/50">Preferences</p><h2 className="text-2xl font-black text-white">Make it yours</h2></div><button onClick={onClose} className="glass-button"><X className="h-5 w-5"/></button></div>
      <div className="space-y-3"><Toggle label="Game sounds" on={sound} action={toggleSound} icon={Volume2}/><Toggle label="Haptic feedback" on={vibration} action={toggleVibration} icon={Waves}/><button onClick={()=>{restart();onClose()}} className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-white/10 px-4 font-semibold text-white"><RotateCcw className="h-5 w-5 text-rose-300"/>New game</button></div>
    </section>
  </div>;
}