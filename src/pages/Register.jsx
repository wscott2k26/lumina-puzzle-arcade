import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, Loader2, Lock, Mail, Sparkles, User, UserPlus } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import { safeReturnTo } from "@/lib/authReturnTo";
import { useAuth } from "@/lib/AuthContext";
import { nativeGoogleAvailable } from "@/lib/nativeRuntime";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signUpEmail, signInGoogle } = useAuth();
  const returnTo = safeReturnTo();
  const googleAvailable = nativeGoogleAvailable();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Choose a display name with at least 2 characters.");
    if (password.length < 8) return setError("Use at least 8 characters for your password.");
    if (password !== confirmPassword) return setError("Passwords do not match.");
    setLoading(true);
    try {
      await signUpEmail({ name: name.trim(), email: email.trim(), password });
      window.location.replace(returnTo);
    } catch (err) {
      setError(err.message || "Could not create your account");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError(""); setLoading(true);
    try { await signInGoogle(returnTo); }
    catch (err) { setError(err.message || "Google sign-in is unavailable"); setLoading(false); }
  }

  return (
    <AuthLayout icon={UserPlus} title="Save your glow" subtitle="Turn guest progress into a synced Lumina profile." footer={<>Already registered? <Link to={`/login?returnTo=${encodeURIComponent(returnTo)}`} className="font-black text-cyan-200 hover:text-white">Log in</Link></>}>
      {googleAvailable && <button type="button" onClick={handleGoogle} disabled={loading} className="group flex min-h-14 w-full items-center justify-center gap-3 rounded-[18px] border border-white/10 bg-white text-sm font-black text-indigo-950 shadow-xl transition active:scale-[.985] disabled:opacity-60"><GoogleIcon className="h-5 w-5" /> Continue with Google <ArrowRight className="h-4 w-4" /></button>}
      <div className="my-6 flex items-center gap-3"><div className="h-px flex-1 bg-white/10" /><span className="text-[9px] font-black uppercase tracking-[.22em] text-white/25">or email</span><div className="h-px flex-1 bg-white/10" /></div>
      {error && <div className="mb-4 rounded-2xl border border-rose-300/15 bg-rose-400/10 p-3 text-xs font-semibold text-rose-100">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2"><Label htmlFor="name" className="text-white/65">Display name</Label><div className="relative"><User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-100/35" /><Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Lumina name" className="h-14 border-white/10 bg-black/10 pl-11 text-white placeholder:text-white/20" required /></div></div>
        <div className="space-y-2"><Label htmlFor="email" className="text-white/65">Email</Label><div className="relative"><Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-100/35" /><Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="h-14 border-white/10 bg-black/10 pl-11 text-white placeholder:text-white/20" required /></div></div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="password" className="text-white/65">Password</Label><div className="relative"><Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-100/35" /><Input id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="8+ characters" className="h-14 border-white/10 bg-black/10 pl-11 text-white placeholder:text-white/20" required /></div></div>
          <div className="space-y-2"><Label htmlFor="confirm" className="text-white/65">Confirm</Label><div className="relative"><Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-100/35" /><Input id="confirm" type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repeat password" className="h-14 border-white/10 bg-black/10 pl-11 text-white placeholder:text-white/20" required /></div></div>
        </div>
        <Button type="submit" className="min-h-14 w-full rounded-[18px] font-black" disabled={loading}>{loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating…</> : <><Sparkles className="mr-2 h-4 w-4" />Create synced profile</>}</Button>
      </form>
      <p className="mt-5 text-center text-[10px] leading-4 text-white/30">By creating an account, you agree to Lumina’s <Link to="/terms" className="font-bold text-cyan-200/70 hover:text-cyan-100">Terms</Link> and acknowledge the <Link to="/privacy" className="font-bold text-cyan-200/70 hover:text-cyan-100">Privacy Policy</Link>.</p>
    </AuthLayout>
  );
}
