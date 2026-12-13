import { RANGES, toRangePoints, rangeSummary } from "./series";
import { describeTx } from "@/data/transactions";

const esc = (v) => {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const row = (arr) => arr.map(esc).join(",");

export const REPORT_TYPES = [
  { id: "Performance", label: "Performance summary", description: "Portfolio value over the selected period, with daily changes." },
  { id: "Holdings", label: "Holdings statement", description: "Every position with quantity, cost basis, value and return." },
  { id: "Transactions", label: "Transaction history", description: "All simulated activity in the selected period." },
  { id: "Allocation", label: "Allocation breakdown", description: "Value and weight by asset category." },
];

export function buildReportCSV({ type, period }, { positions, summary, transactions, allocation, history }) {
  const header = [
    `# FluxP — ${type} report`,
    `# Generated ${new Date().toISOString()}`,
    `# DEMONSTRATION DATA ONLY — not a financial statement`,
    "",
  ].join("\n");
  let body = "";
  if (type === "Holdings") {
    body = [
      row(["Symbol", "Name", "Category", "Quantity", "Avg cost (USD)", "Price (USD)", "Market value (USD)", "Unrealized P/L (USD)", "Return %", "Allocation %"]),
      ...positions.map((p) => row([p.symbol, p.name, p.category, p.qty, p.avgCost.toFixed(2), p.price.toFixed(2), p.value.toFixed(2), p.pl.toFixed(2), p.plPct.toFixed(2), p.allocation.toFixed(2)])),
      "",
      row(["Total invested", summary.invested.toFixed(2)]),
      row(["Available cash", summary.cash.toFixed(2)]),
      row(["Total portfolio value", summary.total.toFixed(2)]),
    ].join("\n");
  } else if (type === "Transactions") {
    const days = RANGES.find((r) => r.id === period)?.days ?? 3650;
    const since = Date.now() - days * 864e5;
    body = [
      row(["Reference", "Date", "Type", "Asset", "Quantity", "Price (USD)", "Amount (USD)", "Fee (USD)", "Status", "Description"]),
      ...transactions
        .filter((t) => t.date >= since)
        .map((t) => row([t.id, new Date(t.date).toISOString(), t.type, t.symbol ?? "", t.qty ?? "", t.price?.toFixed(2) ?? "", t.amount.toFixed(2), t.fee, t.status, describeTx(t)])),
    ].join("\n");
  } else if (type === "Allocation") {
    body = [row(["Category", "Value (USD)", "Weight %"]), ...allocation.map((a) => row([a.name, a.value.toFixed(2), a.pct.toFixed(2)]))].join("\n");
  } else {
    const pts = toRangePoints(history.daily, history.intraday, period);
    const s = rangeSummary(pts);
    body = [
      row(["Period", period]),
      row(["Start value (USD)", s.start.toFixed(2)]),
      row(["End value (USD)", s.end.toFixed(2)]),
      row(["Change (USD)", s.abs.toFixed(2)]),
      row(["Change %", s.pct.toFixed(2)]),
      row(["High (USD)", s.high.toFixed(2)]),
      row(["Low (USD)", s.low.toFixed(2)]),
      "",
      row(["Date", "Value (USD)", "Change (USD)", "Change %"]),
      ...pts.map((p) => row([p.t.toISOString(), p.value.toFixed(2), p.change.toFixed(2), p.changePct.toFixed(3)])),
    ].join("\n");
  }
  return header + body + "\n";
}

export function downloadText(filename, text, mime = "text/csv") {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
