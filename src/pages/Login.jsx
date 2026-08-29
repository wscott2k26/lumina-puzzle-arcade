import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, Loader2, Lock, LogIn, Mail, Sparkles } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import { safeReturnTo } from "@/lib/authReturnTo";
import { useAuth } from "@/lib/AuthContext";
import { nativeGoogleAvailable } from "@/lib/nativeRuntime";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, isLoadingAuth, signInEmail, signInGoogle } = useAuth();
  const returnTo = safeReturnTo();
  const googleAvailable = nativeGoogleAvailable();

  useEffect(() => {
    if (!isLoadingAuth && user) window.location.replace(returnTo);
  }, [isLoadingAuth, user, returnTo]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("authError")) {
      setError("Google sign-in could not be completed. Please try again.");
    }
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signInEmail(email.trim(), password);
      window.location.replace(returnTo);
    } catch (err) {
      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setLoading(true);
    try { await signInGoogle(returnTo); }
    catch (err) { setError(err.message || "Google sign-in is unavailable"); setLoading(false); }
  }

  return (
    <AuthLayout icon={LogIn} title="Welcome back" subtitle="Sync your streak, XP and achievements on every device." footer={<>New to Lumina? <Link to={`/register?returnTo=${encodeURIComponent(returnTo)}`} className="font-black text-cyan-200 hover:text-white">Create an account</Link></>}>
      {googleAvailable && <button type="button" onClick={handleGoogle} disabled={loading} className="group flex min-h-14 w-full items-center justify-center gap-3 rounded-[18px] border border-white/10 bg-white text-sm font-black text-indigo-950 shadow-xl transition active:scale-[.985] disabled:opacity-60">
        <GoogleIcon className="h-5 w-5" /> Continue with Google <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
      </button>}
      <div className="my-6 flex items-center gap-3"><div className="h-px flex-1 bg-white/10" /><span className="text-[9px] font-black uppercase tracking-[.22em] text-white/25">or email</span><div className="h-px flex-1 bg-white/10" /></div>
      {error && <div className="mb-4 rounded-2xl border border-rose-300/15 bg-rose-400/10 p-3 text-xs font-semibold text-rose-100">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2"><Label htmlFor="email" className="text-white/65">Email</Label><div className="relative"><Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-100/35" /><Input id="email" type="email" autoComplete="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="h-14 border-white/10 bg-black/10 pl-11 text-white placeholder:text-white/20" required /></div></div>
        <div className="space-y-2"><div className="flex items-center justify-between"><Label htmlFor="password" className="text-white/65">Password</Label><Link to="/forgot-password" className="text-xs font-bold text-cyan-200/70 hover:text-cyan-100">Forgot password?</Link></div><div className="relative"><Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-100/35" /><Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="h-14 border-white/10 bg-black/10 pl-11 text-white placeholder:text-white/20" required /></div></div>
        <Button type="submit" className="min-h-14 w-full rounded-[18px] font-black" disabled={loading}>{loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Signing in…</> : <><Sparkles className="mr-2 h-4 w-4" />Enter Lumina</>}</Button>
      </form>
      <p className="mt-5 text-center text-[10px] leading-4 text-white/30">Guest play stays available anytime. Signing in only adds secure cloud sync and community features.</p>
    </AuthLayout>
  );
}
