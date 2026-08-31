let workerPromise = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing && window.Tesseract) {
      resolve();
      return;
    }
    const el = document.createElement("script");
    el.src = src;
    el.async = true;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error("ocr-script"));
    document.head.appendChild(el);
  });
}

async function getWorker() {
  if (!workerPromise) {
    workerPromise = (async () => {
      await loadScript("https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js");
      if (!window.Tesseract) throw new Error("ocr-missing");
      return window.Tesseract.createWorker("eng", 1, { logger: () => {} });
    })();
  }
  try {
    return await workerPromise;
  } catch (err) {
    workerPromise = null;
    throw err;
  }
}

export function tidyOcr(text) {
  return String(text || "")
    .replace(/[—–−]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/ /g, " ")
    .replace(/[|]/g, "I")
    .replace(/\s+/g, " ")
    .trim();
}

export async function readImageText(blob) {
  if (!blob) return "";
  const worker = await getWorker();
  const { data } = await worker.recognize(blob);
  return tidyOcr(data?.text || "");
}
