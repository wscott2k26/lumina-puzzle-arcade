import { dayDiff } from "./playerProgress.js";

// Play In-App Review ask — strict gating so it never feels like nagging:
// - only after a COMPLETED daily workout
// - only from day 3 of a player's history (3+ distinct active days)
// - at most once per 30 days
// - a dismissal snoozes it for 90 days
export const REVIEW_MIN_ACTIVE_DAYS = 3;
export const REVIEW_COOLDOWN_DAYS = 30;
export const REVIEW_SNOOZE_DAYS = 90;
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.stormandme.lumina";

export function reviewEligibility(player, date) {
  const retention = player?.retention || {};
  const activeDays = new Set(player?.activeDates || []).size;
  if (activeDays < REVIEW_MIN_ACTIVE_DAYS) return { eligible: false, reason: "too-early" };
  const workoutDone = player?.daily?.date === date && (player?.daily?.completed || []).length >= 5;
  if (!workoutDone) return { eligible: false, reason: "workout-incomplete" };
  if (retention.reviewSnoozedUntil && date < retention.reviewSnoozedUntil) {
    return { eligible: false, reason: "snoozed" };
  }
  if (retention.reviewLastAsked && dayDiff(retention.reviewLastAsked, date) < REVIEW_COOLDOWN_DAYS) {
    return { eligible: false, reason: "cooldown" };
  }
  return { eligible: true, reason: "ok" };
}

// Ask through the native Play In-App Review API when a Capacitor plugin is
// present; otherwise fall back gracefully to the store listing. Never throws.
export async function requestStoreReview() {
  try {
    const { Capacitor, registerPlugin } = await import("@capacitor/core");
    if (Capacitor?.isNativePlatform?.()) {
      const InAppReview = registerPlugin("InAppReview");
      await InAppReview.requestReview();
      return "native";
    }
  } catch { /* plugin not installed in this build — fall through to the link */ }
  try {
    window.open(PLAY_STORE_URL, "_blank", "noopener");
  } catch { /* review is optional; never block the celebration */ }
  return "fallback";
}
