import { useState } from "react";
import { Check, Crown, Lock, Palette, RotateCcw, Sparkles, TrendingUp, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AmbientBackground from "@/components/lumina/AmbientBackground";
import BottomNav from "@/components/lumina/BottomNav";
import GameAvatar from "@/components/lumina/GameAvatar";
import { usePlayer } from "@/context/PlayerContext";
import { COLOR_THEMES, FREE_LAB_DAILY_ALLOWANCE, PREMIUM_COACH_KINDS } from "@/lib/premium";
import { STUDIO_DRILLS, STUDIO_GAMES } from "@/lib/studioCatalog";

const STUDIO_COUNT = STUDIO_DRILLS.length;
const GAME_COUNT = STUDIO_GAMES.length;

const UNLOCKS = [
  {
    icon: Zap,
    kind: "speed",
    title: "The full Skill Lab",
    body: `All ${GAME_COUNT} games — ${STUDIO_COUNT} levels — unlimited. The free tier includes ${FREE_LAB_DAILY_ALLOWANCE} fresh drills a day — Premium removes the daily cap for good.`,
  },
  {
    icon: TrendingUp,
    kind: "memory",
    title: "Advanced Insights",
    body: "Your last 8 weeks of training, a weekly report card, per-skill detail, and your full record book — the story behind the scores.",
  },
  {
    icon: Palette,
    kind: "quiz",
    title: "Coach pack + color themes",
    body: "Three exclusive coaches and three Premium color themes (Aurora, Ember, Lagoon) to make Lumina unmistakably yours.",
  },
];

const FREE_FOREVER = [
  "The daily 5-game workout, personalized to your bests",
  "Streaks, Streak Shields, XP and levels",
  "All 9 core games, free forever",
  `${FREE_LAB_DAILY_ALLOWANCE} Skill Lab drills every day`,
];

export default function Premium() {
  const navigate = useNavigate();
  const { isPremium, premiumPrice, buyPremium, restorePremiumAccess } = usePlayer();
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState(null);

  async function handleBuy() {
    setBusy("buy");
    setNotice(null);
    const result = await buyPremium();
    setBusy("");
    if (result.status === "purchased") setNotice({ tone: "good", text: "Premium is on. Everything below is unlocked — enjoy." });
    else if (result.status === "cancelled") setNotice({ tone: "plain", text: "Checkout closed — no charge was made." });
    else if (result.status === "unavailable") setNotice({ tone: "plain", text: "Purchases aren't available in this version yet." });
    else setNotice({ tone: "plain", text: "The store didn't complete that. If it shows a charge, tap Restore purchases below and we'll sort it out." });
  }

  async function handleRestore() {
    setBusy("restore");
    setNotice(null);
    const result = await restorePremiumAccess();
    setBusy("");
    if (result.status === "restored") setNotice({ tone: "good", text: "Welcome back — your Premium purchase is restored." });
    else if (result.status === "none") setNotice({ tone: "plain", text: "No earlier Premium purchase was found for this store account." });
    else if (result.status === "unavailable") setNotice({ tone: "plain", text: "Purchases aren't available in this version yet." });
    else setNotice({ tone: "plain", text: "Restore didn't go through. Check your connection and try again." });
  }

  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-5 pb-32 pt-[max(22px,env(safe-area-inset-top))]">
      <AmbientBackground />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <header>
          <p className="text-[10px] font-black uppercase tracking-[.24em] text-[#86d3ed]/70">Lumina Premium</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-white">Train without limits</h1>
          <p className="mt-2 text-sm leading-5 text-white/45">One payment. Yours for life. No subscription, no renewals, no surprises.</p>
        </header>

        <section className="premium-glass lumina-hero relative mt-5 overflow-hidden rounded-[28px] p-5">
          <div className="relative flex items-center gap-4">
            <GameAvatar kind="quiz" size={88} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.2em] text-white/80"><Crown className="h-4 w-4" />Premium</div>
              {isPremium ? (
                <>
                  <p className="mt-2 text-2xl font-black text-white">You're Premium</p>
                  <p className="mt-1 text-xs leading-5 text-white/75">The full lab, advanced insights, coaches and themes are unlocked on this account.</p>
                </>
              ) : (
                <>
                  <p className="tnum mt-2 text-3xl font-black text-white">{premiumPrice}</p>
                  <p className="mt-1 text-xs leading-5 text-white/75">One-time payment through Google Play. Lumina is free to play — Premium simply opens everything.</p>
                </>
              )}
            </div>
          </div>
          {!isPremium && (
            <button onClick={handleBuy} disabled={busy === "buy"} className="relative mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-[20px] bg-white px-4 font-black text-[#024fc0] transition active:scale-[.985] disabled:opacity-60">
              <Sparkles className="h-5 w-5" />{busy === "buy" ? "Opening the store…" : `Unlock Premium · ${premiumPrice}`}
            </button>
          )}
          {notice && (
            <p className={`relative mt-4 rounded-2xl border p-3 text-xs leading-5 ${notice.tone === "good" ? "border-emerald-300/25 bg-emerald-300/10 text-emerald-50" : "border-white/12 bg-black/15 text-white/75"}`}>{notice.text}</p>
          )}
          <button onClick={handleRestore} disabled={busy === "restore"} className="relative mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-white/15 text-xs font-black text-white/80 disabled:opacity-60">
            <RotateCcw className="h-4 w-4" />{busy === "restore" ? "Checking the store…" : "Restore purchases"}
          </button>
        </section>

        <section className="mt-5 space-y-3">
          {UNLOCKS.map(({ icon: Icon, kind, title, body }) => (
            <div key={title} className="premium-glass flex gap-4 rounded-[26px] p-4">
              <GameAvatar kind={kind} size={56} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-sm font-black text-white"><Icon className="h-4 w-4 text-[#03bffc]" />{title}</p>
                <p className="mt-1 text-xs leading-5 text-white/50">{body}</p>
              </div>
              {isPremium ? <Check className="h-5 w-5 shrink-0 text-emerald-300" /> : <Lock className="h-4 w-4 shrink-0 text-white/25" />}
            </div>
          ))}
          <div className="premium-glass rounded-[26px] p-4">
            <p className="text-[10px] font-black uppercase tracking-[.2em] text-white/35">Premium color themes</p>
            <div className="mt-3 flex gap-3">
              {COLOR_THEMES.filter((theme) => theme.premium).map((theme) => (
                <div key={theme.id} className="flex-1">
                  <div className="h-12 rounded-2xl border border-white/12" style={{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }} />
                  <p className="mt-2 text-center text-[10px] font-black text-white/60">{theme.name}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-4 text-white/40">Plus the {PREMIUM_COACH_KINDS.length} Premium coaches for your home screen. Pick them any time in your Profile.</p>
          </div>
        </section>

        <section className="premium-glass mt-5 rounded-[26px] p-4">
          <p className="text-sm font-black text-white">Free stays free</p>
          <div className="mt-3 space-y-2">
            {FREE_FOREVER.map((line) => (
              <p key={line} className="flex gap-2 text-xs leading-5 text-white/60"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#03bffc]" />{line}</p>
            ))}
          </div>
        </section>

        <p className="mt-4 text-center text-[10px] leading-5 text-white/28">
          Purchases are handled by Google Play with the account on this device. Premium is a single one-time unlock tied to that account — restore it free on any device signed into the same account. No ads are sold and no data changes hands.
        </p>
        <button onClick={() => navigate("/lab")} className="mt-3 min-h-11 w-full text-xs font-black text-[#86d3ed]">Back to the Skill Lab</button>
      </div>
      <BottomNav />
    </main>
  );
}
