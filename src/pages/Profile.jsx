import { useState } from "react";
import { Accessibility, AudioLines, BookOpen, Brain, Calculator, CheckCircle2, ChevronRight, Cloud, CloudOff, Crown, Flame, Grid2X2, Images, LayoutGrid, Lightbulb, Loader2, LogOut, Lock, Mail, Music, Shapes, Share2, Shield, Sparkles, Star, Target, Trash2, Trophy, UserCircle2, Volume2, Vibrate, Zap } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import AmbientBackground from "@/components/lumina/AmbientBackground";
import BottomNav from "@/components/lumina/BottomNav";
import GameAvatar from "@/components/lumina/GameAvatar";
import GoogleIcon from "@/components/GoogleIcon";
import TrophyImage from "@/components/lumina/TrophyImage";
import RemindersSection from "@/components/lumina/RemindersSection";
import { usePlayer } from "@/context/PlayerContext";
import { useAuth } from "@/lib/AuthContext";
import { evaluateTrophies } from "@/lib/trophies";
import { buildStatsShareText, buildTrophyShareText, shareText } from "@/lib/shareStats";
import { SKILL_THEMES } from "@/lib/gameThemes";
import { COACHES, COLOR_THEMES } from "@/lib/premium";
import { hapticOn, soundOn } from "@/lib/gameFeedback";
import { MAX_STREAK_SHIELDS, STREAK_SHIELD_COST, clearLocalProgress, SKILL_META, todayKey } from "@/lib/playerProgress";
import { storageSet } from "@/lib/storage";
import ScenePicker from "@/components/lumina/ScenePicker";
import NatureSoundPicker from "@/components/lumina/NatureSoundPicker";
import MusicPicker from "@/components/lumina/MusicPicker";
import { ambienceOn, getBackgroundStyle, getScenePreference, setAmbiencePreference, setBackgroundStyle, setScenePreference } from "@/lib/livingScenes";
import { refreshAmbience, unlockAmbience } from "@/lib/ambiencePlayer";
import { getAmbienceChoice, setAmbienceChoice } from "@/lib/natureSounds";
import { getMusicTrackPreference, musicOn, setMusicPreference, setMusicTrackPreference } from "@/lib/musicTracks";
import { refreshMusic, unlockMusic } from "@/lib/musicPlayer";

const STAT_ROWS = [
  { key: "focus", title: "Color Focus", Icon: Target, value: (p) => (p.stats.focus.best || 0).toLocaleString(), label: "best score" },
  { key: "speed", title: "Quick Tap", Icon: Zap, value: (p) => p.stats.speed.bestMs ? `${p.stats.speed.bestMs} ms` : "—", label: "best average" },
  { key: "memory", title: "Memory Match", Icon: Brain, value: (p) => p.stats.memory.bestMoves || "—", label: "best moves" },
  { key: "tiles", title: "Tile Calm", Icon: LayoutGrid, value: (p) => p.stats.tiles.level || "—", label: "highest level" },
  { key: "math", title: "Math Sprint", Icon: Calculator, value: (p) => (p.stats.math.best || 0).toLocaleString(), label: "best score" },
  { key: "word", title: "Word Spark", Icon: BookOpen, value: (p) => (p.stats.word.best || 0).toLocaleString(), label: "best score" },
  { key: "block", title: "Block Flow", Icon: Shapes, value: (p) => (p.stats.block.best || 0).toLocaleString(), label: "best score" },
  { key: "2048", title: "2048", Icon: Grid2X2, value: (p) => p.stats["2048"].maxTile || "—", label: "max tile" },
  { key: "quiz", title: "Quiz Planet", Icon: Lightbulb, value: (p) => (p.stats.quiz.best || 0).toLocaleString(), label: "best score" },
];

function recentDays() {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return { key: todayKey(date), label: date.toLocaleDateString(undefined, { weekday: "narrow" }) };
  });
}

