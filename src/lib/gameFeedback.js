import { nativeImpact } from "./nativeRuntime.js";
import { playChimeStep, playClearStack, playPop, playSelectTap, playTok } from "./celebrationAudio.js";
import { emitTouch } from "./celebrationEvents.js";

// playTone keeps its name and signature for every existing caller,
// but the sounds underneath are now REAL recordings (see
// celebrationAudio + public/sounds/CREDITS.md). The WebAudio
// oscillator beeps that used to live here — one identical synthesized
// beep for every success — were the exact sound the celebration
// research found players mute games over, and the owner called them
// "weird beeping." They are gone; nothing in this module synthesizes.
//
//   select / tick  the quietest pop variant (a fingertip tap)
//   start          a pop
//   place          a rotating real mouth pop + Tier 0 puff
//   clear          a pop + one rung of the real glockenspiel ladder
//                  (the ladder climbs as clears keep coming) + puff
//   fail           a soft real clave "tok" — gentle, never a buzzer
//   win            the full board-clear stack (cheer + chime figure);
//                  new code should call celebrateClear() instead so
//                  the visuals fire too — this mapping is the safety
//                  net so no completion ever sounds thin.
export function playTone(kind, enabled) {
  if (!enabled || typeof window === "undefined") return;
  switch (kind) {
    case "select":
    case "tick":
      playSelectTap();
      break;
    case "start":
      playPop();
      break;
    case "place":
      playPop();
      emitTouch();
      break;
    case "clear":
      playPop();
      playChimeStep();
      emitTouch();
      break;
    case "fail":
      playTok();
      break;
    case "win":
      playClearStack();
      break;
    default:
      playPop();
  }
}

export function haptic(pattern, enabled) {
  if (!enabled) return;
  const max = Array.isArray(pattern) ? Math.max(...pattern, 0) : Number(pattern || 0);
  if (nativeImpact(max >= 80 ? "heavy" : max >= 35 ? "medium" : "light")) return;
  if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(pattern);
}

export { soundOn, hapticOn } from "./feedbackPrefs.js";
