import { Capacitor, registerPlugin } from "@capacitor/core";

export const PRODUCT_ID = "nix_nest_forever";
export const PRICE_LABEL = "$6.99";
export const PRIVACY_URL = "https://nix-eats-trials.vercel.app/privacy.html";
export const SUPPORT_URL = "https://nix-eats-trials.vercel.app/support.html";

const NixIap = registerPlugin("NixIap");

function isNative() {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function iapAvailable() {
  return isNative();
}

export async function getProduct() {
  if (!isNative()) {
    return {
      id: PRODUCT_ID,
      title: "Nix nest",
      price: PRICE_LABEL,
      available: false,
      reason: "web-preview",
    };
  }
  try {
    const info = await NixIap.getProduct({ id: PRODUCT_ID });
    return { id: PRODUCT_ID, price: PRICE_LABEL, available: true, ...info };
  } catch (err) {
    return {
      id: PRODUCT_ID,
      price: PRICE_LABEL,
      available: false,
      reason: err?.message || "iap-unavailable",
    };
  }
}

export async function purchaseNest() {
  if (!isNative()) {
    return { ok: false, owned: false, reason: "web-preview" };
  }
  try {
    const result = await NixIap.purchase({ id: PRODUCT_ID });
    return { ok: Boolean(result?.owned), owned: Boolean(result?.owned), ...result };
  } catch (err) {
    return { ok: false, owned: false, reason: err?.message || "purchase-failed" };
  }
}

export async function restoreNest() {
  if (!isNative()) {
    return { ok: false, owned: false, reason: "web-preview" };
  }
  try {
    const result = await NixIap.restore({ id: PRODUCT_ID });
    return { ok: true, owned: Boolean(result?.owned), ...result };
  } catch (err) {
    return { ok: false, owned: false, reason: err?.message || "restore-failed" };
  }
}
