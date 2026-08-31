import assert from "node:assert/strict";
import { parseTrial } from "../src/parse.js";
import { tidyOcr } from "../src/ocr.js";
import { installMode, isStandalone } from "../src/install.js";
import { PRICE_LABEL, PRODUCT_ID, PRIVACY_URL, SUPPORT_URL, iapAvailable, purchaseNest, restoreNest } from "../src/iap.js";
import { cameraAvailable } from "../src/shot.js";
import { isNative, isOnline, nativePlatform } from "../src/native.js";

globalThis.window = {
  matchMedia: () => ({ matches: false }),
  navigator: { standalone: false },
  addEventListener() {},
};
globalThis.localStorage = { getItem: () => null, setItem() {} };

assert.equal(isNative(), false);
assert.equal(nativePlatform(), "web");
assert.equal(isOnline(), true);
assert.equal(cameraAvailable(), false);
assert.equal(iapAvailable(), false);
assert.equal(PRODUCT_ID, "nix_nest_forever");
assert.equal(PRICE_LABEL, "$6.99");
assert.match(PRIVACY_URL, /privacy\.html$/);
assert.match(SUPPORT_URL, /support\.html$/);

const buy = await purchaseNest();
assert.equal(buy.ok, false);
assert.equal(buy.reason, "web-preview");
const rest = await restoreNest();
assert.equal(rest.owned, false);

const parsed = parseTrial("Netflix $15.99 trial ends September 4, 2026", new Date("2026-08-31T12:00:00Z"));
assert.equal(parsed.merchant, "Netflix");
assert.equal(tidyOcr("  Nix  "), "Nix");
assert.equal(typeof installMode(), "string");
assert.equal(isStandalone(), false);

console.log("native tests passed");
