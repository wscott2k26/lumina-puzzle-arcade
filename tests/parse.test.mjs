import assert from "node:assert/strict";
import { parseTrial, formatCountdown, urgency } from "../src/parse.js";

const now = new Date("2026-08-31T12:00:00Z");

const a = parseTrial("Your 7-day free trial of CloudSoda ends on 2026-09-01. Then $12.99 / month.", now);
assert.equal(a.merchant, "CloudSoda");
assert.equal(a.amountLabel, "$12.99");
assert.equal(a.cents, 1299);

const b = parseTrial("Netflix $15.99 trial ends September 4, 2026", now);
assert.equal(b.merchant, "Netflix");
assert.equal(b.cents, 1599);

const c = parseTrial("spotify 30-day trial $9.99", now);
assert.equal(c.merchant, "Spotify");
assert.ok(new Date(c.dueISO) > now);

assert.equal(urgency("2026-08-31T18:00:00Z", now), "soon");
assert.equal(formatCountdown("2026-09-02T12:00:00Z", now), "2 days left");

console.log("parse tests passed");
