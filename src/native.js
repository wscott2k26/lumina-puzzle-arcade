import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { Keyboard } from "@capacitor/keyboard";
import { Network } from "@capacitor/network";
import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar, Style } from "@capacitor/status-bar";

export function isNative() {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function nativePlatform() {
  try {
    return Capacitor.getPlatform();
  } catch {
    return "web";
  }
}

let online = typeof navigator === "undefined" ? true : navigator.onLine !== false;
const listeners = new Set();

export function isOnline() {
  return online;
}

export function onNetwork(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emitNetwork() {
  for (const fn of listeners) {
    try { fn(online); } catch { /* ignore */ }
  }
}

export async function bootNative() {
  if (!isNative()) {
    window.addEventListener("online", () => { online = true; emitNetwork(); });
    window.addEventListener("offline", () => { online = false; emitNetwork(); });
    return;
  }

  document.documentElement.classList.add("native");
  document.body?.classList.add("native");

  try {
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: "#0E0B18" });
    await StatusBar.setOverlaysWebView({ overlay: true });
  } catch { /* webview may not support overlay */ }

  try { await SplashScreen.hide({ fadeOutDuration: 280 }); } catch { /* ignore */ }

  try {
    const status = await Network.getStatus();
    online = Boolean(status.connected);
  } catch { /* ignore */ }

  try {
    Network.addListener("networkStatusChange", (status) => {
      online = Boolean(status.connected);
      emitNetwork();
    });
  } catch { /* ignore */ }

  try {
    App.addListener("backButton", ({ canGoBack }) => {
      if (canGoBack) window.history.back();
    });
  } catch { /* ignore */ }

  try {
    Keyboard.addListener("keyboardWillShow", () => {
      document.body.classList.add("keyboard");
    });
    Keyboard.addListener("keyboardWillHide", () => {
      document.body.classList.remove("keyboard");
    });
  } catch { /* ignore */ }
}
