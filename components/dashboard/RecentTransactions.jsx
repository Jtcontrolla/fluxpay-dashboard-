"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, ArrowRight } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { Card, CardHeader } from "@/components/ui/Card";
import { StatusPill, Segmented } from "@/components/ui/primitives";
import { TxIcon, txTitle, txSubtitle } from "@/components/transactions/TxRow";
import { TxDetailModal } from "@/components/transactions/TxDetailModal";
import { cn, formatDate } from "@/lib/format";

export function RecentTransactions() {
  const { transactions, state } = useApp();
  const money = useMoney();
  const [filter, setFilter] = useState("All");
  const [sel, setSel] = useState(null);
  const [open, setOpen] = useState(false);
  const list = transactions.filter((t) => filter === "All" || (filter === "Trades" ? t.type === "Buy" || t.type === "Sell" : t.type !== "Buy" && t.type !== "Sell")).slice(0, 6);
  return (
    <Card className="flex h-full flex-col p-5 sm:p-6">
      <CardHeader
        title="Recent transactions"
        subtitle="Simulated activity"
        icon={ArrowLeftRight}
        action={<Segmented value={filter} onChange={setFilter} layoutId="rt-filter" ariaLabel="Filter transactions" options={["All", "Trades", "Cash"]} />}
      />
      <ul className="mt-4 flex-1 divide-y divide-white/[0.05]">
        {list.map((tx) => (
          <li key={tx.id}>
            <button
              type="button"
              onClick={() => {
                setSel(tx);
                setOpen(true);
              }}
              className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-white/[0.04]"
            >
              <TxIcon type={tx.type} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-fg">{txTitle(tx)}</span>
                <span className="block truncate text-xs text-muted">
                  {txSubtitle(tx)} · {formatDate(tx.date, state.settings.locale, { month: "short", day: "numeric" })}
                </span>
              </span>
              <span className="flex flex-col items-end gap-1">
                <span className={cn("tnum text-sm font-medium", tx.amount >= 0 ? "text-pos" : "text-fg")}>{money(tx.amount, { sign: true })}</span>
                <StatusPill status={tx.status} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Link href="/transactions" className="group mt-3 inline-flex items-center gap-1.5 self-start rounded-lg text-sm text-accent transition-colors hover:text-fg">
        View all transactions <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
      </Link>
      <TxDetailModal tx={sel} open={open} onClose={() => setOpen(false)} />
    </Card>
  );
}
