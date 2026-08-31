import assert from "node:assert/strict";
import fs from "node:fs";
import { spawnSync } from "node:child_process";

const cap = JSON.parse(fs.readFileSync("capacitor.config.json", "utf8"));
assert.equal(cap.appId, "com.stormandme.nix");
assert.equal(cap.appName, "Nix");
const strings = fs.readFileSync("android/app/src/main/res/values/strings.xml", "utf8");
assert.match(strings, /<string name="app_name">Nix<\/string>/);
const info = fs.readFileSync("ios/App/App/Info.plist", "utf8");
assert.match(info, /<key>CFBundleDisplayName<\/key>\s*<string>Nix<\/string>/);

const gradle = fs.readFileSync("android/app/build.gradle", "utf8");
assert.match(gradle, /applicationId "com\.stormandme\.nix"/);
assert.match(gradle, /namespace = "com\.stormandme\.nix"/);
assert.match(gradle, /versionCode 1/);
assert.match(gradle, /versionName "1\.0\.0"/);

const pbx = fs.readFileSync("ios/App/App.xcodeproj/project.pbxproj", "utf8");
assert.equal((pbx.match(/PRODUCT_BUNDLE_IDENTIFIER = com\.stormandme\.nix;/g) || []).length, 2);
assert.match(pbx, /MARKETING_VERSION = 1\.0\.0;/);
assert.match(pbx, /CURRENT_PROJECT_VERSION = 1;/);
assert.equal(pbx.includes("com.stormandme.lumina"), false);

const plugin = fs.readFileSync(
  "plugins/nix-iap/android/src/main/java/com/stormandme/nix/iap/NixIapPlugin.java",
  "utf8",
);
assert.match(plugin, /package com\.stormandme\.nix\.iap;/);
assert.match(plugin, /nix_nest_forever/);

const result = spawnSync(process.execPath, ["scripts/assert-store-identity.mjs"], { encoding: "utf8" });
assert.equal(result.status, 0, result.stderr || result.stdout);

console.log("identity tests passed");
