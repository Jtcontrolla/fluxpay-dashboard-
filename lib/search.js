import { ASSETS } from "@/data/assets";
import { NAV_ITEMS } from "./nav";

export const QUICK_ACTIONS = [
  { id: "addFunds", label: "Add funds", hint: "Simulation" },
  { id: "withdraw", label: "Withdraw funds", hint: "Simulation" },
  { id: "invest", label: "Invest in an asset", hint: "Simulation" },
  { id: "report", label: "Generate report", hint: "CSV export" },
  { id: "toggleBalances", label: "Show / hide balances", hint: "Privacy" },
];

function score(text, q) {
  const t = text.toLowerCase();
  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  const i = t.indexOf(q);
  if (i >= 0) return 60 - Math.min(i, 30);
  // fuzzy: all chars in order
  let j = 0;
  for (const c of t) if (c === q[j]) j++;
  return j === q.length ? 20 : 0;
}

export function searchAll(query, { limit = 6 } = {}) {
  const q = query.trim().toLowerCase();
  if (!q) {
    return {
      pages: NAV_ITEMS.slice(0, 6),
      assets: ASSETS.slice(0, 5),
      actions: QUICK_ACTIONS.slice(0, 4),
    };
  }
  const pages = NAV_ITEMS.map((n) => ({ ...n, s: score(n.label, q) }))
    .filter((n) => n.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit);
  const assets = ASSETS.map((a) => ({ ...a, s: Math.max(score(a.symbol, q) ? score(a.symbol, q) + 5 : 0, score(a.name, q), score(a.category, q) > 20 ? score(a.category, q) - 10 : 0) }))
    .filter((a) => a.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit);
  const actions = QUICK_ACTIONS.map((x) => ({ ...x, s: score(x.label, q) }))
    .filter((x) => x.s > 0)
    .slice(0, limit);
  return { pages, assets, actions };
}
