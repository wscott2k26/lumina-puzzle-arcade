import { GAME_META, todayKey } from "./playerProgress.js";

// ---------------------------------------------------------------------------
// Lumina Premium — one-time lifetime unlock. Pay once, no subscription.
//
// House rules baked into this module:
// - The price lives in exactly ONE place (PREMIUM_PRICE_FALLBACK). When the
//   store bridge is live, the price shown comes from the store product at
//   runtime; the constant is only the fallback display.
// - FAIL-CLOSED billing: purchases flow through window.LuminaStoreBridge,
//   which the native build installs ONLY when the Play Billing / RevenueCat
//   plugin and its public keys are configured. No bridge -> no entitlement,
//   no checkout, and the app simply runs as the free tier. Nothing here
//   emulates a purchase or fabricates a receipt.
// - Free stays generous: Premium never gates anything the free tier already
//   has in v3.1.0 (daily workout, streaks + shields, XP/levels, 9 core games).
// ---------------------------------------------------------------------------

export const PREMIUM_SKU = "lumina_premium_lifetime";
export const PREMIUM_ENTITLEMENT_ID = "premium";

// Launch candidate: $6.99 one-time. Will's final call — this value must
// match the Play Console product when it is created. Single-sourced here.
export const PREMIUM_PRICE_FALLBACK = "$6.99";

// Free tier Skill Lab allowance: distinct drills finished per day.
// Premium makes the lab unlimited.
export const FREE_LAB_DAILY_ALLOWANCE = 12;

export const PREMIUM_CACHE_KEY = "lumina-premium-v1";

// --- Coaches ---------------------------------------------------------------
// The nine game mascots double as coaches. Three are Premium-only picks for
// the personal-coach slot (the rest stay free, as do all in-game mascots).
export const PREMIUM_COACH_KINDS = ["quiz", "2048", "tiles"];

export const COACHES = Object.keys(GAME_META).map((kind) => ({
  kind,
  name: `${GAME_META[kind].name} Coach`,
  skill: GAME_META[kind].skill,
  premium: PREMIUM_COACH_KINDS.includes(kind),
}));

export function coachByKind(kind) {
  return COACHES.find((coach) => coach.kind === kind) || null;
}

export function isPremiumCoach(kind) {
  return PREMIUM_COACH_KINDS.includes(kind);
}

// --- Color themes ------------------------------------------------------------
// "midnight" is the free default every build ships with. The three extra
// themes recolor the app backdrop (see html[data-theme=...] in index.css).
export const FREE_THEME_ID = "midnight";

export const COLOR_THEMES = [
  { id: "midnight", name: "Midnight", from: "#024fc0", to: "#03bffc", premium: false },
  { id: "aurora", name: "Aurora", from: "#7c3aed", to: "#2dd4bf", premium: true },
  { id: "ember", name: "Ember", from: "#9d174d", to: "#f59e0b", premium: true },
  { id: "lagoon", name: "Lagoon", from: "#0f766e", to: "#22d3ee", premium: true },
];

export function themeById(id) {
  return COLOR_THEMES.find((theme) => theme.id === id) || COLOR_THEMES[0];
}

export function isPremiumTheme(id) {
  return Boolean(themeById(id)?.premium);
}

// The theme a player actually sees: a stored Premium theme falls back to the
// free default whenever the entitlement is not active.
export function effectiveThemeId(player, entitled) {
  const wanted = player?.settings?.theme || FREE_THEME_ID;
  if (isPremiumTheme(wanted) && !entitled) return FREE_THEME_ID;
  return themeById(wanted).id;
}

export function effectiveCoachKind(player, entitled) {
  const wanted = player?.settings?.coach || null;
  if (wanted && isPremiumCoach(wanted) && !entitled) return null;
  return wanted;
}

// --- Skill Lab allowance -----------------------------------------------------

export function labStateFor(player, date = todayKey()) {
  const lab = player?.lab;
  if (!lab || lab.date !== date || !Array.isArray(lab.played)) return { date, played: [] };
  return { date, played: [...new Set(lab.played)] };
}

// Pure: returns a new player with `slug` recorded in today's lab plays.
// Same-day replays of an already-recorded drill change nothing.
export function recordLabPlay(player, slug, date = todayKey()) {
  if (!player || !slug) return player;
  const current = labStateFor(player, date);
  if (current.played.includes(slug)) return { ...player, lab: current };
  return { ...player, lab: { date, played: [...current.played, slug] } };
}

// Can this player open `slug` in the Skill Lab right now?
// - Premium: always.
// - Free: drills already finished today always reopen (no regressions);
//   otherwise the daily allowance of distinct drills applies.
export function labAccessFor(player, slug, { entitled = false, date = todayKey() } = {}) {
  const { played } = labStateFor(player, date);
  const used = played.length;
  if (entitled) return { allowed: true, reason: "premium", used, limit: null, played };
  if (played.includes(slug)) return { allowed: true, reason: "already-played", used, limit: FREE_LAB_DAILY_ALLOWANCE, played };
  if (used < FREE_LAB_DAILY_ALLOWANCE) return { allowed: true, reason: "allowance", used, limit: FREE_LAB_DAILY_ALLOWANCE, played };
  return { allowed: false, reason: "limit", used, limit: FREE_LAB_DAILY_ALLOWANCE, played };
}

