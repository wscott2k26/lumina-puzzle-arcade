import { dayDiff } from "./playerProgress.js";
import { storageGet, storageSet } from "./storage.js";

// Sign-in discoverability prompts — strict anti-nag rules, modeled on
// the review ask's discipline:
// - The Home card shows to signed-out players only. Dismissing it
//   snoozes it for 14 days; a second dismissal snoozes it for 45 days.
//   It never appears more often than that, and never after sign-in.
// - The post-workout prompt is ONE-TIME, ever: it is offered once,
//   after the player's first completed daily workout, and never again
//   (win or lose the tap, the moment is spent).
// State is device-local bookkeeping, kept separate from player progress
// so it never syncs, merges, or clobbers anything.

export const SIGNIN_PROMPT_KEY = "lumina-signin-prompt-v1";
export const HOME_CARD_SNOOZE_DAYS = 14;
export const HOME_CARD_SECOND_SNOOZE_DAYS = 45;

export function emptySignInPromptState() {
  return { homeDismissedAt: null, homeDismissals: 0, workoutPromptAt: null };
}

export function loadSignInPromptState() {
  try {
    const raw = JSON.parse(storageGet(SIGNIN_PROMPT_KEY, "null") || "null");
    if (!raw || typeof raw !== "object") return emptySignInPromptState();
    return { ...emptySignInPromptState(), ...raw };
  } catch {
    return emptySignInPromptState();
  }
}

export function saveSignInPromptState(state) {
  storageSet(SIGNIN_PROMPT_KEY, JSON.stringify(state));
  return state;
}

// Pure visibility rules — the tests pin these down.
export function homeCardVisible(state, date) {
  if (!state?.homeDismissedAt) return true;
  const snooze = Number(state.homeDismissals || 0) >= 2 ? HOME_CARD_SECOND_SNOOZE_DAYS : HOME_CARD_SNOOZE_DAYS;
  return dayDiff(state.homeDismissedAt, date) >= snooze;
}

export function dismissHomeCard(state, date) {
  return {
    ...(state || emptySignInPromptState()),
    homeDismissedAt: date,
    homeDismissals: Number(state?.homeDismissals || 0) + 1,
  };
}

export function workoutPromptVisible(state) {
  return !state?.workoutPromptAt;
}

export function markWorkoutPromptShown(state, date) {
  if (state?.workoutPromptAt) return state;
  return { ...(state || emptySignInPromptState()), workoutPromptAt: date };
}
