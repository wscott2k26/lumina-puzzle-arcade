export const LUMINA_MASCOT_REACTION = "lumina:mascot-reaction";
export function triggerMascotReaction(kind) {
  if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") return;
  window.dispatchEvent(new CustomEvent(LUMINA_MASCOT_REACTION, { detail: { kind, at: Date.now() } }));
}
