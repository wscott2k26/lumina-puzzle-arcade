import { Home, Sparkles } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import AmbientBackground from "@/components/lumina/AmbientBackground";

export default function PageNotFound() {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <main className="lumina-bg relative min-h-[100dvh] overflow-hidden px-6 py-16 text-white">
      <AmbientBackground />
      <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-128px)] max-w-sm items-center">
        <div className="premium-glass w-full rounded-[34px] p-7 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-violet-300/10 text-violet-200"><Sparkles className="h-7 w-7" /></div>
          <p className="mt-5 text-[10px] font-black uppercase tracking-[.26em] text-cyan-100/45">404 · Lost in the glow</p>
          <h1 className="mt-2 text-3xl font-black">That page isn’t here.</h1>
          <p className="mt-3 break-all text-sm leading-6 text-white/45">{location.pathname}</p>
          <button onClick={() => navigate("/")} className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white font-black text-indigo-950"><Home className="h-4 w-4" />Back to Lumina</button>
        </div>
      </div>
    </main>
  );
}
