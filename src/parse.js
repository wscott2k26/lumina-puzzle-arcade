const MERCHANT_HINTS = [
  ["netflix", "Netflix"],
  ["spotify", "Spotify"],
  ["disney", "Disney+"],
  ["hulu", "Hulu"],
  ["max.com", "Max"],
  ["hbo", "Max"],
  ["apple", "Apple"],
  ["icloud", "iCloud"],
  ["amazon", "Amazon"],
  ["prime video", "Prime Video"],
  ["audible", "Audible"],
  ["youtube", "YouTube"],
  ["google one", "Google One"],
  ["google", "Google"],
  ["microsoft", "Microsoft"],
  ["openai", "OpenAI"],
  ["chatgpt", "ChatGPT"],
  ["anthropic", "Claude"],
  ["claude", "Claude"],
  ["adobe", "Adobe"],
  ["canva", "Canva"],
  ["notion", "Notion"],
  ["figma", "Figma"],
  ["dropbox", "Dropbox"],
  ["duolingo", "Duolingo"],
  ["calm", "Calm"],
  ["headspace", "Headspace"],
  ["peloton", "Peloton"],
  ["strava", "Strava"],
  ["nytimes", "NYTimes"],
  ["new york times", "NYTimes"],
  ["washington post", "WaPo"],
  ["paramount", "Paramount+"],
  ["peacock", "Peacock"],
  ["crunchyroll", "Crunchyroll"],
];

const AMOUNT_RE = /(?:usd|us\$|\$|€|£)\s?(\d{1,4}(?:[.,]\d{2})?)|(\d{1,4}(?:[.,]\d{2})?)\s?(?:usd|eur|gbp)/i;
const ISO_RE = /\b(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\b/;
const US_RE = /\b(\d{1,2})[/.](\d{1,2})[/.](20\d{2})\b/;
const LONG_RE = /\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(20\d{2})\b/i;
const TRIAL_DAYS_RE = /(\d{1,3})\s*-?\s*day(?:s)?\s+(?:free\s+)?trial/i;
const ENDS_RE = /(?:ends?|renews?|charges?|billing starts|trial ends)\s+(?:on\s+)?([^\n.]{6,40})/i;

const MONTHS = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
};

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function parseDateToken(token) {
  if (!token) return null;
  const t = token.trim();
  let m = t.match(ISO_RE);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  m = t.match(US_RE);
  if (m) return new Date(Number(m[3]), Number(m[1]) - 1, Number(m[2]));
  m = t.match(LONG_RE);
  if (m) return new Date(Number(m[3]), MONTHS[m[1].toLowerCase()], Number(m[2]));
  const guess = Date.parse(t);
  if (!Number.isNaN(guess)) return new Date(guess);
  return null;
}

function findMerchant(text) {
  const lower = text.toLowerCase();
  for (const [needle, name] of MERCHANT_HINTS) {
    if (lower.includes(needle)) return name;
  }
  const ofTrial = text.match(/(?:trial of|from)\s+([A-Za-z0-9][A-Za-z0-9.&+-]{1,28})/i);
  if (ofTrial) return ofTrial[1].replace(/[.,].*$/, "").trim().slice(0, 28);
  const from = text.match(/from[:\s]+([A-Za-z0-9 .&+-]{2,40})/i);
  if (from) return from[1].trim().slice(0, 28);
  return "Unknown trial";
}

function findAmount(text) {
  const m = text.match(AMOUNT_RE);
  if (!m) return { cents: 999, label: "$9.99" };
  const raw = (m[1] || m[2]).replace(",", ".");
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return { cents: 999, label: "$9.99" };
  const cents = Math.round(n * 100);
  return { cents, label: `$${(cents / 100).toFixed(2)}` };
}

function findDue(text, now = new Date()) {
  const ends = text.match(ENDS_RE);
  if (ends) {
    const d = parseDateToken(ends[1]);
    if (d && !Number.isNaN(d.getTime())) return startOfDay(d);
  }
  for (const re of [LONG_RE, ISO_RE, US_RE]) {
    const m = text.match(re);
    if (m) {
      const d = parseDateToken(m[0]);
      if (d && !Number.isNaN(d.getTime())) return startOfDay(d);
    }
  }
  const days = text.match(TRIAL_DAYS_RE);
  if (days) {
    const d = startOfDay(now);
    d.setDate(d.getDate() + Number(days[1]));
    return d;
  }
  const d = startOfDay(now);
  d.setDate(d.getDate() + 7);
  return d;
}

export function parseTrial(text, now = new Date()) {
  const raw = String(text || "").trim();
  if (raw.length < 4) return null;
  const merchant = findMerchant(raw);
  const amount = findAmount(raw);
  const due = findDue(raw, now);
  return {
    merchant,
    cents: amount.cents,
    amountLabel: amount.label,
    dueISO: due.toISOString(),
  };
}

export function hoursUntil(dueISO, now = new Date()) {
  return (new Date(dueISO).getTime() - now.getTime()) / 36e5;
}

export function urgency(dueISO, now = new Date()) {
  const h = hoursUntil(dueISO, now);
  if (h <= 0) return "due";
  if (h <= 24) return "soon";
  if (h <= 72) return "near";
  return "ok";
}

export function formatCountdown(dueISO, now = new Date()) {
  const ms = new Date(dueISO).getTime() - now.getTime();
  if (ms <= 0) return "due now";
  const h = Math.floor(ms / 36e5);
  const d = Math.floor(h / 24);
  if (d >= 2) return `${d} days left`;
  if (h >= 2) return `${h} hours left`;
  const m = Math.max(1, Math.floor(ms / 6e4));
  return `${m} min left`;
}
