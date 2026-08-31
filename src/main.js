import "./styles.css";
import { Share } from "@capacitor/share";
import { parseTrial, urgency, formatCountdown, hoursUntil } from "./parse.js";
import { load, save, uid, demoMeal } from "./store.js";
import { unlockAudio, playTap, playCrunch, playChime, playWarn, setMuted } from "./audio.js";
import { hapTap, hapCrunch, hapWarn, hapWin } from "./haptics.js";
import { readImageText } from "./ocr.js";
import { bindInstallListeners, dismissInstall, installMode, promptInstall } from "./install.js";
import { bootNative, isNative, isOnline, onNetwork } from "./native.js";
import { cameraAvailable, pickShot } from "./shot.js";
import { PRICE_LABEL, PRIVACY_URL, SUPPORT_URL, getProduct, iapAvailable, purchaseNest, restoreNest } from "./iap.js";

const root = document.getElementById("app");
let state = load();
let screen = state.onboarded ? "nest" : "onboard";
let step = 0;
let draft = "";
let watching = null;
let tick = Date.now();
let toastMsg = "";
let sniffing = false;
let sniffHint = "";

setMuted(state.muted);
applyPrefs();

if ("serviceWorker" in navigator && !isNative()) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}

bindInstallListeners(() => {
  if (screen === "nest" || screen === "settings") render();
});

onNetwork(() => {
  if (screen === "nest" || screen === "catch" || screen === "settings") render();
});

window.addEventListener("error", () => {
  if (isNative()) toast("Something slipped. The nest is still here.");
});
window.addEventListener("unhandledrejection", () => {
  if (isNative()) toast("Something slipped. The nest is still here.");
});

setInterval(() => {
  tick = Date.now();
  if (screen === "nest" || screen === "watch") render();
}, 30000);

function applyPrefs() {
  document.body.classList.toggle("dyslexia", state.dyslexia);
  document.body.classList.toggle("reduce", state.reducedMotion);
}

function persist() {
  save(state);
  applyPrefs();
}

function go(name, extra = {}) {
  screen = name;
  if (extra.watching) watching = extra.watching;
  render();
}

function toast(msg) {
  toastMsg = msg;
  render();
  setTimeout(() => { toastMsg = ""; render(); }, 1800);
}

