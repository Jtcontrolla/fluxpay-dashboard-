// Formatting helpers. All monetary values are stored in USD and converted for display.

export const CURRENCIES = {
  USD: { code: "USD", label: "US Dollar", rate: 1 },
  EUR: { code: "EUR", label: "Euro", rate: 0.95 },
  GBP: { code: "GBP", label: "British Pound", rate: 0.79 },
  JPY: { code: "JPY", label: "Japanese Yen", rate: 152.4 },
  CHF: { code: "CHF", label: "Swiss Franc", rate: 0.89 },
  NGN: { code: "NGN", label: "Nigerian Naira", rate: 1545 },
};

export const LANGUAGES = [
  { id: "en-US", label: "English (US)" },
  { id: "en-GB", label: "English (UK)" },
  { id: "de-DE", label: "Deutsch" },
  { id: "fr-FR", label: "Français" },
  { id: "es-ES", label: "Español" },
];

export const MASK = "••••••";

const fmtCache = new Map();
function nf(locale, opts) {
  const key = locale + JSON.stringify(opts);
  if (!fmtCache.has(key)) fmtCache.set(key, new Intl.NumberFormat(locale, opts));
  return fmtCache.get(key);
}

export function formatMoney(usd, { currency = "USD", locale = "en-US", compact = false, sign = false, decimals, hide = false } = {}) {
  if (hide) return MASK;
  if (usd == null || Number.isNaN(usd)) return "—";
  const cur = CURRENCIES[currency] ?? CURRENCIES.USD;
  const v = usd * cur.rate;
  const abs = Math.abs(v);
  const d = decimals ?? (compact ? 1 : abs >= 1000 && currency === "JPY" ? 0 : abs < 1 && abs > 0 ? 4 : 2);
  const s = nf(locale, {
    style: "currency",
    currency: cur.code,
    notation: compact ? "compact" : "standard",
    minimumFractionDigits: compact ? 0 : d,
    maximumFractionDigits: d,
  }).format(abs);
  const prefix = v < 0 ? "−" : sign && v > 0 ? "+" : "";
  return prefix + s;
}

export function formatNumber(v, { locale = "en-US", decimals = 2, compact = false } = {}) {
  if (v == null || Number.isNaN(v)) return "—";
  return nf(locale, {
    notation: compact ? "compact" : "standard",
    minimumFractionDigits: compact ? 0 : Math.min(decimals, 2),
    maximumFractionDigits: decimals,
  }).format(v);
}

export function formatPct(v, { sign = true, decimals = 2 } = {}) {
  if (v == null || Number.isNaN(v)) return "—";
  const abs = Math.abs(v).toFixed(decimals);
  const prefix = v < 0 ? "−" : sign && v > 0 ? "+" : "";
  return `${prefix}${abs}%`;
}

export function formatQty(q) {
  if (q >= 100) return formatNumber(q, { decimals: 0 });
  if (q >= 1) return formatNumber(q, { decimals: 2 });
  return formatNumber(q, { decimals: 4 });
}

export function formatDate(d, locale = "en-US", opts = { month: "short", day: "numeric", year: "numeric" }) {
  const date = d instanceof Date ? d : new Date(d);
  return date.toLocaleDateString(locale, opts);
}

export function formatDateTime(d, locale = "en-US") {
  const date = d instanceof Date ? d : new Date(d);
  return date.toLocaleString(locale, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function timeAgo(ts) {
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}

export function cn(...parts) {
  return parts.filter(Boolean).join(" ");
}

export function toneOf(v) {
  if (v > 0) return "pos";
  if (v < 0) return "neg";
  return "flat";
}
