import { useState } from "react";
import { AudioLines, Music, RotateCcw, Volume2, Waves, X } from "lucide-react";
import ScenePicker from "@/components/lumina/ScenePicker";
import NatureSoundPicker from "@/components/lumina/NatureSoundPicker";
import MusicPicker from "@/components/lumina/MusicPicker";
import { ambienceOn, getBackgroundStyle, getScenePreference, setAmbiencePreference, setBackgroundStyle, setScenePreference } from "@/lib/livingScenes";
import { refreshAmbience, unlockAmbience } from "@/lib/ambiencePlayer";
import { getAmbienceChoice, setAmbienceChoice } from "@/lib/natureSounds";
import { getMusicTrackPreference, musicOn, setMusicPreference, setMusicTrackPreference } from "@/lib/musicTracks";
import { refreshMusic, unlockMusic } from "@/lib/musicPlayer";

function Toggle({label,on,action,icon:Icon}){return <button onClick={action} className="flex min-h-14 w-full items-center justify-between rounded-2xl bg-white/10 px-4 text-left"><span className="flex items-center gap-3 font-semibold text-white"><Icon className="h-5 w-5 text-cyan-200"/>{label}</span><span className={`h-7 w-12 rounded-full p-1 transition ${on?"bg-cyan-300":"bg-white/20"}`}><span className={`block h-5 w-5 rounded-full bg-white shadow transition ${on?"translate-x-5":""}`}/></span></button>}

function BlockLabel({children}){return <p className="text-[10px] font-black uppercase tracking-[.18em] text-white/45">{children}</p>}

export default function GameSettings({ open, onClose, sound, vibration, toggleSound, toggleVibration, restart }) {
  const [scenePref, setScenePref] = useState(() => getScenePreference());
  const [ambience, setAmbience] = useState(() => ambienceOn());
  const [bgStyle, setBgStyle] = useState(() => getBackgroundStyle());
  const [ambChoice, setAmbChoice] = useState(() => getAmbienceChoice());
  const [music, setMusic] = useState(() => musicOn());
  const [musicTrack, setMusicTrack] = useState(() => getMusicTrackPreference());
  if(!open)return null;
  const chooseScene = (value) => { setScenePreference(value); setScenePref(value); };
  const toggleAmbience = () => {
    const next = !ambience;
    setAmbiencePreference(next);
    setAmbience(next);
    if (next) unlockAmbience();
    else refreshAmbience();
  };
  const chooseBgStyle = (value) => { setBackgroundStyle(value); setBgStyle(value); };
  const chooseAmbChoice = (value) => { setAmbienceChoice(value); setAmbChoice(value); refreshAmbience(); };
  const toggleMusic = () => {
    const next = !music;
    setMusicPreference(next);
    setMusic(next);
    if (next) unlockMusic();
    else refreshMusic();
  };
  const chooseMusicTrack = (value) => { setMusicTrackPreference(value); setMusicTrack(value); refreshMusic(); };
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-indigo-950/55 p-3 backdrop-blur-md" onClick={onClose}>
    <section onClick={e=>e.stopPropagation()} className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[32px] border border-white/20 bg-[#171744]/90 p-5 shadow-2xl">
      <div className="mb-5 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-white/50">Preferences</p><h2 className="text-2xl font-black text-white">Make it yours</h2></div><button onClick={onClose} className="glass-button"><X className="h-5 w-5"/></button></div>
      <div className="space-y-3"><Toggle label="Game sounds" on={sound} action={toggleSound} icon={Volume2}/><Toggle label="Haptic feedback" on={vibration} action={toggleVibration} icon={Waves}/><Toggle label="Nature sounds" on={ambience} action={toggleAmbience} icon={AudioLines}/><Toggle label="Relaxing music" on={music} action={toggleMusic} icon={Music}/>{music&&<div className="rounded-2xl bg-white/10 px-4 py-3"><BlockLabel>Music</BlockLabel><div className="mt-2.5"><MusicPicker value={musicTrack} onChange={chooseMusicTrack}/></div></div>}<div className="rounded-2xl bg-white/10 px-4 py-3"><BlockLabel>Background style</BlockLabel><div className="mt-2.5 grid grid-cols-2 gap-2" role="group" aria-label="Background style"><button onClick={()=>chooseBgStyle("living")} aria-pressed={bgStyle==="living"} className={`min-h-11 rounded-2xl border px-3 py-2 text-left text-[11px] font-black transition ${bgStyle==="living"?"border-cyan-200/50 bg-white/[.1] text-white":"border-white/[.08] bg-white/[.04] text-white/55"}`}>Living scenes</button><button onClick={()=>chooseBgStyle("classic")} aria-pressed={bgStyle==="classic"} className={`min-h-11 rounded-2xl border px-3 py-2 text-left text-[11px] font-black transition ${bgStyle==="classic"?"border-cyan-200/50 bg-white/[.1] text-white":"border-white/[.08] bg-white/[.04] text-white/55"}`}>Classic themes</button></div></div>{bgStyle==="living"&&<div className="rounded-2xl bg-white/10 px-4 py-3"><BlockLabel>Living background</BlockLabel><div className="mt-2.5"><ScenePicker value={scenePref} onChange={chooseScene}/></div></div>}<div className="rounded-2xl bg-white/10 px-4 py-3"><BlockLabel>Nature sound</BlockLabel><div className="mt-2.5"><NatureSoundPicker value={ambChoice} onChange={chooseAmbChoice}/></div></div><button onClick={()=>{restart();onClose()}} className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-white/10 px-4 font-semibold text-white"><RotateCcw className="h-5 w-5 text-rose-300"/>New game</button></div>
    </section>
  </div>;
}
