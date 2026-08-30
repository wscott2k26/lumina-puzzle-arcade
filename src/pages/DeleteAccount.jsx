import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, Trash2 } from "lucide-react";
import AmbientBackground from "@/components/lumina/AmbientBackground";
import { useAuth } from "@/lib/AuthContext";
import { clearLocalProgress } from "@/lib/playerProgress";

export default function DeleteAccount() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoadingAuth, logout } = useAuth();
  const [deleting, setDeleting] = useState(false);
  const [armed, setArmed] = useState(false);
  const [error, setError] = useState("");

  async function deleteAccount() {
    if (!armed) {
      setArmed(true);
      return;
    }
    setDeleting(true);
    setError("");
    try {
      const response = await fetch("/api/account", { method: "DELETE", credentials: "include" });
      if (!response.ok) throw new Error();
      await logout();
      clearLocalProgress();
      navigate("/");
      window.location.reload();
    } catch {
      setArmed(false);
      setDeleting(false);
      setError("Account deletion could not be completed. Sign in again and retry, or email support.");
    }
  }

  return (
    <main className="lumina-bg relative min-h-[100dvh] px-5 py-10 text-white">
      <AmbientBackground />
      <article className="premium-glass relative z-10 mx-auto max-w-2xl rounded-[30px] p-6 sm:p-9">
        <Link to="/" className="text-xs font-black text-cyan-200">← Lumina</Link>
        <h1 className="mt-5 text-3xl font-black">Delete your Lumina account</h1>
        <p className="mt-2 text-sm text-white/45">This page is the public account-deletion URL for store listings and privacy requests.</p>
        <div className="mt-6 space-y-4 text-sm leading-6 text-white/55">
          <p>Guest play stores progress only on this device. Clearing site or app storage removes guest data. No cloud account is created until you sign in.</p>
          <p>If you have a Lumina account, deletion removes the authentication account and associated cloud game data. This cannot be undone.</p>
        </div>
        {isLoadingAuth ? (
          <p className="mt-6 text-sm text-white/40">Checking sign-in status…</p>
        ) : isAuthenticated ? (
          <div className="mt-6 space-y-3">
            {error && <p className="rounded-2xl border border-rose-300/20 bg-rose-400/10 p-3 text-xs font-semibold text-rose-100">{error}</p>}
            <button
              onClick={deleteAccount}
              disabled={deleting}
              className={`min-h-12 w-full rounded-2xl border text-sm font-black ${armed ? "border-rose-300/30 bg-rose-400/12 text-rose-100" : "border-white/10 bg-white/[.06] text-white/70"}`}
            >
              {deleting ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : <><Trash2 className="mr-2 inline h-4 w-4" />{armed ? "Tap again to permanently delete" : "Delete my Lumina account"}</>}
            </button>
            <Link to="/profile" className="block text-center text-xs font-black text-cyan-200">Back to Progress</Link>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            <p className="text-sm text-white/50">Sign in first so Lumina can delete the cloud account attached to this browser.</p>
            <Link to="/login?returnTo=/delete-account" className="flex min-h-12 items-center justify-center rounded-2xl bg-white text-sm font-black text-indigo-950">Sign in to delete account</Link>
            <button onClick={() => { clearLocalProgress(); navigate("/"); }} className="min-h-12 w-full rounded-2xl border border-white/10 bg-white/[.06] text-sm font-black text-white/70">Clear guest data on this device</button>
          </div>
        )}
      </article>
    </main>
  );
}
