#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/ios/App"

if ! command -v xcodebuild >/dev/null 2>&1; then
  echo "BLOCKED: xcodebuild not on this host. Need a Mac with Xcode, Apple team, and a 10-char ASC Key ID."
  exit 2
fi

if ! grep -q 'PRODUCT_BUNDLE_IDENTIFIER = com.stormandme.lumina;' "$ROOT/ios/App/App.xcodeproj/project.pbxproj"; then
  echo "FAIL: iOS bundle is not com.stormandme.lumina"
  exit 1
fi
if grep -q 'com.stormandme.nix' "$ROOT/ios/App/App.xcodeproj/project.pbxproj"; then
  echo "FAIL: iOS project contains com.stormandme.nix"
  exit 1
fi

TEAM="${APPLE_TEAM_ID:-}"
if [[ -z "$TEAM" ]]; then
  echo "BLOCKED: set APPLE_TEAM_ID (10-char Apple Developer Team ID)."
  exit 2
fi

xcodebuild -project App.xcodeproj -scheme App -configuration Release \
  -destination 'generic/platform=iOS' \
  -archivePath "$ROOT/ios/build/Lumina.xcarchive" \
  DEVELOPMENT_TEAM="$TEAM" \
  CODE_SIGN_STYLE=Automatic \
  archive

echo "Archived $ROOT/ios/build/Lumina.xcarchive"
