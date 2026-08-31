import { Capacitor } from "@capacitor/core";
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";

function isNative() {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function cameraAvailable() {
  return isNative();
}

function dataUrlToFile(dataUrl, name = "shot.jpg") {
  const [head, body] = String(dataUrl).split(",");
  const mime = (head.match(/data:([^;]+)/) || [])[1] || "image/jpeg";
  const bin = atob(body || "");
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new File([bytes], name, { type: mime });
}

export async function pickShot() {
  if (!isNative()) return null;
  const photo = await Camera.getPhoto({
    quality: 90,
    resultType: CameraResultType.DataUrl,
    source: CameraSource.Prompt,
    promptLabelHeader: "Drop a screenshot",
    promptLabelPhoto: "Photo library",
    promptLabelPicture: "Camera",
    promptLabelCancel: "Cancel",
  });
  if (!photo?.dataUrl) return null;
  return dataUrlToFile(photo.dataUrl, "nix-shot.jpg");
}