// --- Store bridge (fail-closed) ----------------------------------------------

function defaultStorage() {
  try {
    if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  } catch { /* privacy mode / storage disabled */ }
  return null;
}

function defaultBridge() {
  try {
    if (typeof window !== "undefined") return window.LuminaStoreBridge || null;
  } catch { /* no window */ }
  return null;
}

// The bridge counts only when it exposes the full contract. Anything less
// is treated as "store not configured in this build".
export function resolveStoreBridge(candidate) {
  const bridge = candidate === undefined ? defaultBridge() : candidate;
  if (!bridge || typeof bridge !== "object") return null;
  if (typeof bridge.purchase !== "function") return null;
  if (typeof bridge.restorePurchases !== "function") return null;
  if (typeof bridge.getEntitlement !== "function") return null;
  return bridge;
}

export function loadCachedEntitlement(storage = defaultStorage()) {
  if (!storage) return { entitled: false, checkedAt: null };
  try {
    const raw = JSON.parse(storage.getItem(PREMIUM_CACHE_KEY) || "null");
    if (!raw || typeof raw !== "object") return { entitled: false, checkedAt: null };
    return { entitled: Boolean(raw.entitled), checkedAt: raw.checkedAt || null, productId: raw.productId || null };
  } catch {
    return { entitled: false, checkedAt: null };
  }
}

export function saveCachedEntitlement(state, storage = defaultStorage()) {
  if (!storage) return;
  try {
    storage.setItem(PREMIUM_CACHE_KEY, JSON.stringify({
      entitled: Boolean(state?.entitled),
      checkedAt: state?.checkedAt || new Date().toISOString(),
      productId: state?.productId || PREMIUM_SKU,
    }));
  } catch { /* best effort */ }
}

// Normalize the shapes a RevenueCat-shaped bridge may report:
// - { active: boolean, productId? }
// - CustomerInfo: { entitlements: { active: { premium: {...} } } }
// - { entitlements: { all: { premium: { isActive } } } }
export function entitlementActiveFrom(info) {
  if (!info || typeof info !== "object") return false;
  if (typeof info.active === "boolean") return info.active;
  const active = info.entitlements?.active;
  if (active && (active[PREMIUM_ENTITLEMENT_ID] || active[PREMIUM_SKU])) return true;
  const all = info.entitlements?.all;
  const entry = all?.[PREMIUM_ENTITLEMENT_ID] || all?.[PREMIUM_SKU];
  if (entry && (entry.isActive === true || entry.active === true)) return true;
  return false;
}

function unavailableState() {
  return { entitled: false, storeAvailable: false, price: PREMIUM_PRICE_FALLBACK, checkedAt: null };
}

// Ask the store (via the bridge) what this player owns. With no bridge the
// answer is fail-closed free — a cached "entitled" is never honored on its
// own; it only speeds up first paint while a live bridge revalidates.
export async function revalidatePremium({ bridge, storage } = {}) {
  const store = resolveStoreBridge(bridge);
  if (!store) return unavailableState();
  try {
    const info = await store.getEntitlement();
    const entitled = entitlementActiveFrom(info);
    let price = PREMIUM_PRICE_FALLBACK;
    if (typeof store.getProduct === "function") {
      try {
        const product = await store.getProduct({ productId: PREMIUM_SKU });
        if (product?.priceString) price = String(product.priceString);
        else if (product?.price) price = String(product.price);
      } catch { /* fallback price display */ }
    }
    const state = { entitled, storeAvailable: true, price, checkedAt: new Date().toISOString() };
    saveCachedEntitlement(state, storage);
    return state;
  } catch {
    return { entitled: false, storeAvailable: true, price: PREMIUM_PRICE_FALLBACK, checkedAt: null };
  }
}

function isCancelError(error) {
  const text = `${error?.code || ""} ${error?.message || error || ""}`.toLowerCase();
  return text.includes("cancel") || text.includes("usercancelled") || text.includes("user_cancelled");
}

// One purchase attempt. Returns a status the UI can speak plainly:
// "purchased" | "cancelled" | "unavailable" | "error".
export async function purchasePremium({ bridge, storage } = {}) {
  const store = resolveStoreBridge(bridge);
  if (!store) return { status: "unavailable", entitled: false };
  try {
    await store.purchase({ productId: PREMIUM_SKU });
  } catch (error) {
    if (isCancelError(error)) return { status: "cancelled", entitled: false };
    return { status: "error", entitled: false };
  }
  const state = await revalidatePremium({ bridge: store, storage });
  return { status: state.entitled ? "purchased" : "error", entitled: state.entitled, price: state.price };
}

// Restore a previous purchase (new device, reinstall, second phone).
export async function restorePremium({ bridge, storage } = {}) {
  const store = resolveStoreBridge(bridge);
  if (!store) return { status: "unavailable", entitled: false };
  try {
    await store.restorePurchases();
  } catch {
    return { status: "error", entitled: false };
  }
  const state = await revalidatePremium({ bridge: store, storage });
  return { status: state.entitled ? "restored" : "none", entitled: state.entitled, price: state.price };
}
