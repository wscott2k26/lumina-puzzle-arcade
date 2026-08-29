import { Capacitor } from "@capacitor/core";

export const WEB_APP_ORIGIN = "https://lumina-puzzle-arcade-wscott2k26s-projects.vercel.app";

export function isNativeApp() {
  return Capacitor.isNativePlatform();
}

export function apiUrl(path) {
  const safePath = String(path || "/").startsWith("/") ? String(path || "/") : `/${path}`;
  return isNativeApp() ? `${WEB_APP_ORIGIN}${safePath}` : safePath;
}