function money(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

function burst() {
  if (state.reducedMotion || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.createElement("div");
  layer.className = "confetti";
  const colors = ["#f0a36b", "#6ec8c0", "#c4b5fd", "#7dcea0", "#f4efe6"];
  for (let i = 0; i < 28; i++) {
    const el = document.createElement("i");
    el.style.left = `${Math.random() * 100}%`;
    el.style.background = colors[i % colors.length];
    el.style.animationDelay = `${Math.random() * 0.2}s`;
    layer.appendChild(el);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1400);
}

function activeMeals() {
  return state.meals.filter((m) => m.status === "watching").sort((a, b) => new Date(a.dueISO) - new Date(b.dueISO));
}

function eatenMeals() {
  return state.meals.filter((m) => m.status === "eaten");
}

function addMealFromText(text) {
  const parsed = parseTrial(text);
  if (!parsed) return null;
  const meal = {
    id: uid(),
    ...parsed,
    status: "watching",
    createdISO: new Date().toISOString(),
  };
  state.meals.unshift(meal);
  persist();
  return meal;
}

function eatMeal(id) {
  const meal = state.meals.find((m) => m.id === id);
  if (!meal || meal.status === "eaten") return;
  meal.status = "eaten";
  meal.eatenISO = new Date().toISOString();
  state.savedCents += meal.cents;
  persist();
  playCrunch();
  hapCrunch();
  burst();
  go("share", { watching: meal.id });
}

function skipMeal(id) {
  const meal = state.meals.find((m) => m.id === id);
  if (!meal) return;
  meal.status = "skipped";
  persist();
  go("nest");
}

function shareCard(meal) {
  const text = `Nix ate a ${meal.merchant} trial and saved ${meal.amountLabel}. Pay once. No bank login.`;
  if (isNative()) {
    Share.share({ title: "Nix", text }).catch(() => copy(text));
    return;
  }
  if (navigator.share) {
    navigator.share({ title: "Nix", text }).catch(() => copy(text));
  } else copy(text);
}

function copy(text) {
  navigator.clipboard?.writeText(text).then(() => toast("Copied share line")).catch(() => toast(text));
}

function ringProgress(dueISO) {
  const h = hoursUntil(dueISO, new Date(tick));
  const total = 7 * 24;
  const left = Math.max(0, Math.min(total, h));
  return left / total;
}

const ONBOARD = [
  {
    title: "This is Nix.",
    body: "A moth-imp who lives in a dusk nest and eats forgotten free trials before they charge you.",
    cta: "Say hi",
  },
  {
    title: "No bank login.",
    body: "Paste a trial email, snap a screenshot, or type it in two taps. Nix reads it on this device. Nothing leaves the nest.",
    cta: "Keep going",
  },
  {
    title: "Pay once. Own it.",
    body: "The full nest is yours forever. No bait-and-switch. Optional extras later only if they cost us money to run.",
    cta: "Feed Nix a first meal",
  },
];

function topbar(extra = "") {
  return `
    <div class="topbar">
      <div class="brand"><img src="/icon-192.png" alt="" />Nix</div>
      <div class="row" style="flex:0; gap:8px">
        ${extra}
        <button class="icon-btn" data-go="settings" aria-label="Settings">···</button>
      </div>
    </div>`;
}

function renderOnboard() {
  const s = ONBOARD[step];
  return `
    <div class="shell">
      <div class="dots">${ONBOARD.map((_, i) => `<span class="dot ${i === step ? "on" : ""}"></span>`).join("")}</div>
      <div class="hero-stage">
        <p class="speech">${s.title}</p>
        <img class="nix" src="/mascots/hero.webp" alt="Nix the moth-imp" />
      </div>
      <div class="card">
        <p class="muted">${s.body}</p>
      </div>
      <button class="primary" data-next>${s.cta}</button>
    </div>`;
}

function pixelGrid() {
  const eaten = eatenMeals();
  const cells = Array.from({ length: 70 }, (_, i) => {
    const m = eaten[eaten.length - 1 - i];
    if (!m) return `<span class="cell"></span>`;
    const u = urgency(m.dueISO, new Date(m.eatenISO || m.dueISO));
    return `<span class="cell on ${u === "soon" || u === "due" ? "soon" : ""}" title="${m.merchant}"></span>`;
  });
  return `<div class="grid">${cells.join("")}</div>`;
}

function renderNest() {
  const meals = activeMeals();
  const mood = meals.some((m) => urgency(m.dueISO) === "due")
    ? "Hungry. Something is due."
    : meals.some((m) => urgency(m.dueISO) === "soon")
      ? "I can smell a charge coming."
      : meals.length
        ? "Watching the nest. You're safe."
        : "Empty tummy. Feed me a trial.";
  const pose = meals.length ? "/mascots/hero.webp" : "/mascots/wait.webp";
  return `
    <div class="shell">
      ${topbar(`<button class="icon-btn" data-go="catch" aria-label="Catch a trial">+</button>`)}
      <div class="hero-stage">
        <p class="speech">${mood}</p>
        <img class="nix" src="${pose}" alt="Nix" />
      </div>
      <div class="card">
        <h2>Saved ${money(state.savedCents)}</h2>
        <p class="muted">Meals Nix already ate. One tile per trial.</p>
        ${pixelGrid()}
      </div>
      <div class="card">
        <h2>${meals.length ? "Watching" : "Nothing on the plate"}</h2>
        ${meals.length ? meals.map(mealRow).join("") : `<p class="muted">Paste a trial email or drop a screenshot. Nix will start a countdown.</p>`}
      </div>
      ${installBanner()}
      <button class="primary" data-go="catch">${meals.length ? "Catch another" : "Catch a trial"}</button>
    </div>`;
}

function installBanner() {
  const mode = installMode();
  if (mode === "hidden") return "";
  if (mode === "prompt") {
    return `
      <div class="card install">
        <h2>Keep Nix on the home screen</h2>
        <p class="muted">Install the nest so countdowns live next to your other apps. Offline. No store wait.</p>
        <div class="row">
          <button class="primary" data-install>Add Nix</button>
          <button class="ghost" data-dismiss-install>Not now</button>
        </div>
      </div>`;
  }
  if (mode === "ios") {
    return `
      <div class="card install">
        <h2>Add to Home Screen</h2>
        <p class="muted">In Safari tap Share, then <strong>Add to Home Screen</strong>. Nix keeps the nest offline on this phone.</p>
        <button class="ghost" data-dismiss-install>Got it</button>
      </div>`;
  }
  return `
    <div class="card install">
      <h2>Install Nix</h2>
      <p class="muted">Open the browser menu and choose <strong>Install app</strong> or <strong>Add to Home Screen</strong>. Then Nix lives on your dock.</p>
      <button class="ghost" data-dismiss-install>Got it</button>
    </div>`;
}

function mealRow(m) {
  const u = urgency(m.dueISO);
  return `
    <button class="meal" data-watch="${m.id}" style="width:100%; background:none; border:0; text-align:left; padding:12px 0">
      <div>
        <div class="name">${m.merchant}</div>
        <div class="muted">${m.amountLabel}</div>
      </div>
      <span class="pill ${u}">${u === "due" ? "due now" : formatCountdown(m.dueISO)}</span>
    </button>`;
}

function renderCatch() {
  return `
    <div class="shell">
      ${topbar()}
      <div class="hero-stage" style="min-height:180px">
        <p class="speech">${sniffing ? "Sniffing the screenshot…" : "Drop it in the nest."}</p>
        <img class="nix" src="/mascots/hero.webp" alt="Nix" style="width:160px" />
      </div>
      <div class="card">
        <h2>Catch a trial</h2>
        <p class="muted">Paste the email, snap a screenshot, or type “Netflix $15.99 ends March 4”. Reading stays on this device.</p>
        <div class="catch-actions">
          ${cameraAvailable()
            ? `<button class="file-btn" type="button" data-shot-native ${sniffing ? "disabled" : ""}>${sniffing ? "Reading…" : "Camera or photos"}</button>`
            : `<label class="file-btn">
            <input id="shot" type="file" accept="image/*" capture="environment" ${sniffing ? "disabled" : ""} />
            ${sniffing ? "Reading…" : "Drop a screenshot"}
          </label>`}
          <button class="ghost" type="button" data-paste ${sniffing ? "disabled" : ""}>Paste from clipboard</button>
        </div>
        ${sniffHint ? `<p class="muted sniff">${sniffHint}</p>` : ""}
        <textarea id="draft" ${sniffing ? "disabled" : ""} placeholder="Your 7-day free trial of CloudSoda ends on 2026-09-01. Then $12.99 / month.">${draft}</textarea>
      </div>
      <button class="primary" data-parse ${sniffing ? "disabled" : ""}>Let Nix sniff it</button>
      <button class="ghost" data-go="nest">Back to nest</button>
    </div>`;
}

function renderWatch() {
  const m = state.meals.find((x) => x.id === watching) || activeMeals()[0];
  if (!m) return renderNest();
  const u = urgency(m.dueISO);
  const p = ringProgress(m.dueISO);
  const C = 2 * Math.PI * 88;
  const dash = `${C * p} ${C}`;
  const color = u === "due" ? "#e86b6b" : u === "soon" ? "#f0a36b" : "#6ec8c0";
  return `
    <div class="shell">
      ${topbar()}
      <div class="hero-stage watch">
        <img class="nix" src="/mascots/hero.webp" alt="Nix watching" />
      </div>
      <div class="ring-wrap">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="88" fill="none" stroke="rgba(244,239,230,.12)" stroke-width="14" />
          <circle cx="100" cy="100" r="88" fill="none" stroke="${color}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${dash}" />
        </svg>
        <div class="time">${formatCountdown(m.dueISO)}<small>${m.merchant} · ${m.amountLabel}</small></div>
      </div>
      <div class="row">
        <button class="primary" data-eat="${m.id}">Nix, eat it</button>
        <button class="ghost" data-skip="${m.id}">Keep it</button>
      </div>
      <p class="muted" style="text-align:center">Eating marks it cancelled in your nest. Nix never talks to your bank.</p>
    </div>`;
}

function renderShare() {
  const m = watching && state.meals.find((x) => x.id === watching);
  if (!m) return renderNest();
  return `
    <div class="shell">
      ${topbar()}
      <div class="share-card">
        <div class="watermark">NIX ATE THIS</div>
        <img src="/mascots/hero.webp" alt="Nix" />
        <h2 style="font-family:var(--display); margin:8px 0 4px">${m.merchant}</h2>
        <p style="font-size:28px; margin:0; font-family:var(--display)">${m.amountLabel}</p>
        <p class="muted">saved before it charged · pay once · no bank</p>
      </div>
      <button class="primary" data-share>Share the meal</button>
      <button class="ghost" data-go="nest">Back to nest</button>
    </div>`;
}

function renderSettings() {
  return `
    <div class="shell">
      ${topbar()}
      <div class="card">
        <h2>The nest</h2>
        <p class="muted">Offline. On this device. No account. No ads.</p>
        <div class="toggle"><span>Sound</span><button class="ghost" style="width:auto;padding:8px 12px" data-toggle="muted">${state.muted ? "Off" : "On"}</button></div>
        <div class="toggle"><span>Calm motion</span><button class="ghost" style="width:auto;padding:8px 12px" data-toggle="reducedMotion">${state.reducedMotion ? "On" : "Off"}</button></div>
        <div class="toggle"><span>Dyslexia-friendly type</span><button class="ghost" style="width:auto;padding:8px 12px" data-toggle="dyslexia">${state.dyslexia ? "On" : "Off"}</button></div>
      </div>
      <div class="card">
        <h2>Pay once</h2>
        ${iapAvailable()
          ? `<p class="muted">${PRICE_LABEL} unlocks the full nest forever. No subscription for core. Restore if you already paid on this store account.</p>
        <p class="muted">Owned: ${state.owned ? "yes" : "not yet"}</p>
        ${state.owned ? "" : `<button class="primary" data-buy>Unlock the nest</button>`}
        <button class="ghost" data-restore>Restore purchase</button>`
          : `<p class="muted">$6.99 unlocks the full nest forever. This web preview treats the nest as already yours — store billing comes later. No subscription for core.</p>
        <p class="muted">Owned: ${state.owned ? "yes" : "preview unlock"}</p>`}
        <p class="muted"><a class="legal" href="${PRIVACY_URL}" target="_blank" rel="noopener">Privacy</a> · <a class="legal" href="${SUPPORT_URL}" target="_blank" rel="noopener">Support</a></p>
      </div>
      ${installBanner()}
      <button class="ghost" data-go="nest">Back</button>
    </div>`;
}

function view() {
  if (screen === "onboard") return renderOnboard();
  if (screen === "catch") return renderCatch();
  if (screen === "watch") return renderWatch();
  if (screen === "share") return renderShare();
  if (screen === "settings") return renderSettings();
  return renderNest();
}

function offlineBanner() {
  if (isOnline()) return "";
  return `<div class="offline">Offline. The nest still works. Screenshot reading needs a signal the first time.</div>`;
}

function render() {
  root.innerHTML = offlineBanner() + view() + (toastMsg ? `<div class="toast">${toastMsg}</div>` : "");
}

function commitParsedText(text, source = "paste") {
  draft = text;
  const meal = addMealFromText(text);
  if (!meal) {
    playWarn();
    hapWarn();
    sniffHint = source === "ocr"
      ? "Nix saw the picture but needs a merchant, price, or date. Edit the note and sniff again."
      : "Nix needs a little more — merchant, price, or a date.";
    toast(sniffHint);
    render();
    return false;
  }
  playChime();
  hapWin();
  watching = meal.id;
  draft = "";
  sniffHint = "";
  go("watch");
  return true;
}

async function sniffShot(file) {
  if (!file || sniffing) return;
  sniffing = true;
  sniffHint = "Reading the screenshot on this device…";
  render();
  try {
    const text = await readImageText(file);
    draft = text;
    sniffing = false;
    if (!text) {
      sniffHint = "Nix couldn't read that picture. Try a sharper screenshot or paste the email.";
      playWarn();
      hapWarn();
      render();
      return;
    }
    sniffHint = "Nix transcribed the shot. Check it, then sniff.";
    if (!commitParsedText(text, "ocr")) render();
  } catch {
    sniffing = false;
    sniffHint = "Screenshot reading didn't load. Stay offline with paste, or try again with a signal.";
    playWarn();
    hapWarn();
    render();
  }
}

async function pasteClipboard() {
  try {
    const text = await navigator.clipboard.readText();
    if (!text.trim()) {
      toast("Clipboard is empty.");
      return;
    }
    draft = text;
    commitParsedText(text, "paste");
  } catch {
    toast("Allow paste, or drop the text in the nest.");
  }
}

root.addEventListener("click", (e) => {
  const t = e.target.closest("[data-go],[data-next],[data-parse],[data-watch],[data-eat],[data-skip],[data-share],[data-toggle],[data-install],[data-dismiss-install],[data-paste],[data-shot-native],[data-buy],[data-restore]");
  if (!t) return;
  unlockAudio();
  if (t.dataset.go) {
    playTap(); hapTap();
    go(t.dataset.go);
    return;
  }
  if (t.dataset.next != null) {
    playTap(); hapTap();
    if (step < ONBOARD.length - 1) {
      step += 1;
      render();
      return;
    }
    state.onboarded = true;
    if (!state.meals.length) {
      state.meals.push(demoMeal());
      playWarn(); hapWarn();
    } else {
      playChime(); hapWin();
    }
    persist();
    go("nest");
    toast("First meal is on the plate — a 6-hour demo.");
    return;
  }
  if (t.dataset.parse != null) {
    const text = document.getElementById("draft")?.value || "";
    draft = text;
    commitParsedText(text, "paste");
    return;
  }
  if (t.dataset.paste != null) {
    playTap(); hapTap();
    pasteClipboard();
    return;
  }
  if (t.dataset.shotNative != null) {
    playTap(); hapTap();
    pickShot().then((file) => {
      if (file) sniffShot(file);
    }).catch(() => toast("Allow camera or photos so Nix can read the screenshot."));
    return;
  }
  if (t.dataset.buy != null) {
    playTap(); hapTap();
    purchaseNest().then((result) => {
      if (result.owned) {
        state.owned = true;
        persist();
        playChime(); hapWin();
        toast("The nest is yours.");
      } else {
        playWarn(); hapWarn();
        toast(result.reason === "cancelled" ? "Purchase cancelled." : "Store billing isn’t available yet.");
      }
      render();
    });
    return;
  }
  if (t.dataset.restore != null) {
    playTap(); hapTap();
    restoreNest().then((result) => {
      if (result.owned) {
        state.owned = true;
        persist();
        playChime(); hapWin();
        toast("Purchase restored.");
      } else {
        toast("No purchase to restore on this account.");
      }
      render();
    });
    return;
  }
  if (t.dataset.install != null) {
    playTap(); hapTap();
    promptInstall().then((ok) => {
      if (ok) toast("Nix is on the home screen.");
      else toast("Install cancelled.");
      render();
    });
    return;
  }
  if (t.dataset.dismissInstall != null) {
    playTap(); hapTap();
    dismissInstall();
    render();
    return;
  }
  if (t.dataset.watch) {
    playTap(); hapTap();
    go("watch", { watching: t.dataset.watch });
    return;
  }
  if (t.dataset.eat) {
    eatMeal(t.dataset.eat);
    return;
  }
  if (t.dataset.skip) {
    playTap(); hapTap();
    skipMeal(t.dataset.skip);
    return;
  }
  if (t.dataset.share != null) {
    playTap(); hapTap();
    const m = state.meals.find((x) => x.id === watching);
    if (m) shareCard(m);
    return;
  }
  if (t.dataset.toggle) {
    playTap(); hapTap();
    const key = t.dataset.toggle;
    state[key] = !state[key];
    if (key === "muted") setMuted(state.muted);
    persist();
    render();
  }
});

root.addEventListener("input", (e) => {
  if (e.target.id === "draft") draft = e.target.value;
});

root.addEventListener("change", (e) => {
  if (e.target.id !== "shot") return;
  const file = e.target.files?.[0];
  e.target.value = "";
  if (file) sniffShot(file);
});

root.addEventListener("dragover", (e) => {
  if (screen !== "catch") return;
  e.preventDefault();
});

root.addEventListener("drop", (e) => {
  if (screen !== "catch") return;
  e.preventDefault();
  const file = [...(e.dataTransfer?.files || [])].find((f) => f.type.startsWith("image/"));
  if (file) sniffShot(file);
});

document.addEventListener("paste", (e) => {
  if (screen !== "catch" || sniffing) return;
  const file = [...(e.clipboardData?.items || [])]
    .filter((item) => item.type.startsWith("image/"))
    .map((item) => item.getAsFile())
    .find(Boolean);
  if (file) {
    e.preventDefault();
    sniffShot(file);
  }
});

bootNative().finally(() => {
  getProduct().catch(() => {});
  render();
});
