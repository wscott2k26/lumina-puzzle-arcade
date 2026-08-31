import fs from "node:fs";

const versionName = process.env.LUMINA_VERSION_NAME || process.env.NIX_VERSION_NAME || "3.0.0";
const versionCode = Number.parseInt(process.env.LUMINA_VERSION_CODE || process.env.NIX_VERSION_CODE || "2", 10);

if (!Number.isInteger(versionCode) || versionCode < 1) {
  throw new Error("LUMINA_VERSION_CODE must be a positive integer");
}

const signingValues = {
  ANDROID_KEYSTORE_PATH: process.env.ANDROID_KEYSTORE_PATH,
  ANDROID_KEYSTORE_PASSWORD: process.env.ANDROID_KEYSTORE_PASSWORD,
  ANDROID_KEY_ALIAS: process.env.ANDROID_KEY_ALIAS,
  ANDROID_KEY_PASSWORD: process.env.ANDROID_KEY_PASSWORD,
};
const present = Object.values(signingValues).filter(Boolean).length;
if (present > 0 && present < 4) {
  throw new Error("Android release signing requires all four ANDROID_KEYSTORE_* variables");
}

function patchAndroid() {
  const path = "android/app/build.gradle";
  if (!fs.existsSync(path)) return false;
  let source = fs.readFileSync(path, "utf8");
  source = source
    .replace(/versionCode\s+\d+/, `versionCode ${versionCode}`)
    .replace(/versionName\s+"[^"]+"/, `versionName "${versionName}"`);
  fs.writeFileSync(path, source);
  return true;
}

function patchIos() {
  const path = "ios/App/App.xcodeproj/project.pbxproj";
  if (!fs.existsSync(path)) return false;
  let source = fs.readFileSync(path, "utf8");
  source = source
    .replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${versionCode};`)
    .replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${versionName};`);
  fs.writeFileSync(path, source);
  return true;
}

const android = patchAndroid();
const ios = patchIos();
if (!android && !ios) throw new Error("No generated native project found. Run cap add first.");
console.log(`Configured Lumina native release ${versionName} (build/code ${versionCode})${android ? " Android" : ""}${ios ? " iOS" : ""}`);
