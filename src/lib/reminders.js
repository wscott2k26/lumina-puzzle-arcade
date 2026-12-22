import { Capacitor } from "@capacitor/core";
import { pickNoRepeat } from "./celebrations.js";
import { daypartFor } from "./livingMascot.js";
import { storageGet, storageSet } from "./storage.js";

// ————————————————————————————————————————————————————————————————
// Her Reminders (owner, Dec 22 2026): the sprout calls the player
// to their brain workout — at times THE PLAYER chooses, or at one
// gentle time she picks. User choice is the point; both paths are
// first-class.
//
//   • Custom mode: up to 6 player-picked times.
//   • Auto mode: one nudge a day at AUTO_REMINDER_TIME. (Honest
//     note: the app stores no play-time history, so her pick is a
//     fixed, plainly-labeled 10:00 AM — not a fake "learned" time.)
//   • Her voice only: lines rotate per daypart with the no-repeat
//     rule — never a generic "You have a notification".
//   • Smart stand-down: once today's workout is complete, the
//     rest of today's reminders are skipped. She encourages; she
//     doesn't nag.
//   • Tech: @capacitor/local-notifications, on-device. Permission
//     is requested in context (when the player turns reminders
//     on), never on first open. Web / no-plugin environments
//     degrade silently: settings persist, nothing crashes, and
//     the section says plainly that reminders ring in the app.
// ————————————————————————————————————————————————————————————————

export const REMINDER_SETTINGS_KEY = "lumina-reminders-v1";
export const AUTO_REMINDER_TIME = "10:00";
export const MAX_REMINDER_TIMES = 6;
const NOTIFICATION_ID_BASE = 41000;
const NOTIFICATION_ID_LIMIT = 42000;

export const DEFAULT_REMINDER_SETTINGS = Object.freeze({
  enabled: false,
  mode: "auto",
  times: ["12:00"],
});

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function normalizeReminderSettings(raw) {
  const base = { ...DEFAULT_REMINDER_SETTINGS };
  if (!raw || typeof raw !== "object") return base;
  const times = Array.isArray(raw.times)
    ? [...new Set(raw.times.filter((t) => typeof t === "string" && TIME_PATTERN.test(t)))].sort().slice(0, MAX_REMINDER_TIMES)
    : base.times;
  return {
    enabled: raw.enabled === true,
    mode: raw.mode === "custom" ? "custom" : "auto",
    times: times.length ? times : [...base.times],
  };
}

export function loadReminderSettings() {
  try {
    return normalizeReminderSettings(JSON.parse(storageGet(REMINDER_SETTINGS_KEY) || "null"));
  } catch {
    return { ...DEFAULT_REMINDER_SETTINGS };
  }
}

export function saveReminderSettings(settings) {
  const normalized = normalizeReminderSettings(settings);
  try {
    storageSet(REMINDER_SETTINGS_KEY, JSON.stringify(normalized));
  } catch { /* private mode — settings simply won't persist */ }
  return normalized;
}

export function reminderTimesFor(settings) {
  const normalized = normalizeReminderSettings(settings);
  return normalized.mode === "custom" ? normalized.times : [AUTO_REMINDER_TIME];
}

// Her lines, keyed by the daypart the reminder lands in.
export const REMINDER_LINES = {
  morning: [
    "Your brain teaser's ready ☕ — she's got the coffee, you bring the mind.",
    "Morning reps, garden edition 🌿 Five games and the day's already yours.",
    "She saved you the sunny spot ☀️ Time for today's workout.",
  ],
  afternoon: [
    "Brain break o'clock 🧠 Five little games, one sharper afternoon.",
    "She's calling from the garden 🌼 Your daily workout is ready when you are.",
    "Midday mind-check ✨ A short workout beats a long slump.",
  ],
  evening: [
    "Golden hour, golden mind 🌇 One calm workout before the night is yours.",
    "The lantern's lit 🪔 She's waiting in the garden for today's session.",
    "Wind-down workout 🌙 Gentle games, deep breaths, done for the day.",
  ],
  night: [
    "One quiet round before bed 🌙 Light reps, sweet dreams.",
    "Nightcap's on, pace is gentle 🧢 A soft little workout, then sleep.",
    "Shh — the garden's sleeping 🤫 One calm session won't wake it.",
  ],
};

