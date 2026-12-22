// Shared celebration event names + last-pointer tracking.
//
// Kept in its own tiny module so gameFeedback (sounds) and
// celebrations (the tier engine) can both signal the overlay without
// importing each other. The overlay (CelebrationOverlay) listens for
// both events. Everything here is best-effort: in Node/tests there is
// no window, and every export quietly no-ops.

export const CELEBRATION_EVENT = "lumina:celebration";
export const TOUCH_EVENT = "lumina:touch";

let lastPointer = null;
let pointerBound = false;

function bindPointer() {
  if (pointerBound || typeof window === "undefined") return;
  pointerBound = true;
  const note = (event) => {
    if (typeof event.clientX === "number" && typeof event.clientY === "number") {
      lastPointer = { x: event.clientX, y: event.clientY };
    }
  };
  window.addEventListener("pointerdown", note, { capture: true, passive: true });
  window.addEventListener("pointermove", note, { capture: true, passive: true });
}

// Where the player's finger/cursor most recently was — Tier 0 puffs
// appear at the tap point, which is where the correct move just
// happened. Falls back to lower-center of the screen.
export function getLastPointer() {
  bindPointer();
  if (lastPointer) return lastPointer;
  if (typeof window !== "undefined") {
    return { x: Math.round(window.innerWidth / 2), y: Math.round(window.innerHeight * 0.62) };
  }
  return { x: 195, y: 520 };
}

export function emitCelebration(detail) {
  if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") return;
  try {
    window.dispatchEvent(new window.CustomEvent(CELEBRATION_EVENT, { detail }));
  } catch {
    /* celebrations are garnish, never a blocker */
  }
}

export function emitTouch(point) {
  if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") return;
  try {
    window.dispatchEvent(new window.CustomEvent(TOUCH_EVENT, { detail: point || getLastPointer() }));
  } catch {
    /* garnish */
  }
}
