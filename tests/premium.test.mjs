import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { freshPlayer, mergePlayerProgress } from "../src/lib/playerProgress.js";
import {
  COACHES,
  COLOR_THEMES,
  FREE_LAB_DAILY_ALLOWANCE,
  PREMIUM_COACH_KINDS,
  PREMIUM_PRICE_FALLBACK,
  PREMIUM_SKU,
  effectiveCoachKind,
  effectiveThemeId,
  entitlementActiveFrom,
  isPremiumCoach,
  isPremiumTheme,
  labAccessFor,
  labStateFor,
  loadCachedEntitlement,
  purchasePremium,
  recordLabPlay,
  resolveStoreBridge,
  restorePremium,
  revalidatePremium,
  saveCachedEntitlement,
} from "../src/lib/premium.js";

const DAY = "2026-12-21";
const NEXT_DAY = "2026-12-22";

function fakeStorage(seed = {}) {
  const map = new Map(Object.entries(seed));
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    _map: map,
  };
}

// --- Catalog constants -------------------------------------------------------
assert.equal(PREMIUM_SKU, "lumina_premium_lifetime", "the one and only Premium product id");
assert.match(PREMIUM_PRICE_FALLBACK, /^\$\d+\.\d{2}$/, "fallback price is a plain dollar amount");
assert.equal(FREE_LAB_DAILY_ALLOWANCE, 12, "free lab allowance is 12 distinct drills a day");

// The price is single-sourced: no other source file may carry a $ amount.
{
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src");
  const offenders = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(js|jsx)$/.test(entry.name)) {
        const text = fs.readFileSync(full, "utf8");
        if (/\$\d+\.\d{2}/.test(text) && !full.endsWith(path.join("lib", "premium.js"))) offenders.push(full);
      }
    }
  };
  walk(root);
  assert.deepEqual(offenders, [], `price strings must live only in src/lib/premium.js, found: ${offenders.join(", ")}`);
}

// --- Skill Lab allowance -----------------------------------------------------
{
  const fresh = freshPlayer();
  const first = labAccessFor(fresh, "rose-ink", { date: DAY });
  assert.equal(first.allowed, true);
  assert.equal(first.reason, "allowance");
  assert.equal(first.used, 0);

  let player = fresh;
  const slugs = Array.from({ length: FREE_LAB_DAILY_ALLOWANCE }, (_, i) => `drill-${i}`);
  for (const slug of slugs) player = recordLabPlay(player, slug, DAY);
  assert.equal(labStateFor(player, DAY).played.length, FREE_LAB_DAILY_ALLOWANCE);

  const thirteenth = labAccessFor(player, "one-too-many", { date: DAY });
  assert.equal(thirteenth.allowed, false, "the 13th distinct drill is over the free allowance");
  assert.equal(thirteenth.reason, "limit");

  const replay = labAccessFor(player, "drill-3", { date: DAY });
  assert.equal(replay.allowed, true, "a drill already finished today always reopens");
  assert.equal(replay.reason, "already-played");

  const premium = labAccessFor(player, "one-too-many", { entitled: true, date: DAY });
  assert.equal(premium.allowed, true, "Premium is unlimited");
  assert.equal(premium.reason, "premium");

  const tomorrow = labAccessFor(player, "one-too-many", { date: NEXT_DAY });
  assert.equal(tomorrow.allowed, true, "the allowance resets on a new day");
  assert.equal(tomorrow.used, 0);
}

{
  // recordLabPlay: dedupes, and a new date starts a fresh list.
  let player = recordLabPlay(freshPlayer(), "echo-path", DAY);
  player = recordLabPlay(player, "echo-path", DAY);
  assert.deepEqual(labStateFor(player, DAY).played, ["echo-path"], "same drill twice counts once");
  player = recordLabPlay(player, "fast-sum", NEXT_DAY);
  assert.deepEqual(labStateFor(player, NEXT_DAY).played, ["fast-sum"], "a new day replaces the list");
  assert.equal(recordLabPlay(player, "", DAY), player, "empty slug is a no-op");
}

// --- Cloud merge keeps lab + premium-flavored settings ----------------------
{
  const a = { ...freshPlayer(), lab: { date: DAY, played: ["a", "b"] }, settings: { comfortMode: false, theme: "aurora", coach: "quiz" } };
  const b = { ...freshPlayer(), lab: { date: DAY, played: ["b", "c"] } };
  const merged = mergePlayerProgress(a, b);
  assert.deepEqual(merged.lab.played.sort(), ["a", "b", "c"], "same-day lab plays union on merge");
  assert.equal(merged.settings.theme, "aurora");
  assert.equal(merged.settings.coach, "quiz");
  const older = { ...freshPlayer(), lab: { date: "2026-12-20", played: ["z"] } };
  assert.deepEqual(mergePlayerProgress(older, a).lab.played.sort(), ["a", "b"], "the later day's lab state wins");
}

