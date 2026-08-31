# Lumina 3.0.0 Play release artifact

The signed Google Play AAB is preserved as 20 base64 chunks under `release/chunks/`.

Run `RECOVER-LUMINA-3.0.0-AAB.ps1` on Windows PowerShell to reconstruct the exact signed AAB. The script refuses the result unless SHA-256 equals:

`7cb24d9ef92d229f5ac3b7cebdc489ca83e339838974e4f940736d085f114909`

The private upload keystore is **not** stored in this repository.
