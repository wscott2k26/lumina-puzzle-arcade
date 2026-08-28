import { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound, Loader2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/authClient";

export default function ResetPassword() {
  const token = new URLSearchParams(window.location.search).get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(token ? "" : "This reset link is missing or expired.");

  async function submit(e) {
    e.preventDefault(); setError("");
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setLoading(true);
    try { await authClient.resetPassword(token, password); setDone(true); }
    catch (err) { setError(err.message || "Could not reset the password"); }
    finally { setLoading(false); }
  }

  return <AuthLayout icon={KeyRound} title="Choose a new password" subtitle="Make it memorable, not guessable." footer={<Link to="/login" className="font-black text-cyan-200">Back to login</Link>}>
    {done ? <div className="text-center"><h2 className="text-lg font-black text-white">Password updated ✨</h2><p className="mt-2 text-sm text-white/45">You can sign in with your new password now.</p><Link to="/login" className="mt-5 inline-flex min-h-12 items-center rounded-2xl bg-white px-5 text-sm font-black text-indigo-950">Go to login</Link></div> : <form onSubmit={submit} className="space-y-4">{error && <div className="rounded-2xl bg-rose-400/10 p-3 text-xs text-rose-100">{error}</div>}<div className="space-y-2"><Label className="text-white/65">New password</Label><Input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-14 border-white/10 bg-black/10 text-white" required /></div><div className="space-y-2"><Label className="text-white/65">Confirm password</Label><Input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-14 border-white/10 bg-black/10 text-white" required /></div><Button className="min-h-14 w-full rounded-[18px] font-black" disabled={!token || loading}>{loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Updating…</> : "Update password"}</Button></form>}
  </AuthLayout>;
}
