# Nix

A moth-imp who eats forgotten free trials before they charge you.

Pay once. Offline. No bank login. Original character — not a bean, not a tarsier, not Duo.

## Run

```bash
npm install
npm test
npm run dev
```

Open `http://localhost:5174`.

Public preview: https://nix-eats-trials.vercel.app (also https://tmp-path-probe.vercel.app). Repo: https://github.com/wscott2k26/nix

Catch a trial by pasting email text or dropping a screenshot. OCR runs in the browser (Tesseract) and never leaves the device. Add to Home Screen from the nest banner.

## Native (Capacitor)

Store identity (Nix): Android `com.stormandme.nix` · iOS `com.stormandme.nix` · version `1.0.0` (versionCode / CFBundleVersion 1). Nix is not Lumina.

```bash
npm run cap:sync
```

Open `android/` in Android Studio or `ios/App/App.xcodeproj` in Xcode. Pay-once product: `nix_nest_forever`. Signing, Play upload, and TestFlight are **not** done from this machine.