const LINE_MEMORY_KEY = "lumina-reminder-lines-v1";

export function reminderLineFor(at, rng = Math.random) {
  const daypart = daypartFor(at);
  const pool = REMINDER_LINES[daypart];
  let memory = {};
  try {
    memory = JSON.parse(storageGet(LINE_MEMORY_KEY) || "{}") || {};
  } catch { memory = {}; }
  const line = pickNoRepeat(pool, memory[daypart], rng);
  if (line && memory[daypart] !== line) {
    memory[daypart] = line;
    try {
      storageSet(LINE_MEMORY_KEY, JSON.stringify(memory));
    } catch { /* non-fatal */ }
  }
  return line;
}

// The pure plan: the next occurrence of each configured time,
// skipping today's slots once today's workout is done (stand-
// down) and rolling past times to tomorrow. Returns [{at, time}]
// sorted by time. No plugin, no storage — fully testable.
export function planReminders(settings, now = new Date(), workoutDoneToday = false) {
  const normalized = normalizeReminderSettings(settings);
  if (!normalized.enabled) return [];
  const plan = [];
  for (const time of reminderTimesFor(normalized)) {
    const [h, m] = time.split(":").map(Number);
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0);
    if (at.getTime() <= now.getTime() || workoutDoneToday) at.setDate(at.getDate() + 1);
    plan.push({ at, time });
  }
  return plan.sort((a, b) => a.at.getTime() - b.at.getTime());
}

// ——— Native scheduling (guarded; silent degrade off-device) ———

export function remindersSupported() {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

async function loadPlugin() {
  try {
    const mod = await import("@capacitor/local-notifications");
    return mod.LocalNotifications;
  } catch {
    return null;
  }
}

// Called ONLY from the settings toggle — permission is asked in
// context, when the player turns reminders on. Returns "granted",
// "denied", or "unsupported".
export async function requestReminderPermission() {
  if (!remindersSupported()) return "unsupported";
  const plugin = await loadPlugin();
  if (!plugin) return "unsupported";
  try {
    const current = await plugin.checkPermissions();
    if (current.display === "granted") return "granted";
    const asked = await plugin.requestPermissions();
    return asked.display === "granted" ? "granted" : "denied";
  } catch {
    return "unsupported";
  }
}

// Reconcile the device's scheduled notifications with the plan.
// Cancels only our own id range, then schedules the plan. Safe to
// call on every settings change and every workout completion.
export async function syncReminders(settings, { workoutDoneToday = false } = {}) {
  if (!remindersSupported()) return { supported: false, scheduled: 0 };
  const plugin = await loadPlugin();
  if (!plugin) return { supported: false, scheduled: 0 };
  try {
    const perm = await plugin.checkPermissions();
    if (perm.display !== "granted") return { supported: true, scheduled: 0, permission: perm.display };
    const pending = await plugin.getPending();
    const ours = (pending.notifications || []).filter(
      (n) => n.id >= NOTIFICATION_ID_BASE && n.id < NOTIFICATION_ID_LIMIT,
    );
    if (ours.length) await plugin.cancel({ notifications: ours.map((n) => ({ id: n.id })) });
    const plan = planReminders(settings, new Date(), workoutDoneToday);
    if (!plan.length) return { supported: true, scheduled: 0 };
    // Note on her voice as the notification SOUND: the clips are
    // bundled (public/voice/), but a custom notification sound
    // needs the clip placed in the native project (Android
    // res/raw, iOS bundle) at native-build time — until that step
    // lands, notifications keep the default sound and speak
    // through their text, which is always her line.
    await plugin.schedule({
      notifications: plan.map((slot, i) => ({
        id: NOTIFICATION_ID_BASE + i,
        title: "Lumina",
        body: reminderLineFor(slot.at),
        schedule: { at: slot.at, allowWhileIdle: true },
      })),
    });
    return { supported: true, scheduled: plan.length };
  } catch {
    return { supported: true, scheduled: 0, error: true };
  }
}