// --- Fail-closed billing ------------------------------------------------------
assert.equal(resolveStoreBridge(null), null);
assert.equal(resolveStoreBridge(undefined), null, "no window bridge in this environment -> null");
assert.equal(resolveStoreBridge({ purchase() {} }), null, "a partial bridge is no bridge");
{
  const full = { purchase() {}, restorePurchases() {}, getEntitlement() {} };
  assert.equal(resolveStoreBridge(full), full);
}
{
  // Even with a positive cache on disk, no bridge means NOT entitled.
  const storage = fakeStorage();
  saveCachedEntitlement({ entitled: true }, storage);
  assert.equal(loadCachedEntitlement(storage).entitled, true, "cache round-trips");
  const state = await revalidatePremium({ bridge: null, storage });
  assert.equal(state.entitled, false, "fail-closed: a cached yes is never honored without the store");
  assert.equal(state.storeAvailable, false);
  assert.equal(state.price, PREMIUM_PRICE_FALLBACK);

  const buy = await purchasePremium({ bridge: null, storage });
  assert.equal(buy.status, "unavailable");
  const restore = await restorePremium({ bridge: null, storage });
  assert.equal(restore.status, "unavailable");
}

// --- Entitlement shapes -------------------------------------------------------
assert.equal(entitlementActiveFrom(null), false);
assert.equal(entitlementActiveFrom({ active: true }), true);
assert.equal(entitlementActiveFrom({ active: false }), false);
assert.equal(entitlementActiveFrom({ entitlements: { active: { premium: { productId: PREMIUM_SKU } } } }), true);
assert.equal(entitlementActiveFrom({ entitlements: { active: {} } }), false);
assert.equal(entitlementActiveFrom({ entitlements: { all: { premium: { isActive: true } } } }), true);
assert.equal(entitlementActiveFrom({ entitlements: { all: { premium: { isActive: false } } } }), false);

// --- Purchase + restore through a fake store ----------------------------------
{
  let owned = false;
  const bridge = {
    async getEntitlement() { return owned ? { entitlements: { active: { premium: {} } } } : { entitlements: { active: {} } }; },
    async getProduct() { return { identifier: PREMIUM_SKU, priceString: "$6.99" }; },
    async purchase({ productId }) { assert.equal(productId, PREMIUM_SKU); owned = true; return { productIdentifier: productId }; },
    async restorePurchases() { return this.getEntitlement(); },
  };
  const storage = fakeStorage();

  const before = await revalidatePremium({ bridge, storage });
  assert.equal(before.entitled, false);
  assert.equal(before.storeAvailable, true);
  assert.equal(before.price, "$6.99", "runtime price comes from the store product when live");

  const bought = await purchasePremium({ bridge, storage });
  assert.equal(bought.status, "purchased");
  assert.equal(bought.entitled, true);
  assert.equal(loadCachedEntitlement(storage).entitled, true, "purchase result is cached after store confirmation");

  const restored = await restorePremium({ bridge, storage });
  assert.equal(restored.status, "restored");
  assert.equal(restored.entitled, true);
}
{
  // Restore with nothing to restore.
  const bridge = {
    async getEntitlement() { return { active: false }; },
    async purchase() { throw new Error("unused"); },
    async restorePurchases() { return { active: false }; },
  };
  const restore = await restorePremium({ bridge, storage: fakeStorage() });
  assert.equal(restore.status, "none");
  assert.equal(restore.entitled, false);
}
{
  // A cancelled checkout is reported as cancelled, never as an error or a sale.
  const bridge = {
    async getEntitlement() { return { active: false }; },
    async purchase() { const error = new Error("User cancelled"); error.code = "USER_CANCELLED"; throw error; },
    async restorePurchases() { return { active: false }; },
  };
  const result = await purchasePremium({ bridge, storage: fakeStorage() });
  assert.equal(result.status, "cancelled");
  assert.equal(result.entitled, false);
}

// --- Coaches + themes -----------------------------------------------------------
assert.equal(COACHES.length, 10, "one coach per game mascot");
assert.deepEqual([...PREMIUM_COACH_KINDS].sort(), ["2048", "quiz", "tiles"]);
for (const kind of PREMIUM_COACH_KINDS) assert.equal(isPremiumCoach(kind), true);
assert.equal(isPremiumCoach("focus"), false);
assert.equal(COLOR_THEMES.filter((theme) => theme.premium).length, 3, "exactly three Premium themes");
assert.equal(COLOR_THEMES.filter((theme) => !theme.premium).length, 1, "exactly one free theme");
assert.equal(isPremiumTheme("aurora"), true);
assert.equal(isPremiumTheme("midnight"), false);
{
  const themed = { ...freshPlayer(), settings: { comfortMode: false, theme: "ember", coach: "quiz" } };
  assert.equal(effectiveThemeId(themed, false), "midnight", "a Premium theme falls back without the entitlement");
  assert.equal(effectiveThemeId(themed, true), "ember");
  assert.equal(effectiveCoachKind(themed, false), null, "a Premium coach falls back to the daily coach");
  assert.equal(effectiveCoachKind(themed, true), "quiz");
  const freePicks = { ...freshPlayer(), settings: { comfortMode: false, theme: "midnight", coach: "focus" } };
  assert.equal(effectiveCoachKind(freePicks, false), "focus", "free coaches work for everyone");
}

console.log("premium tests passed");
