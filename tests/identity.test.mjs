import assert from "node:assert/strict";
import fs from "node:fs";
import { spawnSync } from "node:child_process";

const cap = JSON.parse(fs.readFileSync("capacitor.config.json", "utf8"));
assert.equal(cap.appId, "com.stormandme.lumina");
assert.equal(cap.appName, "Lumina");
const strings = fs.readFileSync("android/app/src/main/res/values/strings.xml", "utf8");
assert.match(strings, /<string name="app_name">Lumina<\/string>/);
const info = fs.readFileSync("ios/App/App/Info.plist", "utf8");
assert.match(info, /<string>Lumina<\/string>/);

const gradle = fs.readFileSync("android/app/build.gradle", "utf8");
assert.match(gradle, /applicationId "com\.stormandme\.lumina"/);
assert.match(gradle, /namespace = "com\.stormandme\.lumina"/);
assert.match(gradle, /versionCode 2/);
assert.match(gradle, /versionName "3\.0\.0"/);

const pbx = fs.readFileSync("ios/App/App.xcodeproj/project.pbxproj", "utf8");
assert.equal((pbx.match(/PRODUCT_BUNDLE_IDENTIFIER = com\.stormandme\.lumina;/g) || []).length, 2);
assert.match(pbx, /MARKETING_VERSION = 3\.0\.0;/);
assert.match(pbx, /CURRENT_PROJECT_VERSION = 2;/);
assert.equal(pbx.includes("com.stormandme.nix"), false);

const plugin = fs.readFileSync(
  "plugins/nix-iap/android/src/main/java/com/stormandme/lumina/iap/NixIapPlugin.java",
  "utf8",
);
assert.match(plugin, /package com\.stormandme\.lumina\.iap;/);

const result = spawnSync(process.execPath, ["scripts/assert-store-identity.mjs"], { encoding: "utf8" });
assert.equal(result.status, 0, result.stderr || result.stdout);

console.log("identity tests passed");
