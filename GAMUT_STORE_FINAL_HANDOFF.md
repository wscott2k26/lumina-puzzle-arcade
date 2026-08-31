# Lumina Store Final Handoff

Authoritative app identity:
- Android applicationId/package: com.stormandme.lumina
- iOS bundle identifier: com.stormandme.lumina
- App name: Lumina

Release rule:
- /workspace/nix may remain an internal workspace/folder name.
- com.stormandme.nix must NOT be used as the Android package, iOS bundle ID, deep-link identity, auth package identity, or store identity.
- Do NOT generate a new Android upload key. Use the existing Lumina upload key only.
- Do NOT upload any artifact until the current source has been rebuilt with com.stormandme.lumina.

Required final work from the current Gamut /workspace/nix source:
1. Correct native identity everywhere it represents the app.
2. Preserve nix-iap as an internal plugin name only if needed.
3. Verify Android and iOS IAP source still compiles after identity correction.
4. Build the Android release AAB from the corrected CURRENT source.
5. Prove the AAB package is com.stormandme.lumina.
6. Verify the iOS project resolves to com.stormandme.lumina.
7. Determine versionCode / CFBundleVersion from actual store history; do not reuse a consumed build number.
8. Commit and push ALL current Gamut native work, including plugins/nix-iap, to branch gamut/lumina-store-final.
9. Do not regress the working web production build.
10. Report PASS/BLOCKED/FAIL with exact evidence for Android source, AAB, signing, runtime, Play readiness, iOS source, archive, runtime, App Store readiness, Android IAP, and iOS IAP.

External blockers must be limited to credentials/signing/device/store-account access that genuinely cannot be completed inside the agent environment.
