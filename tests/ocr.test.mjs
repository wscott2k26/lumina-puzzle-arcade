import assert from "node:assert/strict";
import { tidyOcr } from "../src/ocr.js";

assert.equal(
  tidyOcr("  Netflix  $15.99\ntrial ends  September 4, 2026  "),
  "Netflix $15.99 trial ends September 4, 2026"
);
assert.equal(tidyOcr("CloudSoda — $12.99"), "CloudSoda - $12.99");
assert.equal(tidyOcr(""), "");

console.log("ocr tests passed");
