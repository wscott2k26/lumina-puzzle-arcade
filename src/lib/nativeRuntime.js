import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar, Style } from "@capacitor/status-bar";
import { SocialLogin } from "@capgo/capacitor-social-login";

const GOOGLE_WEB_CLIENT_ID = "516759701042-1j43chkqtgl8hf49j0cql8gf34sun3e9.apps.googleusercontent.com";
const GOOGLE_IOS_CLIENT_ID = String(import.meta.env.VITE_GOOGLE_IOS_CLIENT_ID || "").trim();
let initialized = false;
let socialReady = false;

export function isNativeRuntime() {
  return Capacitor.isNativePlatform();
}

export function nativeGoogleAvailable() {
  if (!isNativeRuntime()) return true;
  return Capacitor.getPlatform() === "android" || Boolean(GOOGLE_IOS_CLIENT_ID);
}

export async function initializeNativeRuntime() {
  if (!isNativeRuntime() || initialized) return;
  initialized = true;
  document.documentElement.classList.add("lumina-native");

  const platform = Capacitor.getPlatform();
  const nativeSetup = [
    StatusBar.setStyle({ style: Style.Light }),
    platform === "android" ? StatusBar.setBackgroundColor({ color: "#070B1D" }) : Promise.resolve(),
    SplashScreen.hide({ fadeOutDuration: 320 }),
  ];

  if (nativeGoogleAvailable()) {
    const google = {
      webClientId: GOOGLE_WEB_CLIENT_ID,
      mode: "online",
    };
    if (platform === "ios") {
      google.iOSClientId = GOOGLE_IOS_CLIENT_ID;
      google.iOSServerClientId = GOOGLE_WEB_CLIENT_ID;
    }
    nativeSetup.push(
      SocialLogin.initialize({ google }).then(() => { socialReady = true; }),
    );
  }

  await Promise.allSettled(nativeSetup);
}

export async function nativeGoogleIdToken() {
  if (!isNativeRuntime()) return null;
  if (!nativeGoogleAvailable()) throw new Error("Google sign-in is not configured on this device yet");
  await initializeNativeRuntime();
  if (!socialReady) {
    await SocialLogin.initialize({
      google: {
        webClientId: GOOGLE_WEB_CLIENT_ID,
        ...(Capacitor.getPlatform() === "ios"
          ? { iOSClientId: GOOGLE_IOS_CLIENT_ID, iOSServerClientId: GOOGLE_WEB_CLIENT_ID }
          : {}),
        mode: "online",
      },
    });
    socialReady = true;
  }

  const response = await SocialLogin.login({
    provider: "google",
    options: { scopes: ["email", "profile"] },
  });
  const result = response?.result;
  if (!result || result.responseType !== "online" || !result.idToken) {
    throw new Error("Google did not return an identity token");
  }
  return result.idToken;
}

export function nativeImpact(kind = "light") {
  if (!isNativeRuntime()) return false;
  const style = kind === "heavy" ? ImpactStyle.Heavy : kind === "medium" ? ImpactStyle.Medium : ImpactStyle.Light;
  Haptics.impact({ style }).catch(() => {});
  return true;
}
