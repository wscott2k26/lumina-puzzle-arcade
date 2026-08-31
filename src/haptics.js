import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";

function canVibrate() {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

function native() {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function hapTap() {
  if (native()) {
    Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    return;
  }
  if (canVibrate()) navigator.vibrate(12);
}

export function hapCrunch() {
  if (native()) {
    Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
    return;
  }
  if (canVibrate()) navigator.vibrate([18, 30, 22, 24, 40, 18, 12]);
}

export function hapWarn() {
  if (native()) {
    Haptics.notification({ type: NotificationType.Warning }).catch(() => {});
    return;
  }
  if (canVibrate()) navigator.vibrate([8, 40, 8]);
}

export function hapWin() {
  if (native()) {
    Haptics.notification({ type: NotificationType.Success }).catch(() => {});
    return;
  }
  if (canVibrate()) navigator.vibrate([12, 40, 18, 50, 28]);
}
