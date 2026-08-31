# iOS release archive / IPA

Bundle ID: `com.stormandme.lumina`
Version: 3.0.0 (CURRENT_PROJECT_VERSION 2)
CODE_SIGN_STYLE: Automatic
IAP: non-consumable `nix_nest_forever`
Privacy: https://nix-eats-trials.vercel.app/privacy.html
Support: https://nix-eats-trials.vercel.app/support.html

## What this repo already has

- Xcode project at `ios/App/App.xcodeproj`
- Camera / photo usage strings and ITSAppUsesNonExemptEncryption = false
- `ios/ExportOptions.plist` (method app-store-connect, signingStyle automatic)
- `scripts/ios-archive.sh` — archives then exports an IPA when run on a Mac

## Exact blockers on this host (2026-08-31)

1. `xcodebuild` is not installed. Kernel is Linux aarch64, not macOS.
2. `APPLE_TEAM_ID` is unset. ExportOptions still has `REPLACE_TEAM_ID`.
3. No Apple distribution certificate, provisioning profile, or `.p12` in this environment.
4. App Store Connect API from prior Storm And Me work returned JWT 401; the stored Key ID is not a 10-character ASC `kid`. Do not treat that as a working upload path.
5. No App Store Connect app record / IAP product confirmation from this host.

## Mac command (when team ID exists)

```bash
export APPLE_TEAM_ID=XXXXXXXXXX
npm run native:release-config
npm run cap:sync
bash scripts/ios-archive.sh
```

This file is not a successful archive, TestFlight upload, or App Store submit.
