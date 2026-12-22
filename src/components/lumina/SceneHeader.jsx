import { useEffect, useState } from "react";
import SproutMascot from "@/components/lumina/SproutMascot";
import { livingMascotState } from "@/lib/livingMascot";
import { speakGreeting } from "@/lib/mascotVoice";

// A PLACE, not a page (Phase 2, owner-approved target): the header
// is a night-garden stone arch — moon, sparkles, and the sprout
// herself, big and hosting from her shelf, in whatever her living
// state says she should be wearing right now. Her greeting line
// rotates by daypart and never repeats back-to-back.
export default function SceneHeader({ kicker, title, right = null, children = null }) {
  const [mascot] = useState(() => livingMascotState());
  // She speaks her greeting when she appears — gesture-gated,
  // sound-gated, once per session (see lib/mascotVoice.js).
  useEffect(() => {
    speakGreeting(mascot.daypart);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <section className="scene-arch px-5 pt-5" aria-label={title}>
      <div className="arch-moon" style={{ width: 52, height: 52, top: 14, right: 18 }} />
      <svg className="pointer-events-none absolute" style={{ top: 74, right: 86 }} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" fill="#ffd34d" opacity=".9" />
      </svg>
      <svg className="pointer-events-none absolute" style={{ top: 30, left: 128 }} width="11" height="11" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" fill="#ffe9a8" opacity=".75" />
      </svg>
      <div className="relative flex items-end gap-2">
        <div className="relative z-10 -mb-1 shrink-0">
          <SproutMascot size={104} daypart={mascot.daypart} look={mascot.look.id} />
        </div>
        <div className="min-w-0 flex-1 pb-2.5">
          <p className="text-[10px] font-black uppercase tracking-[.24em] text-[#a8e063]/90">{kicker}</p>
          <h1
            className="mt-1 font-display text-[27px] font-black leading-[1.04] tracking-tight text-white"
            style={{ textShadow: "0 2.5px 0 rgba(3,20,50,.9), 0 10px 24px rgba(0,0,0,.5)" }}
          >
            {title}
          </h1>
          <p className="mt-1.5 text-[12.5px] font-semibold leading-snug text-white/82">{mascot.greeting}</p>
        </div>
        {right && <div className="relative z-10 shrink-0 pb-2">{right}</div>}
      </div>
      {children && <div className="scene-shelf relative -mx-5 mt-1 px-5 py-2.5">{children}</div>}
    </section>
  );
}
