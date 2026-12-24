# Lumina Store Bridge — native billing wiring (Capacitor)

`lumina-store-bridge.js` in this folder installs
`window.LuminaStoreBridge`, the contract `src/lib/premium.js` consumes,
delegating purchases to the RevenueCat Purchases Capacitor plugin. It
lives outside the web bundle on purpose: the bridge is a native-build
artifact, loaded by the Capacitor shells after `cap sync`, never by the
Vercel web build (no web/Stripe sales of the Android premium — Play
policy).

## Status

- Client (`src/lib/premium.js`): **shipped in v3.2.0** — entitlement
  checks, purchase/restore flows, fail-closed behavior, all unit-tested.
- Bridge code: **written** (this folder), mirroring the Aegis Spire
  bridge shapes verified against `@revenuecat/purchases-capacitor`
  v15.4.0 typings.
- Plugin dependency: **NOT installed.** Until the steps below are run in
  the native toolchain, the bridge is absent at runtime and the Premium
  screen honestly reports "Purchases aren't available in this version
  yet." That is the intended state — do not force-install the bridge
  without the sandbox purchase test in the release checklist.

## Arm it (publisher's native toolchain, in order)

1. **Play Console**: create the in-app product
   `lumina_premium_lifetime` — one-time, **$6.99** (the launch candidate;
   must match `PREMIUM_PRICE_FALLBACK` in `src/lib/premium.js`), and
   activate it. (App Store Connect later: same product id as a
   non-consumable for the iOS build.)
2. **RevenueCat dashboard** (free tier is sufficient):
   - Create the Lumina project; add the Google Play app
     (package `com.stormandme.lumina`).
   - Add the product `lumina_premium_lifetime`, attach it to the
     entitlement **`premium`**, and place it in the **current offering**
     as a lifetime package.
   - Copy the **public** SDK key for Android.
3. **Install the plugin** in the repo root:
   `npm install @revenuecat/purchases-capacitor` then `npx cap sync`.
4. **Provide the key + bridge to the native build** (after `cap sync`,
   before assembling): generate a small script in the synced web folder
   with `window.LuminaNativeBilling = { revenueCatApiKeyAndroid: "<public key>" };`,
   copy `lumina-store-bridge.js` beside it, and load both in
   `index.html` **before** the app bundle.
5. **Sandbox-test** with a Play license-tester account: buy, restore on
   a second device/emulator, refund, and confirm the entitlement flips
   each time. Only then ship the armed build.
