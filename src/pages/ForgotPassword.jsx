import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Mail, Send } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/authClient";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault(); setError(""); setLoading(true);
    try { await authClient.requestPasswordReset(email.trim()); setDone(true); }
    catch (err) { setError(err.message || "Could not send the reset email"); }
    finally { setLoading(false); }
  }

  return <AuthLayout icon={Mail} title="Reset your password" subtitle="We’ll send a secure reset link if that email has a Lumina account." footer={<Link to="/login" className="font-black text-cyan-200">Back to login</Link>}>
    {done ? <div className="text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-300/10 text-emerald-200"><Send className="h-6 w-6" /></div><h2 className="mt-4 text-lg font-black text-white">Check your inbox</h2><p className="mt-2 text-sm leading-6 text-white/45">If an account exists for <span className="font-bold text-white/70">{email}</span>, a reset link is on the way.</p></div> : <form onSubmit={submit} className="space-y-4">{error && <div className="rounded-2xl bg-rose-400/10 p-3 text-xs text-rose-100">{error}</div>}<div className="space-y-2"><Label htmlFor="email" className="text-white/65">Email</Label><Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-14 border-white/10 bg-black/10 text-white" required /></div><Button className="min-h-14 w-full rounded-[18px] font-black" disabled={loading}>{loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending…</> : "Send reset link"}</Button></form>}
  </AuthLayout>;
}
