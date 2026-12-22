import { useState } from "react";
import { BellRing, CheckCircle2, Clock3, Plus, X } from "lucide-react";
import SproutMascot from "@/components/lumina/SproutMascot";
import { usePlayer } from "@/context/PlayerContext";
import { todayKey } from "@/lib/playerProgress";
import {
  AUTO_REMINDER_TIME,
  MAX_REMINDER_TIMES,
  loadReminderSettings,
  reminderTimesFor,
  remindersSupported,
  requestReminderPermission,
  saveReminderSettings,
  syncReminders,
} from "@/lib/reminders";

function formatTime(time) {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

// Her Reminders settings (owner, Dec 22 2026): the player picks
// the times — or lets her choose one gentle daily nudge. She
// speaks every notification herself, and she stands down once
// today's workout is done.
export default function RemindersSection() {
  const { player, challenges } = usePlayer();
  const [settings, setSettings] = useState(() => loadReminderSettings());
  const [newTime, setNewTime] = useState("12:00");
  const [note, setNote] = useState("");

  const workoutDoneToday =
    player.daily.date === todayKey() && player.daily.completed.length >= (challenges.length || 5);

  const apply = (next) => {
    const saved = saveReminderSettings(next);
    setSettings(saved);
    syncReminders(saved, { workoutDoneToday }).catch(() => {});
  };

  const toggleEnabled = async () => {
    if (!settings.enabled) {
      // Permission is asked HERE, in context — never on first open.
      const result = await requestReminderPermission();
      if (result === "denied") {
        setNote("Notifications are off for Lumina in your system settings — she can't call until they're allowed there.");
      } else if (result === "unsupported") {
        setNote(remindersSupported()
          ? "Couldn't reach the notification service — your settings are saved and she'll try again next visit."
          : "Reminders ring inside the Lumina mobile app. Your settings are saved and will be waiting there.");
      } else {
        setNote("");
      }
    }
    apply({ ...settings, enabled: !settings.enabled });
  };

  const addTime = () => {
    if (!/^\d{2}:\d{2}$/.test(newTime)) return;
    if (settings.times.includes(newTime) || settings.times.length >= MAX_REMINDER_TIMES) return;
    apply({ ...settings, mode: "custom", times: [...settings.times, newTime].sort() });
  };

  const removeTime = (time) => {
    if (settings.times.length <= 1) return;
    apply({ ...settings, times: settings.times.filter((t) => t !== time) });
  };

  return (
    <section className="premium-glass mt-3 rounded-[28px] p-4">
      <div className="flex items-center gap-3">
        <div className="shrink-0">
          <SproutMascot size={54} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-sm font-black text-white">
            Her reminders <BellRing className="h-4 w-4 text-[#fbbf24]" />
          </p>
          <p className="mt-1 text-xs leading-5 text-white/40">
            She&rsquo;ll call you to your brain workout — in her own voice, never a generic buzz. Done for the day? She stands down and lets you rest.
          </p>
        </div>
        <button
          onClick={toggleEnabled}
          role="switch"
          aria-label="Toggle her reminders"
          aria-checked={settings.enabled}
          className={`relative h-11 w-16 shrink-0 rounded-full border transition ${settings.enabled ? "border-[#03bffc]/30 bg-[#03bffc]/20" : "border-white/10 bg-white/[.06]"}`}
        >
          <span className={`absolute top-1.5 h-8 w-8 rounded-full bg-white transition ${settings.enabled ? "left-7" : "left-1.5"}`} />
        </button>
      </div>

      {note && (
        <p className="mt-3 rounded-2xl border border-amber-300/20 bg-amber-400/10 px-3.5 py-2.5 text-[11px] font-semibold leading-5 text-amber-100">{note}</p>
      )}

      {settings.enabled && (
        <div className="mt-4">
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Reminder mode">
            <button
              onClick={() => apply({ ...settings, mode: "auto" })}
              aria-pressed={settings.mode === "auto"}
              className={`min-h-11 rounded-2xl border px-3 py-2 text-left text-[11px] font-black transition ${settings.mode === "auto" ? "border-cyan-200/50 bg-white/[.1] text-white" : "border-white/[.08] bg-white/[.04] text-white/55"}`}
            >
              Let her choose
            </button>
            <button
              onClick={() => apply({ ...settings, mode: "custom" })}
              aria-pressed={settings.mode === "custom"}
              className={`min-h-11 rounded-2xl border px-3 py-2 text-left text-[11px] font-black transition ${settings.mode === "custom" ? "border-cyan-200/50 bg-white/[.1] text-white" : "border-white/[.08] bg-white/[.04] text-white/55"}`}
            >
              My times
            </button>
          </div>

          {settings.mode === "auto" ? (
            <p className="mt-3 flex items-start gap-2 text-[11px] font-semibold leading-5 text-white/55">
              <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-[#86d3ed]" />
              One gentle nudge a day at {formatTime(AUTO_REMINDER_TIME)} — her pick, plain and simple. The moment today&rsquo;s workout is done, she cancels the rest of the day.
            </p>
          ) : (
            <div className="mt-3">
              <div className="flex flex-wrap gap-2">
                {reminderTimesFor(settings).map((time) => (
                  <span key={time} className="tnum flex items-center gap-1.5 rounded-full border border-white/15 bg-black/20 py-1.5 pl-3.5 pr-2 font-display text-xs font-black text-white">
                    {formatTime(time)}
                    <button
                      onClick={() => removeTime(time)}
                      disabled={settings.times.length <= 1}
                      aria-label={`Remove the ${formatTime(time)} reminder`}
                      className="grid h-6 w-6 place-items-center rounded-full bg-white/10 text-white/70 transition enabled:active:scale-90 disabled:opacity-30"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="time"
                  value={newTime}
                  onChange={(event) => setNewTime(event.target.value)}
                  aria-label="New reminder time"
                  className="tnum min-h-11 flex-1 rounded-2xl border border-white/12 bg-black/25 px-3.5 font-display text-sm font-black text-white [color-scheme:dark]"
                />
                <button
                  onClick={addTime}
                  disabled={settings.times.length >= MAX_REMINDER_TIMES || settings.times.includes(newTime)}
                  className="flex min-h-11 items-center gap-1.5 rounded-2xl bg-white px-4 text-xs font-black text-[#024fc0] transition enabled:active:scale-[.97] disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />Add time
                </button>
              </div>
              <p className="mt-2.5 text-[10px] font-semibold leading-4 text-white/35">
                Up to {MAX_REMINDER_TIMES} times a day — and every one of them stands down once today&rsquo;s workout is complete.
              </p>
            </div>
          )}

          {workoutDoneToday && (
            <p className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-emerald-200">
              <CheckCircle2 className="h-4 w-4" />Today&rsquo;s workout is done — she&rsquo;s standing down until tomorrow.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
