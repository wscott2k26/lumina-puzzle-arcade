# Nix Native Release Recovery

This branch preserves the Gamut /workspace/nix native source as the Nix product.

PRODUCT TRUTH
- App name: Nix
- Android package/applicationId/namespace: com.stormandme.nix
- iOS bundle identifier: com.stormandme.nix
- Current pay-once IAP product in source: nix_nest_forever
- Nix is NOT Lumina.

The current imported native tree was temporarily rewritten to com.stormandme.lumina during a mistaken Lumina handoff. Correct that regression on THIS branch only.

Required:
1. Change Android applicationId/namespace/package paths from com.stormandme.lumina to com.stormandme.nix.
2. Change iOS PRODUCT_BUNDLE_IDENTIFIER to com.stormandme.nix.
3. Keep Nix app/web content, privacy/support URLs, and nix_nest_forever IAP product.
4. Update native identity tests to require com.stormandme.nix.
5. Build a fresh unsigned Android AAB and prove the compiled manifest package is com.stormandme.nix.
6. Verify iOS project resolves to com.stormandme.nix.
7. Do not use the Lumina upload keystore for Nix.
8. Do not modify the real Lumina release branch.
9. Push the corrected Nix native source back to release/nix-native-2026-08-31.

Do not upload any AAB whose package is com.stormandme.lumina but whose embedded web app identifies itself as Nix.
