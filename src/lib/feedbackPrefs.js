import { storageGet } from "./storage.js";

// Sound/haptic preference readers, kept in their own storage-only
// module so the celebration engine can check the sound preference
// without importing the native-runtime chain (which the Node test
// suite cannot load). gameFeedback re-exports these as its public
// API; the keys and legacy fallbacks are unchanged.

function readPreference(key, legacyKey) {
  const current = storageGet(key);
  if (current !== null) return current !== "off";
  const legacy = storageGet(legacyKey);
  return legacy !== "off";
}

export const soundOn = () => readPreference("lumina-sound", "prism-sound");
export const hapticOn = () => readPreference("lumina-haptic", "prism-haptic");
