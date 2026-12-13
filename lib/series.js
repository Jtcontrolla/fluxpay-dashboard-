// Deterministic simulated price histories. Every chart in FluxP is derived from these
// series so that values, changes and allocations stay internally consistent.

import { mulberry32, hashString, gaussian } from "./random";

export const HISTORY_DAYS = 1095; // ~3 years of daily points
export const INTRADAY_POINTS = 25; // hourly points for "Today"

export const RANGES = [
  { id: "1D", label: "Today", days: 1 },
  { id: "7D", label: "7D", days: 7 },
  { id: "1M", label: "1M", days: 30 },
  { id: "3M", label: "3M", days: 90 },
  { id: "6M", label: "6M", days: 180 },
  { id: "1Y", label: "1Y", days: 365 },
  { id: "ALL", label: "ALL", days: HISTORY_DAYS },
];

export function getAnchorDate() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function dateForIndex(i, total = HISTORY_DAYS) {
  const d = getAnchorDate();
  d.setDate(d.getDate() - (total - 1 - i));
  return d;
}

const dailyCache = new Map();
const intradayCache = new Map();

/** Daily close series ending exactly at `endValue`. */
export function dailySeries(key, endValue, vol = 0.015, drift = 0.0004) {
  const cacheKey = `${key}:${endValue}:${vol}:${drift}`;
  if (dailyCache.has(cacheKey)) return dailyCache.get(cacheKey);
  const rand = mulberry32(hashString(key));
  const raw = new Array(HISTORY_DAYS);
  let v = 1;
  let regime = 0;
  for (let i = 0; i < HISTORY_DAYS; i++) {
    if (i % 60 === 0) regime = (rand() - 0.45) * drift * 3;
    const z = gaussian(rand);
    v *= Math.exp(drift + regime - (vol * vol) / 2 + vol * z);
    raw[i] = v;
  }
  const scale = endValue / raw[HISTORY_DAYS - 1];
  const out = raw.map((x) => x * scale);
  dailyCache.set(cacheKey, out);
  return out;
}

/** Hourly path from previous close to current value (a Brownian bridge). */
export function intradaySeries(key, prevClose, endValue, vol = 0.015) {
  const cacheKey = `${key}:${prevClose}:${endValue}`;
  if (intradayCache.has(cacheKey)) return intradayCache.get(cacheKey);
  const rand = mulberry32(hashString(key + ":intraday"));
  const n = INTRADAY_POINTS;
  const steps = [0];
  for (let i = 1; i < n; i++) steps.push(steps[i - 1] + gaussian(rand) * (vol / 4));
  const last = steps[n - 1];
  const target = Math.log(endValue / prevClose);
  const out = steps.map((s, i) => prevClose * Math.exp(s - (last * i) / (n - 1) + (target * i) / (n - 1)));
  intradayCache.set(cacheKey, out);
  return out;
}

export function assetDaily(asset) {
  return dailySeries(asset.symbol, asset.price, asset.vol, asset.drift);
}

export function assetIntraday(asset) {
  const d = assetDaily(asset);
  return intradaySeries(asset.symbol, d[HISTORY_DAYS - 2], asset.price, asset.vol);
}

/** 24h change derived from the series itself. */
export function assetChange(asset) {
  const d = assetDaily(asset);
  const prev = d[HISTORY_DAYS - 2];
  return { abs: asset.price - prev, pct: (asset.price / prev - 1) * 100, prev };
}

function stepFor(days) {
  if (days > 400) return 5;
  if (days > 200) return 2;
  return 1;
}

function hourLabel(i) {
  const d = new Date();
  d.setMinutes(0, 0, 0);
  d.setHours(d.getHours() - (INTRADAY_POINTS - 1 - i));
  return d;
}

/**
 * Produce chart points for a range from a daily + intraday series.
 * Returns [{ t: Date, value, change, changePct }]
 */
export function toRangePoints(daily, intraday, rangeId) {
  const range = RANGES.find((r) => r.id === rangeId) ?? RANGES[3];
  let pts;
  if (range.id === "1D") {
    pts = intraday.map((v, i) => ({ t: hourLabel(i), value: v, intraday: true }));
  } else {
    const n = Math.min(range.days + 1, HISTORY_DAYS);
    const start = HISTORY_DAYS - n;
    const step = stepFor(n);
    pts = [];
    for (let i = start; i < HISTORY_DAYS; i += step) pts.push({ t: dateForIndex(i), value: daily[i], idx: i });
    if (pts[pts.length - 1].idx !== HISTORY_DAYS - 1)
      pts.push({ t: dateForIndex(HISTORY_DAYS - 1), value: daily[HISTORY_DAYS - 1], idx: HISTORY_DAYS - 1 });
  }
  return pts.map((p, i) => {
    const prev = i === 0 ? p.value : pts[i - 1].value;
    return { ...p, ts: p.t.getTime(), change: p.value - prev, changePct: prev ? (p.value / prev - 1) * 100 : 0 };
  });
}

export function rangeSummary(points) {
  if (!points.length) return { start: 0, end: 0, abs: 0, pct: 0, high: 0, low: 0 };
  const start = points[0].value;
  const end = points[points.length - 1].value;
  let high = -Infinity;
  let low = Infinity;
  for (const p of points) {
    if (p.value > high) high = p.value;
    if (p.value < low) low = p.value;
  }
  return { start, end, abs: end - start, pct: start ? (end / start - 1) * 100 : 0, high, low };
}

/** Daily returns (%) for a series slice. */
export function dailyReturns(series) {
  const out = [];
  for (let i = 1; i < series.length; i++) out.push((series[i] / series[i - 1] - 1) * 100);
  return out;
}

export function stdev(arr) {
  if (arr.length < 2) return 0;
  const m = arr.reduce((s, x) => s + x, 0) / arr.length;
  return Math.sqrt(arr.reduce((s, x) => s + (x - m) ** 2, 0) / (arr.length - 1));
}

export function maxDrawdown(series) {
  let peak = -Infinity;
  let mdd = 0;
  let peakIdx = 0;
  let troughIdx = 0;
  let curPeakIdx = 0;
  series.forEach((v, i) => {
    if (v > peak) {
      peak = v;
      curPeakIdx = i;
    }
    const dd = (v / peak - 1) * 100;
    if (dd < mdd) {
      mdd = dd;
      peakIdx = curPeakIdx;
      troughIdx = i;
    }
  });
  return { pct: mdd, peakIdx, troughIdx };
}

/** Monthly returns over the last N months from a daily series. */
export function monthlyReturns(series, months = 12) {
  const out = [];
  const end = HISTORY_DAYS - 1;
  for (let m = months; m >= 1; m--) {
    const iEnd = end - (m - 1) * 30;
    const iStart = iEnd - 30;
    if (iStart < 0) continue;
    const d = dateForIndex(iEnd);
    out.push({
      label: d.toLocaleDateString("en-US", { month: "short" }),
      t: d,
      pct: (series[iEnd] / series[iStart] - 1) * 100,
      start: series[iStart],
      end: series[iEnd],
    });
  }
  return out;
}

export function sparkFrom(series, n = 30) {
  return series.slice(series.length - n);
}
