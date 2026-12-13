// Simulated transaction history, generated deterministically from the demo holdings.
// These are demonstration records — no real money has moved.

import { ASSET_MAP, INITIAL_HOLDINGS } from "./assets";
import { mulberry32, pick } from "@/lib/random";
import { dailySeries, HISTORY_DAYS, dateForIndex } from "@/lib/series";

export const TX_TYPES = ["Buy", "Sell", "Deposit", "Withdrawal", "Dividend"];
export const TX_STATUSES = ["Completed", "Pending", "Failed"];

const DIVIDEND_SYMBOLS = ["AAPL", "MSFT", "VOO", "BND", "TLT", "VNQ", "O", "GOOGL"];

let cached = null;

export function generateTransactions() {
  if (cached) return cached;
  const rand = mulberry32(90210);
  const held = Object.keys(INITIAL_HOLDINGS);
  const list = [];
  let n = 0;
  const ref = () => `FXP-${(482193 + n * 7919).toString(36).toUpperCase().padStart(6, "0")}`;

  for (let day = 2; day < 365; day += 1) {
    const roll = rand();
    if (roll > 0.42) continue;
    const idx = HISTORY_DAYS - 1 - day;
    const date = dateForIndex(idx);
    date.setHours(9 + Math.floor(rand() * 8), Math.floor(rand() * 60));
    const r = rand();
    let tx;
    if (r < 0.38) {
      const sym = pick(rand, held);
      const asset = ASSET_MAP[sym];
      const price = dailySeries(sym, asset.price, asset.vol, asset.drift)[idx];
      const qty = asset.category === "Crypto" ? +(rand() * (sym === "BTC" ? 0.03 : 0.6) + 0.01).toFixed(4) : Math.max(1, Math.round(rand() * 12));
      tx = { type: "Buy", symbol: sym, qty, price, amount: -(qty * price) };
    } else if (r < 0.52) {
      const sym = pick(rand, held);
      const asset = ASSET_MAP[sym];
      const price = dailySeries(sym, asset.price, asset.vol, asset.drift)[idx];
      const qty = asset.category === "Crypto" ? +(rand() * (sym === "BTC" ? 0.02 : 0.4) + 0.01).toFixed(4) : Math.max(1, Math.round(rand() * 6));
      const cost = INITIAL_HOLDINGS[sym].avgCost;
      tx = { type: "Sell", symbol: sym, qty, price, amount: qty * price, realized: qty * (price - cost) };
    } else if (r < 0.7) {
      const amt = Math.round((500 + rand() * 4500) / 50) * 50;
      tx = { type: "Deposit", symbol: null, amount: amt, method: pick(rand, ["Bank transfer", "Debit card", "Wire transfer"]) };
    } else if (r < 0.8) {
      const amt = Math.round((300 + rand() * 2500) / 50) * 50;
      tx = { type: "Withdrawal", symbol: null, amount: -amt, method: pick(rand, ["Bank transfer", "Wire transfer"]) };
    } else {
      const sym = pick(rand, DIVIDEND_SYMBOLS);
      const amt = +(8 + rand() * 140).toFixed(2);
      tx = { type: "Dividend", symbol: sym, amount: amt };
    }
    const sr = rand();
    const status = day < 4 && sr < 0.6 ? "Pending" : sr < 0.05 ? "Failed" : sr < 0.09 ? "Pending" : "Completed";
    n += 1;
    list.push({
      id: ref(),
      date: date.getTime(),
      status,
      fee: tx.type === "Buy" || tx.type === "Sell" ? +(Math.abs(tx.amount) * 0.001).toFixed(2) : 0,
      simulated: true,
      ...tx,
    });
  }
  list.sort((a, b) => b.date - a.date);
  cached = list;
  return list;
}

export function describeTx(tx) {
  const name = tx.symbol ? ASSET_MAP[tx.symbol]?.name ?? tx.symbol : null;
  switch (tx.type) {
    case "Buy":
      return `Bought ${tx.qty} ${tx.symbol} at an average price of $${tx.price?.toFixed(2)} (${name}).`;
    case "Sell":
      return `Sold ${tx.qty} ${tx.symbol} at an average price of $${tx.price?.toFixed(2)} (${name}).`;
    case "Deposit":
      return `Funds added to available balance via ${tx.method ?? "bank transfer"}.`;
    case "Withdrawal":
      return `Funds withdrawn from available balance via ${tx.method ?? "bank transfer"}.`;
    case "Dividend":
      return `Dividend distribution received from ${name}.`;
    default:
      return "";
  }
}
