const KEY = "nix.v1";

const DEFAULT = {
  onboarded: false,
  owned: false,
  reducedMotion: false,
  dyslexia: false,
  muted: false,
  meals: [],
  savedCents: 0,
};

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT, meals: [] };
    const data = JSON.parse(raw);
    return { ...DEFAULT, ...data, meals: Array.isArray(data.meals) ? data.meals : [] };
  } catch {
    return { ...DEFAULT, meals: [] };
  }
}

export function save(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function uid() {
  return `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function demoMeal(now = new Date()) {
  const due = new Date(now);
  due.setHours(due.getHours() + 6);
  return {
    id: uid(),
    merchant: "CloudSoda",
    cents: 1299,
    amountLabel: "$12.99",
    dueISO: due.toISOString(),
    status: "watching",
    createdISO: now.toISOString(),
    demo: true,
  };
}
