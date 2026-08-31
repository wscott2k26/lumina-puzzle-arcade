#!/usr/bin/env bash
set -euo pipefail

ROOT="$PWD"
WORK="$ROOT/.srg-release/work"
OUT="$ROOT/.srg-release/out"
SDK="$ROOT/.srg-release/android-sdk"
JDK="$ROOT/.srg-release/jdk"

rm -rf "$WORK" "$OUT"
mkdir -p "$WORK/source" "$OUT" "$SDK" "$JDK"

echo "== Restore sealed SRG source =="
base64 -d "$ROOT/.srg-release/source.zip.b64" > "$WORK/SRG-source.zip"
echo "cfd60678f5d00b5d5c9ae0c0ddc66416b5129fb1130f9084ce205a74d1c3fdf5  $WORK/SRG-source.zip" | sha256sum -c -
unzip -q "$WORK/SRG-source.zip" -d "$WORK/source"

echo "== Java =="
if ! command -v java >/dev/null 2>&1; then
  curl -fsSL "https://api.adoptium.net/v3/binary/latest/21/ga/linux/x64/jdk/hotspot/normal/eclipse" -o "$WORK/jdk.tar.gz"
  tar -xzf "$WORK/jdk.tar.gz" -C "$JDK" --strip-components=1
  export JAVA_HOME="$JDK"
  export PATH="$JAVA_HOME/bin:$PATH"
fi
java -version

echo "== Android command-line tools =="
curl -fsSL "https://dl.google.com/android/repository/commandlinetools-linux-15859902_latest.zip" -o "$WORK/android-cli.zip"
echo "4e4c464f145a7512b57d088ac6c278c03c9eea610886b35a5e0804e74eedf583  $WORK/android-cli.zip" | sha256sum -c -
mkdir -p "$SDK/cmdline-tools"
unzip -q "$WORK/android-cli.zip" -d "$SDK/cmdline-tools"
mv "$SDK/cmdline-tools/cmdline-tools" "$SDK/cmdline-tools/latest"
export ANDROID_HOME="$SDK"
export ANDROID_SDK_ROOT="$SDK"
export PATH="$SDK/cmdline-tools/latest/bin:$SDK/platform-tools:$PATH"

yes | sdkmanager --licenses >/dev/null 2>&1 || true
sdkmanager "platform-tools" "platforms;android-36" "build-tools;36.0.0"

echo "== App dependencies + triple QA =="
cd "$WORK/source"
npm install --no-audit --no-fund
npm run test:triple

echo "== Native Android wrapper =="
npm run build:web
npx cap add android
node scripts/prepare-android.mjs

grep -q 'applicationId "com.base6a064c6681c3f6996519ab50.app"' android/app/build.gradle
grep -q 'versionCode 200' android/app/build.gradle
grep -q 'versionName "2.0.0"' android/app/build.gradle
grep -q 'compileSdkVersion = 36' android/variables.gradle
grep -q 'targetSdkVersion = 36' android/variables.gradle

echo "== Gradle release build =="
cd android
chmod +x gradlew
./gradlew --no-daemon clean lintRelease bundleRelease

AAB="$WORK/source/android/app/build/outputs/bundle/release/app-release.aab"
test -s "$AAB"
cp "$AAB" "$OUT/SRG-2.0.0-vc200-UNSIGNED.aab"
sha256sum "$OUT/SRG-2.0.0-vc200-UNSIGNED.aab" > "$OUT/SRG-2.0.0-vc200-UNSIGNED.sha256"

cat > "$OUT/BUILD-PROVENANCE.txt" <<'EOF'
App: Survive Recover Grow
Package: com.base6a064c6681c3f6996519ab50.app
Version: 2.0.0
VersionCode: 200
Target SDK: 36
Source SHA256: cfd60678f5d00b5d5c9ae0c0ddc66416b5129fb1130f9084ce205a74d1c3fdf5
Signing: UNSIGNED - private upload key never left local recovery storage
EOF

cat > "$OUT/index.html" <<'EOF'
<!doctype html><meta charset="utf-8"><title>SRG Build</title>
<h1>SRG 2.0 Android build complete</h1>
<p><a href="./SRG-2.0.0-vc200-UNSIGNED.aab">Unsigned AAB</a></p>
<p><a href="./SRG-2.0.0-vc200-UNSIGNED.sha256">SHA-256</a></p>
<p><a href="./BUILD-PROVENANCE.txt">Build provenance</a></p>
EOF

echo "== COMPLETE =="
cat "$OUT/SRG-2.0.0-vc200-UNSIGNED.sha256"
