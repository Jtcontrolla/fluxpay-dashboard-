// Pure financial calculations. Every figure on screen is derived from holdings,
// cash and the simulated price series — nothing is hard-coded per component.

import { ASSET_MAP, CATEGORY_META } from "@/data/assets";
import {
  assetDaily,
  assetIntraday,
  assetChange,
  HISTORY_DAYS,
  INTRADAY_POINTS,
  dailyReturns,
  stdev,
  maxDrawdown,
} from "./series";

export function computePositions(holdings) {
  const rows = [];
  for (const [symbol, h] of Object.entries(holdings)) {
    if (!h || h.qty <= 0) continue;
    const asset = ASSET_MAP[symbol];
    if (!asset) continue;
    const value = h.qty * asset.price;
    const cost = h.qty * h.avgCost;
    const ch = assetChange(asset);
    rows.push({
      ...asset,
      qty: h.qty,
      avgCost: h.avgCost,
      value,
      cost,
      pl: value - cost,
      plPct: cost ? (value / cost - 1) * 100 : 0,
      dayChange: h.qty * ch.abs,
      dayChangePct: ch.pct,
    });
  }
  const total = rows.reduce((s, r) => s + r.value, 0);
  rows.forEach((r) => (r.allocation = total ? (r.value / total) * 100 : 0));
  rows.sort((a, b) => b.value - a.value);
  return rows;
}

export function computeSummary(positions, cash, transactions) {
  const invested = positions.reduce((s, r) => s + r.value, 0);
  const costBasis = positions.reduce((s, r) => s + r.cost, 0);
  const unrealized = invested - costBasis;
  const completed = transactions.filter((t) => t.status === "Completed");
  const realized = completed.filter((t) => t.type === "Sell").reduce((s, t) => s + (t.realized ?? 0), 0);
  const dividends = completed.filter((t) => t.type === "Dividend").reduce((s, t) => s + t.amount, 0);
  const total = invested + cash;
  const totalReturn = unrealized + realized + dividends;
  const growthPct = costBasis ? (totalReturn / costBasis) * 100 : 0;
  const dayChange = positions.reduce((s, r) => s + r.dayChange, 0);
  const dayChangePct = total - dayChange ? (dayChange / (total - dayChange)) * 100 : 0;
  return { invested, costBasis, unrealized, realized, dividends, total, cash, totalReturn, growthPct, dayChange, dayChangePct };
}

export function allocationByCategory(positions, cash) {
  const map = new Map();
  for (const p of positions) map.set(p.category, (map.get(p.category) ?? 0) + p.value);
  if (cash > 0) map.set("Cash", cash);
  const total = [...map.values()].reduce((s, v) => s + v, 0);
  const order = ["Stocks", "ETFs", "Crypto", "Bonds", "Real Estate", "Commodities", "Cash"];
  return order
    .filter((k) => map.has(k))
    .map((k) => ({ name: k, value: map.get(k), pct: total ? (map.get(k) / total) * 100 : 0, color: CATEGORY_META[k].color }));
}

export function allocationBySector(positions) {
  const map = new Map();
  for (const p of positions) map.set(p.sector, (map.get(p.sector) ?? 0) + p.value);
  const total = [...map.values()].reduce((s, v) => s + v, 0);
  return [...map.entries()]
    .map(([name, value]) => ({ name, value, pct: total ? (value / total) * 100 : 0 }))
    .sort((a, b) => b.value - a.value);
}

/** Portfolio value history: Σ qty × price(t) + cash. */
export function portfolioDaily(holdings, cash) {
  const out = new Array(HISTORY_DAYS).fill(cash);
  for (const [symbol, h] of Object.entries(holdings)) {
    const asset = ASSET_MAP[symbol];
    if (!asset || h.qty <= 0) continue;
    const s = assetDaily(asset);
    for (let i = 0; i < HISTORY_DAYS; i++) out[i] += h.qty * s[i];
  }
  return out;
}

export function portfolioIntraday(holdings, cash) {
  const out = new Array(INTRADAY_POINTS).fill(cash);
  for (const [symbol, h] of Object.entries(holdings)) {
    const asset = ASSET_MAP[symbol];
    if (!asset || h.qty <= 0) continue;
    const s = assetIntraday(asset);
    for (let i = 0; i < INTRADAY_POINTS; i++) out[i] += h.qty * s[i];
  }
  return out;
}

/** Category value history (for stacked charts), sampled every `step` days over `days`. */
export function categoryHistory(holdings, days = 365, step = 7) {
  const start = HISTORY_DAYS - days;
  const cats = {};
  for (const [symbol, h] of Object.entries(holdings)) {
    const asset = ASSET_MAP[symbol];
    if (!asset || h.qty <= 0) continue;
    const s = assetDaily(asset);
    cats[asset.category] ??= new Array(HISTORY_DAYS).fill(0);
    for (let i = start; i < HISTORY_DAYS; i++) cats[asset.category][i] += h.qty * s[i];
  }
  const out = [];
  for (let i = start; i < HISTORY_DAYS; i += step) {
    const row = { idx: i };
    for (const k of Object.keys(cats)) row[k] = cats[k][i];
    out.push(row);
  }
  return { rows: out, keys: Object.keys(cats) };
}

export function riskMetrics(series, positions) {
  const window = series.slice(series.length - 366);
  const rets = dailyReturns(window);
  const dailyVol = stdev(rets);
  const annualVol = dailyVol * Math.sqrt(252);
  const mean = rets.reduce((s, x) => s + x, 0) / (rets.length || 1);
  const annualReturn = ((window[window.length - 1] / window[0]) - 1) * 100;
  const sharpe = annualVol ? (annualReturn - 4.2) / annualVol : 0; // vs. a demo 4.2% risk-free rate
  const dd = maxDrawdown(window);
  const weights = positions.map((p) => p.allocation / 100);
  const hhi = weights.reduce((s, w) => s + w * w, 0);
  const effectiveN = hhi ? 1 / hhi : 0;
  const top3 = positions.slice(0, 3).reduce((s, p) => s + p.allocation, 0);
  const diversification = Math.min(100, Math.round((effectiveN / Math.max(positions.length, 1)) * 100));
  const var95 = 1.645 * dailyVol;
  return { rets, dailyVol, annualVol, mean, annualReturn, sharpe, drawdown: dd.pct, hhi, effectiveN, top3, diversification, var95 };
}

export function histogram(values, bins = 14) {
  if (!values.length) return [];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const w = (max - min) / bins || 1;
  const out = Array.from({ length: bins }, (_, i) => ({ from: min + i * w, to: min + (i + 1) * w, count: 0 }));
  for (const v of values) out[Math.min(bins - 1, Math.floor((v - min) / w))].count++;
  return out.map((b) => ({ ...b, mid: (b.from + b.to) / 2, label: `${b.from.toFixed(1)}%` }));
}

export function riskLevel(score) {
  if (score < 12) return { label: "Conservative", tone: "pos" };
  if (score < 20) return { label: "Balanced", tone: "accent" };
  if (score < 30) return { label: "Growth", tone: "warn" };
  return { label: "Aggressive", tone: "neg" };
}
