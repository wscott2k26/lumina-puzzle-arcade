import { SKILL_META, deriveSkillScores, levelFromXp } from "./playerProgress.js";

// Share My Stats — every number in these texts comes straight from the
// player's real state. Nothing is rounded up, padded, or invented.
// Transport order: the native Capacitor Share plugin when the native
// build provides it, then the Web Share API, then the clipboard.
// Never throws — sharing is a garnish, not a gate.

export const APP_URL = "https://lumina-puzzle-arcade.vercel.app";

function bestSkillLine(player) {
  const scores = deriveSkillScores(player || {});
  let best = null;
  for (const skill of SKILL_META) {
    const score = Number(scores[skill.key] || 0);
    if (score > 0 && (!best || score > best.score)) best = { label: skill.label, score };
  }
  return best ? `Strongest skill: ${best.label} (${best.score})` : null;
}

export function buildStatsShareText(player, level = levelFromXp(player?.xp || 0)) {
  const lines = [
    "🧠 My Lumina brain-training stats",
    `Level ${level} · 🔥 ${Number(player?.streak || 0)}-day streak`,
    `${Number(player?.xp || 0).toLocaleString()} XP · ${Number(player?.lumens || 0).toLocaleString()} Lumens`,
    `${Number(player?.totalGames || 0).toLocaleString()} games played · ${Number(player?.wins || 0).toLocaleString()} wins`,
  ];
  const best = bestSkillLine(player);
  if (best) lines.push(best);
  lines.push(`Train with me: ${APP_URL}`, "#LuminaBrainGames");
  return lines.join("\n");
}

export function buildTrophyShareText(player, trophies) {
  const earned = (trophies || []).filter((trophy) => trophy.earned);
  const latest = [...earned].reverse()[0];
  const lines = [
    `🏆 My Lumina trophy case: ${earned.length} of ${(trophies || []).length} trophies earned`,
    `Level ${levelFromXp(player?.xp || 0)} · 🔥 ${Number(player?.streak || 0)}-day streak`,
  ];
  if (latest) lines.push(`Latest trophy: ${latest.name} — ${latest.goal}`);
  lines.push(`See the case: ${APP_URL}`, "#LuminaBrainGames");
  return lines.join("\n");
}

export function buildCertificateShareText({ name, dateLabel, gamesCompleted, totalGames, xpEarned, streak, level }) {
  return [
    `🎓 ${name} completed the Lumina Daily Workout — ${dateLabel}`,
    `${gamesCompleted}/${totalGames} games · +${Number(xpEarned || 0).toLocaleString()} XP · 🔥 ${Number(streak || 0)}-day streak · Level ${level}`,
    `Earn yours: ${APP_URL}`,
    "#LuminaBrainGames",
  ].join("\n");
}

export async function shareText({ title = "Lumina", text }) {
  try {
    const { Capacitor, registerPlugin } = await import("@capacitor/core");
    if (Capacitor?.isNativePlatform?.()) {
      const Share = registerPlugin("Share");
      await Share.share({ title, text, dialogTitle: title });
      return "native";
    }
  } catch { /* plugin not installed in this build — fall through */ }
  try {
    if (typeof navigator !== "undefined" && navigator.share) {
      await navigator.share({ title, text });
      return "web";
    }
  } catch { /* user dismissed or share failed — try the clipboard */ }
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return "clipboard";
    }
  } catch { /* nothing left to try */ }
  return "failed";
}
