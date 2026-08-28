import React from "react";
import { Link } from "react-router-dom";
import AmbientBackground from "@/components/lumina/AmbientBackground";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-4 py-[max(28px,env(safe-area-inset-top))]">
      <AmbientBackground />
      <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-56px)] w-full max-w-md flex-col justify-center">
        <div className="mb-7 text-center">
          <Link to="/" className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-[22px] bg-gradient-to-br from-cyan-300 via-indigo-300 to-violet-400 text-2xl font-black text-indigo-950 shadow-xl">✦</Link>
          <p className="text-[10px] font-black uppercase tracking-[.26em] text-cyan-100/45">Lumina account</p>
          <div className="mx-auto mt-3 grid h-11 w-11 place-items-center rounded-2xl bg-white/[.07] text-cyan-200"><Icon className="h-5 w-5" aria-hidden="true" /></div>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-white">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-white/45">{subtitle}</p>}
        </div>
        <div className="premium-glass rounded-[30px] p-6 sm:p-8">{children}</div>
        {footer && <p className="mt-5 text-center text-sm text-white/45">{footer}</p>}
        <Link to="/" className="mt-4 text-center text-xs font-bold text-cyan-100/55 hover:text-cyan-100">Continue playing as guest</Link>
      </div>
    </main>
  );
}