export default function Profile() {
  const navigate = useNavigate();
  const { player, level, levelXp, achievements, cloudState, user, skillScores, updateSettings, shields, buyStreakShield, isPremium, premiumPrice } = usePlayer();
  const { logout, isAuthenticated, signInGoogle } = useAuth();
  const [deleting, setDeleting] = useState(false);
  const [deleteArmed, setDeleteArmed] = useState(false);
  const [acctBusy, setAcctBusy] = useState(false);
  const [acctError, setAcctError] = useState("");
  const [shareNote, setShareNote] = useState("");
  const trophies = evaluateTrophies(player);
  const earnedTrophies = trophies.filter((trophy) => trophy.earned);
  const latestTrophies = [...earnedTrophies].slice(-4).reverse();

  const noteIfCopied = (result) => {
    if (result === "clipboard") {
      setShareNote("Copied — paste it anywhere.");
      setTimeout(() => setShareNote(""), 2600);
    }
  };
  const shareStats = async () => noteIfCopied(await shareText({ title: "My Lumina stats", text: buildStatsShareText(player, level) }));
  const shareCase = async () => noteIfCopied(await shareText({ title: "My Lumina Trophy Case", text: buildTrophyShareText(player, trophies) }));
  const googleSignIn = async () => {
    setAcctError("");
    setAcctBusy(true);
    try { await signInGoogle("/profile"); }
    catch (err) { setAcctError(err?.message || "Google sign-in is unavailable right now."); setAcctBusy(false); }
  };
  const [sound, setSound] = useState(() => soundOn());
  const [haptics, setHaptics] = useState(() => hapticOn());
  const [scenePref, setScenePref] = useState(() => getScenePreference());
  const [ambience, setAmbience] = useState(() => ambienceOn());
  const [bgStyle, setBgStyle] = useState(() => getBackgroundStyle());
  const [ambChoice, setAmbChoice] = useState(() => getAmbienceChoice());
  const [music, setMusic] = useState(() => musicOn());
  const [musicTrack, setMusicTrack] = useState(() => getMusicTrackPreference());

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
  const days = recentDays();

  async function signOut() { await logout(); navigate("/"); }
  async function deleteAccount() {
    if (!deleteArmed) { setDeleteArmed(true); return; }
    setDeleting(true);
    try {
      const response = await fetch("/api/account", { method: "DELETE", credentials: "include" });
      if (!response.ok) throw new Error();
      await logout();
      clearLocalProgress();
      navigate("/");
      window.location.reload();
    } catch {
      setDeleteArmed(false);
      setDeleting(false);
    }
  }

  const cloudLabel = cloudState === "synced" ? "Cloud synced" : cloudState === "syncing" ? "Syncing…" : cloudState === "offline" ? "Cloud temporarily offline" : "Guest mode";
  const CloudIcon = cloudState === "offline" ? CloudOff : cloudState === "synced" ? CheckCircle2 : Cloud;

  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-5 pb-32 pt-[max(22px,env(safe-area-inset-top))]">
      <AmbientBackground />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <header className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[.24em] text-[#86d3ed]/70">Your training</p><h1 className="mt-1 text-3xl font-black tracking-tight text-white">Progress</h1></div><div className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-[10px] font-black ${cloudState === "synced" ? "border-emerald-300/15 bg-emerald-300/8 text-emerald-100" : "border-white/10 bg-white/[.05] text-white/45"}`}><CloudIcon className="h-4 w-4" />{cloudLabel}</div></header>

        {isAuthenticated ? (
          <section className="premium-glass relative mt-5 overflow-hidden rounded-[28px] p-4">
            <div className="flex items-center gap-3">
              <div className="grid shrink-0 place-items-center rounded-[20px] bg-gradient-to-br from-[#03bffc] via-[#024fc0] to-[#7c3aed] font-display text-xl font-black text-white shadow-[0_12px_26px_rgba(2,79,192,.35)]" style={{ width: 52, height: 52 }}>
                {user?.name ? String(user.name).trim().charAt(0).toUpperCase() : <UserCircle2 className="h-6 w-6" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-black text-white">{user?.name || "Lumina Player"}</p>
                <p className="truncate text-xs text-white/40">{user?.email}</p>
                <p className={`mt-1 flex items-center gap-1.5 text-[11px] font-bold ${cloudState === "synced" ? "text-emerald-200" : "text-white/50"}`}>
                  {cloudState === "synced" ? <><CheckCircle2 className="h-3.5 w-3.5" />Progress saved to your account</> : cloudState === "syncing" ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Saving your progress…</> : cloudState === "offline" ? <><CloudOff className="h-3.5 w-3.5" />Account connected · cloud offline, progress safe here</> : <><Cloud className="h-3.5 w-3.5" />Signed in to your account</>}
                </p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button onClick={shareStats} className="flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-white text-[11px] font-black text-[#024fc0]"><Share2 className="h-4 w-4" />Share stats</button>
              <button onClick={signOut} className="flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-white/[.05] text-[11px] font-black text-white/65"><LogOut className="h-4 w-4" />Sign out</button>
              <button onClick={deleteAccount} disabled={deleting} className={`flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border text-[11px] font-black ${deleteArmed ? "border-rose-300/30 bg-rose-400/12 text-rose-100" : "border-white/10 bg-white/[.05] text-white/45"}`}>{deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Trash2 className="h-4 w-4" />{deleteArmed ? "Tap again" : "Delete"}</>}</button>
            </div>
            {shareNote && <p className="mt-2.5 flex items-center gap-1.5 text-xs font-bold text-emerald-200"><CheckCircle2 className="h-4 w-4" />{shareNote}</p>}
          </section>
        ) : (
          <section className="premium-glass relative mt-5 overflow-hidden rounded-[28px] p-4">
            <div className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-[#03bffc]/20 blur-3xl" />
            <div className="relative flex items-start gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#024fc0] text-white"><Cloud className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-black text-white">You&rsquo;re playing as a guest</p>
                <p className="mt-1 text-xs leading-5 text-white/50">Right now your streak, stats and trophies live only on this device. Sign in to save them to your account — they&rsquo;ll follow you from iPhone to iPad, and onto the community leaderboard.</p>
              </div>
            </div>
            {acctError && <div className="relative mt-3 rounded-2xl border border-rose-300/15 bg-rose-400/10 p-3 text-xs font-semibold text-rose-100">{acctError}</div>}
            <button onClick={googleSignIn} disabled={acctBusy} className="relative mt-4 flex min-h-[52px] w-full items-center justify-center gap-3 rounded-[18px] bg-white px-4 text-sm font-black text-indigo-950 shadow-[0_14px_30px_rgba(2,16,40,.25)] transition active:scale-[.985] disabled:opacity-60">
              {acctBusy ? <Loader2 className="h-5 w-5 animate-spin" /> : <GoogleIcon className="h-5 w-5" />} Continue with Google
            </button>
            <div className="relative mt-2 grid grid-cols-2 gap-2">
              <button onClick={() => navigate("/login")} className="flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[.05] text-xs font-black text-white"><Mail className="h-4 w-4 text-[#86d3ed]" />Sign in with email</button>
              <button onClick={() => navigate("/register")} className="flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[.05] text-xs font-black text-white"><Sparkles className="h-4 w-4 text-[#86d3ed]" />Create account</button>
            </div>
            <button onClick={shareStats} className="relative mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl text-xs font-black text-[#86d3ed]"><Share2 className="h-4 w-4" />Share my stats anyway</button>
            {shareNote && <p className="relative mt-1 flex items-center gap-1.5 text-xs font-bold text-emerald-200"><CheckCircle2 className="h-4 w-4" />{shareNote}</p>}
          </section>
        )}

        <section className="premium-glass lumina-hero relative mt-5 overflow-hidden rounded-[28px] p-5"><div className="relative flex items-center gap-4"><div className="grid h-20 w-20 shrink-0 place-items-center rounded-[26px] bg-white text-3xl font-black text-[#024fc0] shadow-xl">{level}</div><div className="min-w-0 flex-1"><p className="text-[10px] font-black uppercase tracking-[.18em] text-white/70">Level {level}</p><h2 className="mt-1 text-2xl font-black text-white">{level < 3 ? "First Light" : level < 6 ? "Bright Orbit" : "Radiant Mind"}</h2><div className="mt-3 h-2 overflow-hidden rounded-full bg-black/20"><div className="h-full rounded-full bg-gradient-to-r from-[#03bffc] to-[#86d3ed]" style={{ width: `${levelXp.percent}%` }} /></div><p className="mt-2 text-[10px] font-semibold text-white/70">{levelXp.current.toLocaleString()} / {levelXp.needed.toLocaleString()} XP to next level</p></div></div><div className="relative mt-5 grid grid-cols-3 gap-2"><div className="rounded-2xl bg-black/15 p-3"><Flame className="h-4 w-4 text-[#86d3ed]" /><p className="mt-2 text-xl font-black text-white">{player.streak}</p><p className="text-[9px] font-bold uppercase tracking-wider text-white/55">Streak</p></div><div className="rounded-2xl bg-black/15 p-3"><Star className="h-4 w-4 text-white" /><p className="mt-2 text-xl font-black text-white">{player.lumens}</p><p className="text-[9px] font-bold uppercase tracking-wider text-white/55">Lumens</p></div><div className="rounded-2xl bg-black/15 p-3"><Trophy className="h-4 w-4 text-[#03bffc]" /><p className="mt-2 text-xl font-black text-white">{player.wins}</p><p className="text-[9px] font-bold uppercase tracking-wider text-white/55">Wins</p></div></div></section>

        <section className="premium-glass mt-5 rounded-[28px] p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-300/15 text-amber-200"><Trophy className="h-5 w-5" /></div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-black text-white">Trophy case</p>
              <p className="mt-1 text-xs leading-5 text-white/40">{earnedTrophies.length} of {trophies.length} earned — streaks, levels, records and full workouts, minted as one-of-a-kind pieces.</p>
            </div>
            <span className="tnum rounded-xl bg-amber-300/15 px-2.5 py-1 font-display text-sm font-black text-amber-200">{earnedTrophies.length}/{trophies.length}</span>
          </div>
          {latestTrophies.length > 0 && (
            <div className="mt-3 flex items-end gap-2">
              {latestTrophies.map((trophy) => (
                <div key={trophy.id} className="grid flex-1 place-items-center rounded-2xl bg-black/15 py-2">
                  <TrophyImage id={trophy.id} earned size={46} />
                  <p className="mt-1 max-w-full truncate px-1 text-[9px] font-bold text-white/55">{trophy.name}</p>
                </div>
              ))}
              {Array.from({ length: Math.max(0, 4 - latestTrophies.length) }, (_, i) => (
                <div key={`ghost-${i}`} className="grid flex-1 place-items-center rounded-2xl border border-dashed border-white/[.08] py-2">
                  <TrophyImage id="all-rounder" earned={false} size={46} />
                  <p className="mt-1 text-[9px] font-bold text-white/25">Locked</p>
                </div>
              ))}
            </div>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button onClick={() => navigate("/trophies")} className="flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-white text-xs font-black text-[#024fc0]">Open the case<ChevronRight className="h-4 w-4" /></button>
            <button onClick={shareCase} className="flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-white/[.05] text-xs font-black text-white/70"><Share2 className="h-4 w-4" />Share the case</button>
          </div>
        </section>

        <section className="premium-glass mt-5 rounded-[28px] p-4"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-300/10 text-emerald-200"><Accessibility className="h-5 w-5" /></div><div className="min-w-0 flex-1"><p className="text-sm font-black text-white">Comfort Mode</p><p className="mt-1 text-xs leading-5 text-white/40">Larger controls, simpler pacing, and senior-friendly game layouts.</p></div><button onClick={() => updateSettings({ comfortMode: !player.settings?.comfortMode })} role="switch" aria-label="Toggle Comfort Mode" aria-checked={Boolean(player.settings?.comfortMode)} className={`relative h-11 w-16 rounded-full border transition ${player.settings?.comfortMode ? "border-emerald-300/30 bg-emerald-300/25" : "border-white/10 bg-white/[.06]"}`}><span className={`absolute top-1.5 h-8 w-8 rounded-full bg-white transition ${player.settings?.comfortMode ? "left-7" : "left-1.5"}`} /></button></div></section>
        <section className="premium-glass mt-3 rounded-[28px] p-4 space-y-4">
          <div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#03bffc]/12 text-[#86d3ed]"><Volume2 className="h-5 w-5" /></div><div className="min-w-0 flex-1"><p className="text-sm font-black text-white">Game sounds</p><p className="mt-1 text-xs leading-5 text-white/40">Soft chimes on taps, clears, wins and misses.</p></div><button onClick={() => { const next = !sound; storageSet("lumina-sound", next ? "on" : "off"); setSound(next); }} role="switch" aria-label="Toggle game sounds" aria-checked={sound} className={`relative h-11 w-16 rounded-full border transition ${sound ? "border-[#03bffc]/30 bg-[#03bffc]/20" : "border-white/10 bg-white/[.06]"}`}><span className={`absolute top-1.5 h-8 w-8 rounded-full bg-white transition ${sound ? "left-7" : "left-1.5"}`} /></button></div>
          <div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#03bffc]/12 text-[#86d3ed]"><Vibrate className="h-5 w-5" /></div><div className="min-w-0 flex-1"><p className="text-sm font-black text-white">Haptics</p><p className="mt-1 text-xs leading-5 text-white/40">Light vibration on supported devices.</p></div><button onClick={() => { const next = !haptics; storageSet("lumina-haptic", next ? "on" : "off"); setHaptics(next); }} role="switch" aria-label="Toggle haptics" aria-checked={haptics} className={`relative h-11 w-16 rounded-full border transition ${haptics ? "border-[#03bffc]/30 bg-[#03bffc]/20" : "border-white/10 bg-white/[.06]"}`}><span className={`absolute top-1.5 h-8 w-8 rounded-full bg-white transition ${haptics ? "left-7" : "left-1.5"}`} /></button></div>
        </section>

        <section className="premium-glass mt-3 rounded-[28px] p-4">
          <div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#03bffc]/12 text-[#86d3ed]"><Images className="h-5 w-5" /></div><div className="min-w-0 flex-1"><p className="text-sm font-black text-white">Living backgrounds</p><p className="mt-1 text-xs leading-5 text-white/40">Animated places behind your puzzles — a night garden, the ocean, rain on glass, dawn light.</p></div></div>
          <div className="mt-4"><p className="text-[10px] font-black uppercase tracking-[.18em] text-white/45">Background style</p><div className="mt-2.5 grid grid-cols-2 gap-2" role="group" aria-label="Background style"><button onClick={() => chooseBgStyle("living")} aria-pressed={bgStyle === "living"} className={`min-h-11 rounded-2xl border px-3 py-2 text-left text-[11px] font-black transition ${bgStyle === "living" ? "border-cyan-200/50 bg-white/[.1] text-white" : "border-white/[.08] bg-white/[.04] text-white/55"}`}>Living scenes</button><button onClick={() => chooseBgStyle("classic")} aria-pressed={bgStyle === "classic"} className={`min-h-11 rounded-2xl border px-3 py-2 text-left text-[11px] font-black transition ${bgStyle === "classic" ? "border-cyan-200/50 bg-white/[.1] text-white" : "border-white/[.08] bg-white/[.04] text-white/55"}`}>Classic themes</button></div><p className="mt-2 text-[10px] font-semibold text-white/30">{bgStyle === "living" ? "Animated places behind your puzzles." : "Lumina's original abstract look."}</p></div>
          {bgStyle === "living" && <div className="mt-4"><ScenePicker value={scenePref} onChange={chooseScene} /></div>}
          <div className="mt-4 flex items-center gap-3 border-t border-white/[.06] pt-4"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#03bffc]/12 text-[#86d3ed]"><AudioLines className="h-5 w-5" /></div><div className="min-w-0 flex-1"><p className="text-sm font-black text-white">Nature sounds</p><p className="mt-1 text-xs leading-5 text-white/40">Real field recordings — rain, waves, crickets, and birds you can name. Off unless you turn them on.</p></div><button onClick={toggleAmbience} role="switch" aria-label="Toggle nature sounds" aria-checked={ambience} className={`relative h-11 w-16 shrink-0 rounded-full border transition ${ambience ? "border-[#03bffc]/30 bg-[#03bffc]/20" : "border-white/10 bg-white/[.06]"}`}><span className={`absolute top-1.5 h-8 w-8 rounded-full bg-white transition ${ambience ? "left-7" : "left-1.5"}`} /></button></div>
          <div className="mt-4"><p className="text-[10px] font-black uppercase tracking-[.18em] text-white/45">Nature sound</p><div className="mt-2.5"><NatureSoundPicker value={ambChoice} onChange={chooseAmbChoice} /></div></div>
        </section>

        <section className="premium-glass mt-3 rounded-[28px] p-4">
          <div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#03bffc]/12 text-[#86d3ed]"><Music className="h-5 w-5" /></div><div className="min-w-0 flex-1"><p className="text-sm font-black text-white">Relaxing music</p><p className="mt-1 text-xs leading-5 text-white/40">Slow piano, violin and cello — real performances by real musicians. Plays alongside nature sounds, or on its own. Off unless you turn it on.</p></div><button onClick={toggleMusic} role="switch" aria-label="Toggle relaxing music" aria-checked={music} className={`relative h-11 w-16 shrink-0 rounded-full border transition ${music ? "border-[#03bffc]/30 bg-[#03bffc]/20" : "border-white/10 bg-white/[.06]"}`}><span className={`absolute top-1.5 h-8 w-8 rounded-full bg-white transition ${music ? "left-7" : "left-1.5"}`} /></button></div>
          {music && <div className="mt-4"><MusicPicker value={musicTrack} onChange={chooseMusicTrack} /></div>}
        </section>

        <RemindersSection />

        <section className="mt-5"><div className="flex items-end justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-white/30">Training spectrum</p><h2 className="mt-1 text-xl font-black text-white">Skill balance</h2></div><button onClick={() => navigate("/insights")} className="min-h-11 rounded-xl px-2 text-[10px] font-black text-[#86d3ed]">View insights</button></div><div className="premium-glass mt-3 space-y-3 rounded-[26px] p-4">{SKILL_META.map((skill) => { const theme = SKILL_THEMES[skill.key] || SKILL_THEMES.focus; return <div key={skill.key}><div className="flex justify-between text-[10px] font-black"><span className="text-white/45">{skill.label}</span><span className="text-white/70">{skillScores[skill.key] || 0}</span></div><div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[.06]"><div className="h-full rounded-full" style={{ width: `${skillScores[skill.key] || 0}%`, background: `linear-gradient(90deg, ${theme.from}, ${theme.to})` }} /></div></div>; })}</div></section>

        <section className="premium-glass mt-5 rounded-[28px] p-4"><div className="flex items-center gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#03bffc]/12 text-[#86d3ed]"><Shield className="h-5 w-5" /></div><div className="min-w-0 flex-1"><p className="text-sm font-black text-white">Streak Shields · <span className="tnum">{shields} ready</span></p><p className="mt-1 text-xs leading-5 text-white/40">A shield automatically saves your streak when a day gets missed. One refills free every Monday.</p></div></div><button onClick={buyStreakShield} disabled={shields >= MAX_STREAK_SHIELDS || player.lumens < STREAK_SHIELD_COST} className="mt-4 min-h-11 w-full rounded-2xl bg-white text-xs font-black text-[#024fc0] disabled:cursor-not-allowed disabled:opacity-40">{shields >= MAX_STREAK_SHIELDS ? "Shield pouch is full" : `Add a shield · ${STREAK_SHIELD_COST} Lumens`}</button></section>

        <section className="premium-glass mt-5 rounded-[28px] p-4"><div className="flex items-center gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#fbbf24]/12 text-[#fbbf24]"><Crown className="h-5 w-5" /></div><div className="min-w-0 flex-1"><p className="text-sm font-black text-white">{isPremium ? "Lumina Premium — active" : "Lumina Premium"}</p><p className="mt-1 text-xs leading-5 text-white/40">{isPremium ? "The full Skill Lab, advanced insights, exclusive coaches and color themes are unlocked." : `${premiumPrice} once — no subscription. The full Skill Lab, advanced insights, exclusive coaches and themes.`}</p></div></div><button onClick={() => navigate("/premium")} className="mt-4 min-h-11 w-full rounded-2xl bg-white text-xs font-black text-[#024fc0]">{isPremium ? "View Premium" : "See Premium"}</button></section>

        <section className="premium-glass mt-5 rounded-[28px] p-4">
          <p className="text-sm font-black text-white">Your coach</p>
          <p className="mt-1 text-xs leading-5 text-white/40">Pick the mascot who greets you on the home screen, or let the daily workout choose.</p>
          <div className="mt-3 grid grid-cols-5 gap-2">
            <button onClick={() => updateSettings({ coach: null })} className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl border px-1 ${!player.settings?.coach ? "border-[#03bffc]/50 bg-[#024fc0]/25" : "border-white/10 bg-white/[.04]"}`}>
              <Sparkles className="h-5 w-5 text-[#86d3ed]" /><span className="text-[8px] font-black uppercase tracking-wide text-white/60">Daily</span>
            </button>
            {COACHES.map((coach) => {
              const locked = coach.premium && !isPremium;
              const selected = player.settings?.coach === coach.kind;
              return (
                <button key={coach.kind} onClick={() => (locked ? navigate("/premium") : updateSettings({ coach: coach.kind }))} className={`relative flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl border px-1 ${selected ? "border-[#03bffc]/50 bg-[#024fc0]/25" : "border-white/10 bg-white/[.04]"}`}>
                  <GameAvatar kind={coach.kind} size={36} mode="svg" />
                  <span className="text-[8px] font-black uppercase tracking-wide text-white/60">{coach.skill}</span>
                  {locked && <span className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-black/40"><Lock className="h-2.5 w-2.5 text-[#fbbf24]" /></span>}
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-sm font-black text-white">Color theme</p>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {COLOR_THEMES.map((theme) => {
              const locked = theme.premium && !isPremium;
              const selected = (player.settings?.theme || "midnight") === theme.id;
              return (
                <button key={theme.id} onClick={() => (locked ? navigate("/premium") : updateSettings({ theme: theme.id }))} className={`relative overflow-hidden rounded-2xl border p-1.5 ${selected ? "border-[#03bffc]/60" : "border-white/10"}`}>
                  <span className="block h-9 rounded-xl" style={{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }} />
                  <span className="mt-1.5 flex items-center justify-center gap-1 text-[8px] font-black uppercase tracking-wide text-white/60">{theme.name}{locked && <Lock className="h-2.5 w-2.5 text-[#fbbf24]" />}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-5"><div className="flex items-end justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-white/30">Momentum</p><h2 className="mt-1 text-xl font-black text-white">Last 7 days</h2></div><span className="text-xs font-black text-[#86d3ed]">🔥 {player.streak}</span></div><div className="premium-glass mt-3 grid grid-cols-7 gap-2 rounded-[26px] p-4">{days.map((day) => { const active = player.activeDates.includes(day.key); return <div key={day.key} className="text-center"><div className={`mx-auto grid h-9 w-9 place-items-center rounded-xl border text-xs font-black ${active ? "border-[#03bffc]/40 bg-[#024fc0] text-white" : "border-white/[.06] bg-white/[.03] text-white/20"}`}>{active ? "L" : "·"}</div><p className="mt-2 text-[9px] font-bold text-white/30">{day.label}</p></div>; })}</div></section>

        <section className="mt-5"><p className="text-[10px] font-black uppercase tracking-[.2em] text-white/30">Personal bests</p><div className="mt-3 grid grid-cols-2 gap-3">{STAT_ROWS.map(({ key, title, Icon, value, label }) => <div key={key} className="premium-glass rounded-[24px] p-4"><Icon className="h-5 w-5 text-[#03bffc]" /><p className="mt-4 text-[10px] font-bold text-white/35">{title}</p><p className="mt-1 text-2xl font-black text-white">{value(player)}</p><p className="text-[9px] font-bold uppercase tracking-wider text-white/25">{label}</p></div>)}</div></section>

        <section className="mt-5"><div className="flex items-end justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-white/30">Milestones</p><h2 className="mt-1 text-xl font-black text-white">Achievements</h2></div><span className="text-xs font-black text-[#86d3ed]">{player.unlocked.length}/{achievements.length}</span></div><div className="mt-3 grid grid-cols-2 gap-3">{achievements.map((achievement) => { const unlocked = player.unlocked.includes(achievement.id); return <div key={achievement.id} className={`premium-glass relative min-h-[142px] overflow-hidden rounded-[24px] p-4 ${unlocked ? "" : "opacity-55"}`}><div className={`grid h-11 w-11 place-items-center rounded-2xl text-xl ${unlocked ? "bg-[#024fc0] text-white" : "bg-white/[.04]"}`}>{unlocked ? achievement.icon : <Lock className="h-4 w-4 text-white/35" />}</div><h3 className="mt-3 text-sm font-black text-white">{achievement.title}</h3><p className="mt-1 text-[10px] leading-4 text-white/40">{achievement.desc}</p></div>; })}</div></section>

        <footer className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[10px] font-bold text-white/25"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/support">Support</Link></footer>
      </div>
      <BottomNav />
    </main>
  );
}
