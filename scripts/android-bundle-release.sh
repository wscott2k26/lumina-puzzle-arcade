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

cd android
./gradlew :app:bundleRelease --no-daemon
AAB="app/build/outputs/bundle/release/app-release.aab"
if [[ ! -f "$AAB" ]]; then
  echo "FAIL: bundle missing"
  exit 1
fi
echo "UNSIGNED_AAB $ROOT/android/$AAB"
echo "Do not upload until package is proven com.stormandme.lumina and payload is Lumina."
