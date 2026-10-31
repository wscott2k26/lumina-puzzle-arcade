import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar, Style } from "@capacitor/status-bar";
import { SocialLogin } from "@capgo/capacitor-social-login";
import { WEB_APP_ORIGIN } from "@/lib/api";

const GOOGLE_WEB_CLIENT_ID = String(import.meta.env.VITE_GOOGLE_WEB_CLIENT_ID || "516759701042-1j43chkqtgl8hf49j0cql8gf34sun3e9.apps.googleusercontent.com").trim();
const GOOGLE_IOS_CLIENT_ID = String(import.meta.env.VITE_GOOGLE_IOS_CLIENT_ID || "").trim();
let initialized = false;
let socialReady = false;
let fetchBridged = false;

export function isNativeRuntime() { return Capacitor.isNativePlatform(); }
export function nativeGoogleAvailable() {
  if (!isNativeRuntime()) return true;
  return Capacitor.getPlatform() === "android" || Boolean(GOOGLE_IOS_CLIENT_ID);
}

function installNativeFetchBridge() {
  if (!isNativeRuntime() || fetchBridged || typeof window === "undefined" || typeof window.fetch !== "function") return;
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    if (typeof input === "string" && (input === "/api" || input.startsWith("/api/"))) {
      return originalFetch(`${WEB_APP_ORIGIN}${input}`, init);
    }
    return originalFetch(input, init);
  };
  fetchBridged = true;
}

export async function initializeNativeRuntime() {
  if (!isNativeRuntime() || initialized) return;
  initialized = true;
  document.documentElement.classList.add("lumina-native");
  installNativeFetchBridge();
  const platform = Capacitor.getPlatform();
  const nativeSetup = [
    StatusBar.setStyle({ style: Style.Light }),
    platform === "android" ? StatusBar.setBackgroundColor({ color: "#070B1D" }) : Promise.resolve(),
    SplashScreen.hide({ fadeOutDuration: 320 }),
  ];
  if (nativeGoogleAvailable()) {
    const google = { webClientId: GOOGLE_WEB_CLIENT_ID, mode: "online" };
    if (platform === "ios") { google.iOSClientId = GOOGLE_IOS_CLIENT_ID; google.iOSServerClientId = GOOGLE_WEB_CLIENT_ID; }
    nativeSetup.push(SocialLogin.initialize({ google }).then(() => { socialReady = true; }));
  }
  await Promise.allSettled(nativeSetup);
}

export async function nativeGoogleIdToken() {
  if (!isNativeRuntime()) return null;
  if (!nativeGoogleAvailable()) throw new Error("Google sign-in is not configured on this device yet");
  await initializeNativeRuntime();
  if (!socialReady) {
    const google = { webClientId: GOOGLE_WEB_CLIENT_ID, mode: "online" };
    if (Capacitor.getPlatform() === "ios") { google.iOSClientId = GOOGLE_IOS_CLIENT_ID; google.iOSServerClientId = GOOGLE_WEB_CLIENT_ID; }
    await SocialLogin.initialize({ google }); socialReady = true;
  }
  const response = await SocialLogin.login({ provider: "google", options: { scopes: ["email", "profile"] } });
  const result = response?.result;
  if (!result || result.responseType !== "online" || !result.idToken) throw new Error("Google did not return an identity token");
  return result.idToken;
}

export function nativeImpact(kind = "light") {
  if (!isNativeRuntime()) return false;
  const style = kind === "heavy" ? ImpactStyle.Heavy : kind === "medium" ? ImpactStyle.Medium : ImpactStyle.Light;
  Haptics.impact({ style }).catch(() => {}); return true;
}
