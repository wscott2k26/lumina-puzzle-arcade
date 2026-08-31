import assert from "node:assert/strict";
import { isStandalone, isIos, wasDismissed, installMode } from "../src/install.js";

globalThis.window = {
  matchMedia: () => ({ matches: false }),
  navigator: { standalone: false },
};
globalThis.localStorage = {
  getItem: () => null,
  setItem() {},
};

assert.equal(isStandalone(), false);
assert.equal(typeof isIos(), "boolean");
assert.equal(wasDismissed(), false);
assert.equal(["hidden", "prompt", "ios", "manual"].includes(installMode()), true);

console.log("install tests passed");
