import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { CloudUpload, Loader2, Mail, Sparkles, X } from "lucide-react";
import GoogleIcon from "@/components/GoogleIcon";
import { useAuth } from "@/lib/AuthContext";
import { todayKey } from "@/lib/playerProgress";
import {
  dismissHomeCard,
  homeCardVisible,
  loadSignInPromptState,
  markWorkoutPromptShown,
  saveSignInPromptState,
  workoutPromptVisible,
} from "@/lib/signInPrompt";

// The sign-in moment. Two variants, one job: make sure a player who
// loves the game learns — once, kindly — that an account keeps their
// streak, stats and celebrations safe on every device.
//   variant "home"    — a dismissible card on Home (snooze rules in
//                       signInPrompt.js: 14 days, then 45).
//   variant "workout" — the one-time gentle prompt shown after the
//                       first completed daily workout. Rendering it
//                       spends the moment, forever.
// Signed-in players never see either. Signed-out players can always
// just close it and keep playing as a guest.
export default function SignInCard({ variant = "home" }) {
  const navigate = useNavigate();
  const { isAuthenticated, isLoadingAuth, signInGoogle } = useAuth();
  const [promptState, setPromptState] = useState(() => loadSignInPromptState());
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const date = todayKey();

  // The workout prompt is one-time: the first time it is actually
  // presented, the moment is recorded and never offered again. The
  // record is written to storage WITHOUT updating this mount's state —
  // the card that earned the moment stays on screen; only future
  // mounts see it as spent.
  useEffect(() => {
    if (variant !== "workout" || isLoadingAuth || isAuthenticated) return;
    if (!workoutPromptVisible(promptState)) return;
    const next = markWorkoutPromptShown(promptState, date);
    if (next !== promptState) saveSignInPromptState(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, isLoadingAuth, isAuthenticated]);

  if (isLoadingAuth || isAuthenticated || hidden) return null;
  if (variant === "home" && !homeCardVisible(promptState, date)) return null;
  if (variant === "workout" && !workoutPromptVisible(promptState)) return null;

  const dismiss = () => {
    if (variant === "home") {
      const next = dismissHomeCard(promptState, date);
      saveSignInPromptState(next);
      setPromptState(next);
    }
    setHidden(true);
  };

  const google = async () => {
    setError("");
    setBusy(true);
    try {
      await signInGoogle("/");
    } catch (err) {
      setError(err?.message || "Google sign-in is unavailable right now.");
      setBusy(false);
    }
  };

  const isWorkout = variant === "workout";

  return (
    <motion.section
      initial={{ opacity: 0, y: 16, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="premium-glass relative mt-4 overflow-hidden rounded-[28px] p-5"
      aria-label="Save your progress"
    >
      <div className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-[#03bffc]/20 blur-3xl" />
      <button
        onClick={dismiss}
        aria-label="Dismiss — keep playing as a guest"
        className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[.05] text-white/50 transition hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
      <div className="relative flex items-start gap-4">
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-[20px] bg-gradient-to-br from-[#03bffc] via-[#024fc0] to-[#7c3aed] text-white shadow-[0_14px_30px_rgba(2,79,192,.4)]"
        >
          <CloudUpload className="h-6 w-6" />
        </motion.div>
        <div className="min-w-0 flex-1 pr-6">
          <p className="text-[10px] font-black uppercase tracking-[.22em] text-[#86d3ed]/85">
            {isWorkout ? "Workout complete" : "Keep it forever"}
          </p>
          <h3 className="mt-1 text-xl font-black leading-tight text-white">
            {isWorkout ? "That workout deserves a home." : "Save your progress"}
          </h3>
          <p className="mt-1.5 text-sm leading-6 text-white/70">
            {isWorkout
              ? "Sign in and today's workout, your streak and your trophies follow you — start on your iPhone, finish on your iPad."
              : "Your streak, stats and celebrations live only on this device right now. Sign in to keep them safe on every device you own."}
          </p>
        </div>
      </div>
      {error && <div className="relative mt-3 rounded-2xl border border-rose-300/15 bg-rose-400/10 p-3 text-xs font-semibold text-rose-100">{error}</div>}
      <div className="relative mt-4 space-y-2">
        <button
          onClick={google}
          disabled={busy}
          className="group flex min-h-[52px] w-full items-center justify-center gap-3 rounded-[18px] bg-white px-4 py-3.5 text-sm font-black text-indigo-950 shadow-[0_14px_30px_rgba(2,16,40,.25)] transition active:scale-[.985] disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <GoogleIcon className="h-5 w-5" />}
          Continue with Google
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => navigate("/login")}
            className="flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/[.06] text-xs font-black text-white transition active:scale-[.985]"
          >
            <Mail className="h-4 w-4 text-[#86d3ed]" /> Sign in with email
          </button>
          <button
            onClick={() => navigate("/register")}
            className="flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/[.06] text-xs font-black text-white transition active:scale-[.985]"
          >
            <Sparkles className="h-4 w-4 text-[#86d3ed]" /> Create free account
          </button>
        </div>
        <p className="pt-1 text-center text-[10px] font-semibold text-white/35">Free forever · guest play always works · no card, ever</p>
      </div>
    </motion.section>
  );
}
