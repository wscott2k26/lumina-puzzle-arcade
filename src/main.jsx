import React from "react";
import ReactDOM from "react-dom/client";
import App from "@/App.jsx";
import "@/index.css";
import "@/comfort.css";
import { initializeNativeRuntime, isNativeRuntime } from "@/lib/nativeRuntime";

initializeNativeRuntime().catch(() => {});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

window.__LUMINA_BOOTED = true; // disarms the boot watchdog in index.html

if (!isNativeRuntime() && "serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}
