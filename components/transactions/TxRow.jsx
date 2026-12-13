"use client";

import { ArrowDownLeft, ArrowUpRight, ShoppingCart, BadgeDollarSign, Banknote } from "lucide-react";
import { ASSET_MAP } from "@/data/assets";
import { cn } from "@/lib/format";

export const TX_META = {
  Buy: { icon: ShoppingCart, cls: "text-accent bg-[rgba(var(--accent-rgb),0.12)]" },
  Sell: { icon: BadgeDollarSign, cls: "text-accent-2 bg-[rgba(var(--accent-2-rgb),0.12)]" },
  Deposit: { icon: ArrowDownLeft, cls: "text-pos bg-pos/10" },
  Withdrawal: { icon: ArrowUpRight, cls: "text-warn bg-warn/10" },
  Dividend: { icon: Banknote, cls: "text-[#7C9CFF] bg-[#7C9CFF]/10" },
};

export function TxIcon({ type, size = 36 }) {
  const m = TX_META[type] ?? TX_META.Buy;
  return (
    <span className={cn("grid shrink-0 place-items-center rounded-xl", m.cls)} style={{ width: size, height: size }}>
      <m.icon size={size * 0.44} />
    </span>
  );
}

export function txTitle(tx) {
  if (tx.symbol) return `${tx.type} ${tx.symbol}`;
  return tx.type;
}

export function txSubtitle(tx) {
  if (tx.symbol) return ASSET_MAP[tx.symbol]?.name ?? tx.symbol;
  return tx.method ?? "Cash";
}
