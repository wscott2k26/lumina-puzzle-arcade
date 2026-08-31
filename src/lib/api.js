import { Capacitor } from "@capacitor/core";

export const WEB_APP_ORIGIN = String(import.meta.env.VITE_API_BASE_URL || "https://lumina-puzzle-arcade.vercel.app").replace(/\/$/, "");

export function isNativeApp() {
  return Capacitor.isNativePlatform();
}

export function apiUrl(path) {
  const safePath = String(path || "/").startsWith("/") ? String(path || "/") : `/${path}`;
  return isNativeApp() ? `${WEB_APP_ORIGIN}${safePath}` : safePath;
}
