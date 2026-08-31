import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const STORE_ID = "com.stormandme.lumina";
const FORBIDDEN = "com.stormandme.nix";

const targets = [
  "capacitor.config.json",
  "android/app/build.gradle",
  "android/app/src/main/res/values/strings.xml",
  "android/app/src/main/java/com/stormandme/lumina/MainActivity.java",
  "ios/App/App.xcodeproj/project.pbxproj",
  "plugins/nix-iap/android/build.gradle",
  "plugins/nix-iap/android/src/main/java/com/stormandme/lumina/iap/NixIapPlugin.java",
];

const missing = [];
const leaked = [];
const ok = [];

for (const rel of targets) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    missing.push(rel);
    continue;
  }
  const text = fs.readFileSync(full, "utf8");
  if (text.includes(FORBIDDEN)) leaked.push(rel);
  else ok.push(rel);
}

const gradle = fs.existsSync("android/app/build.gradle")
  ? fs.readFileSync("android/app/build.gradle", "utf8")
  : "";
const pbx = fs.existsSync("ios/App/App.xcodeproj/project.pbxproj")
  ? fs.readFileSync("ios/App/App.xcodeproj/project.pbxproj", "utf8")
  : "";
const cap = fs.existsSync("capacitor.config.json")
  ? JSON.parse(fs.readFileSync("capacitor.config.json", "utf8"))
  : {};

const checks = [];
checks.push(["capacitor appId", cap.appId === STORE_ID, cap.appId]);
checks.push(["capacitor appName", cap.appName === "Lumina", cap.appName]);
checks.push(["android applicationId", /applicationId\s+"com\.stormandme\.lumina"/.test(gradle), null]);
checks.push(["android namespace", /namespace\s*=\s*"com\.stormandme\.lumina"/.test(gradle), null]);
checks.push(["ios bundle Debug+Release", (pbx.match(/PRODUCT_BUNDLE_IDENTIFIER = com\.stormandme\.lumina;/g) || []).length >= 2, null]);

const failed = checks.filter((c) => !c[1]);
if (missing.length || leaked.length || failed.length) {
  console.error("STORE IDENTITY FAIL");
  if (missing.length) console.error("missing", missing);
  if (leaked.length) console.error("forbidden id in", leaked);
  for (const [name, pass, extra] of failed) console.error("check", name, extra || "");
  process.exit(1);
}

console.log(`STORE IDENTITY PASS ${STORE_ID} (${ok.length} files)`);
