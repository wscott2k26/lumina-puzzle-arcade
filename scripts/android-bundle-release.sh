#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

node scripts/assert-store-identity.mjs

if [[ -z "${JAVA_HOME:-}" || ! -x "${JAVA_HOME:-}/bin/java" ]]; then
  if [[ -x /tmp/nix-toolchain/jdk-21.0.11+10/bin/java ]]; then
    export JAVA_HOME=/tmp/nix-toolchain/jdk-21.0.11+10
  fi
fi
if ! command -v java >/dev/null 2>&1 && [[ -n "${JAVA_HOME:-}" ]]; then
  export PATH="$JAVA_HOME/bin:$PATH"
fi
if ! command -v java >/dev/null 2>&1; then
  echo "BLOCKED: no JDK. Need JAVA_HOME with JDK 21."
  exit 2
fi

if [[ -z "${ANDROID_HOME:-}" && -d /tmp/nix-toolchain/android-sdk ]]; then
  export ANDROID_HOME=/tmp/nix-toolchain/android-sdk
  export ANDROID_SDK_ROOT="$ANDROID_HOME"
fi
if [[ -z "${ANDROID_HOME:-}" ]]; then
  echo "BLOCKED: ANDROID_HOME unset."
  exit 2
fi
printf 'sdk.dir=%s\n' "$ANDROID_HOME" > android/local.properties

if [[ -n "${ANDROID_KEYSTORE_PATH:-}" || -n "${ANDROID_KEYSTORE_PASSWORD:-}" || -n "${ANDROID_KEY_ALIAS:-}" || -n "${ANDROID_KEY_PASSWORD:-}" ]]; then
  if [[ -z "${ANDROID_KEYSTORE_PATH:-}" || -z "${ANDROID_KEYSTORE_PASSWORD:-}" || -z "${ANDROID_KEY_ALIAS:-}" || -z "${ANDROID_KEY_PASSWORD:-}" ]]; then
    echo "BLOCKED: Android signing requires all four ANDROID_KEYSTORE_* variables. Will not invent a keystore."
    exit 2
  fi
fi

cd android
./gradlew :app:bundleRelease --no-daemon
AAB="app/build/outputs/bundle/release/app-release.aab"
if [[ ! -f "$AAB" ]]; then
  echo "FAIL: bundle missing"
  exit 1
fi
if grep -a -q 'com.stormandme.nix' "$AAB"; then
  echo "FAIL: AAB still contains com.stormandme.nix"
  exit 1
fi
if ! grep -a -q 'com.stormandme.lumina' "$AAB"; then
  echo "FAIL: AAB missing com.stormandme.lumina"
  exit 1
fi
echo "UNSIGNED_AAB $ROOT/android/$AAB"
echo "Do not upload. Signing requires the existing Lumina upload keystore."
