const DISMISS_KEY = "nix.install.dismissed";

export function isStandalone() {
  try {
    if (window.Capacitor?.isNativePlatform?.()) return true;
  } catch {
    /* ignore */
  }
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    Boolean(window.navigator.standalone)
  );
}

export function isIos() {
  const ua = navigator.userAgent || "";
  const iOS = /iPhone|iPad|iPod/i.test(ua);
  const iPadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return iOS || iPadOs;
}

export function wasDismissed() {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

export function dismissInstall() {
  try {
    localStorage.setItem(DISMISS_KEY, "1");
  } catch {
    /* ignore */
  }
}

let deferredPrompt = null;
let listenersBound = false;

export function pendingPrompt() {
  return deferredPrompt;
}

export function bindInstallListeners(onChange) {
  if (listenersBound) return;
  listenersBound = true;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    onChange?.();
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    dismissInstall();
    onChange?.();
  });
}

export async function promptInstall() {
  if (!deferredPrompt) return false;
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice.catch(() => ({ outcome: "dismissed" }));
  deferredPrompt = null;
  return choice.outcome === "accepted";
}

export function installMode() {
  if (isStandalone() || wasDismissed()) return "hidden";
  if (pendingPrompt()) return "prompt";
  if (isIos()) return "ios";
  return "manual";
}
