"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal, Download, ArrowDownLeft, ArrowUpRight, ShoppingCart, BadgeDollarSign, Banknote, SearchX, RotateCcw, Info } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { useUI } from "@/components/providers/UIProvider";
import { PageHeader, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SearchInput, Segmented, Select, Input, SortHeader, Pagination, StatusPill, EmptyState, Badge } from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/StatCard";
import { TxIcon, txTitle, txSubtitle } from "@/components/transactions/TxRow";
import { TxDetailModal } from "@/components/transactions/TxDetailModal";
import { useTable, useDebounced } from "@/hooks/useMisc";
import { TX_TYPES, describeTx } from "@/data/transactions";
import { buildReportCSV, downloadText } from "@/lib/reports";
import { cn, formatDate, formatQty } from "@/lib/format";

const DATE_PRESETS = [
  { value: "all", label: "All time" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
  { value: "365", label: "Last 12 months" },
  { value: "custom", label: "Custom range" },
];
const PAGE = 12;

export default function TransactionsPage() {
  const app = useApp();
  const { transactions, state } = app;
  const money = useMoney();
  const { toast } = useUI();
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 150);
  const [type, setType] = useState("All");
  const [status, setStatus] = useState("All");
  const [datePreset, setDatePreset] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [minAmt, setMinAmt] = useState("");
  const [maxAmt, setMaxAmt] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [sel, setSel] = useState(null);
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const now = Date.now();
    let since = -Infinity;
    let until = Infinity;
    if (datePreset !== "all" && datePreset !== "custom") since = now - Number(datePreset) * 864e5;
    if (datePreset === "custom") {
      if (from) since = new Date(from).getTime();
      if (to) until = new Date(to).getTime() + 864e5 - 1;
    }
    const lo = minAmt === "" ? -Infinity : Number(minAmt);
    const hi = maxAmt === "" ? Infinity : Number(maxAmt);
    const query = dq.trim().toLowerCase();
    return transactions.filter(
      (t) =>
        (type === "All" || t.type === type) &&
        (status === "All" || t.status === status) &&
        t.date >= since &&
        t.date <= until &&
        Math.abs(t.amount) >= lo &&
        Math.abs(t.amount) <= hi &&
        (!query || t.id.toLowerCase().includes(query) || (t.symbol ?? "").toLowerCase().includes(query) || t.type.toLowerCase().includes(query) || describeTx(t).toLowerCase().includes(query))
    );
  }, [transactions, type, status, datePreset, from, to, minAmt, maxAmt, dq]);

  const t = useTable(filtered, { pageSize: PAGE, initialSort: { key: "date", dir: "desc" } });
  const totals = useMemo(() => {
    const c = filtered.filter((x) => x.status === "Completed");
    const sum = (ty) => c.filter((x) => x.type === ty).reduce((s, x) => s + Math.abs(x.amount), 0);
    return { Deposit: sum("Deposit"), Withdrawal: sum("Withdrawal"), Buy: sum("Buy"), Sell: sum("Sell"), Dividend: sum("Dividend") };
  }, [filtered]);
  const activeFilters = [status !== "All", datePreset !== "all", minAmt !== "", maxAmt !== ""].filter(Boolean).length;
  const reset = () => {
    setType("All");
    setStatus("All");
    setDatePreset("all");
    setFrom("");
    setTo("");
    setMinAmt("");
    setMaxAmt("");
    setQ("");
    t.setPage(1);
  };
  const exportCsv = () => {
    const csv = buildReportCSV({ type: "Transactions", period: "ALL" }, { ...app, transactions: filtered });
    downloadText("fluxp-transactions.csv", csv);
    toast({ title: "Exported transactions", description: `${filtered.length} simulated records` });
  };
  const openTx = (tx) => {
    setSel(tx);
    setOpen(true);
  };

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        eyebrow="Transactions"
        title="Every movement, accounted for."
        description="Search, filter and inspect your activity. All records are simulated demonstration data — no real funds have moved."
        actions={
          <Button variant="secondary" onClick={exportCsv}>
            <Download size={16} /> Export CSV
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <StatCard label="Deposits" icon={ArrowDownLeft} value={totals.Deposit} format={(v) => money(v)} />
        <StatCard label="Withdrawals" icon={ArrowUpRight} value={totals.Withdrawal} format={(v) => money(v)} />
        <StatCard label="Buys" icon={ShoppingCart} value={totals.Buy} format={(v) => money(v)} />
        <StatCard label="Sells" icon={BadgeDollarSign} value={totals.Sell} format={(v) => money(v)} />
        <StatCard className="col-span-2 lg:col-span-1" label="Dividends" icon={Banknote} value={totals.Dividend} format={(v) => money(v)} />
      </div>

      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <SearchInput
            value={q}
            onChange={(v) => {
              setQ(v);
              t.setPage(1);
            }}
            placeholder="Search by reference, asset or type"
            className="xl:w-80"
          />
          <Segmented
            value={type}
            onChange={(v) => {
              setType(v);
              t.setPage(1);
            }}
            layoutId="tx-type"
            options={["All", ...TX_TYPES]}
            ariaLabel="Transaction type"
            className="max-w-full overflow-x-auto no-scrollbar"
          />
          <div className="flex gap-2 xl:ml-auto">
            <Button variant={showFilters ? "outline" : "secondary"} size="md" onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters}>
              <SlidersHorizontal size={15} /> Filters
              {activeFilters > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-black">{activeFilters}</span>}
            </Button>
            <Button variant="ghost" onClick={reset} aria-label="Reset filters">
              <RotateCcw size={15} />
            </Button>
          </div>
        </div>
        <AnimatePresence initial={false}>
          {showFilters && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
              <div className="grid gap-3 pt-4 sm:grid-cols-2 xl:grid-cols-5">
                <Select label="Status" value={status} onChange={(v) => { setStatus(v); t.setPage(1); }} options={["All", "Completed", "Pending", "Failed"]} />
                <Select label="Date" value={datePreset} onChange={(v) => { setDatePreset(v); t.setPage(1); }} options={DATE_PRESETS} />
                {datePreset === "custom" ? (
                  <>
                    <Input label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
                    <Input label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
                  </>
                ) : (
                  <div className="hidden xl:col-span-2 xl:block" />
                )}
                <div className="grid grid-cols-2 gap-2 sm:col-span-2 xl:col-span-1">
                  <Input label="Min $" type="number" min="0" value={minAmt} onChange={(e) => { setMinAmt(e.target.value); t.setPage(1); }} placeholder="0" />
                  <Input label="Max $" type="number" min="0" value={maxAmt} onChange={(e) => { setMaxAmt(e.target.value); t.setPage(1); }} placeholder="Any" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {t.total === 0 ? (
          <EmptyState icon={SearchX} title="No transactions found" description="Try adjusting your filters or search." action={<Button size="sm" variant="secondary" onClick={reset}>Reset filters</Button>} />
        ) : (
          <>
            <div className="mt-5 hidden overflow-x-auto md:block">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="text-left text-xs">
                  <tr className="border-b border-white/[0.07]">
                    <SortHeader label="Transaction" sortKey="type" sort={t.sort} onSort={t.toggleSort} />
                    <SortHeader label="Date" sortKey="date" sort={t.sort} onSort={t.toggleSort} />
                    <th scope="col" className="px-3 py-3 font-medium text-muted">Reference</th>
                    <SortHeader label="Quantity" sortKey="qty" sort={t.sort} onSort={t.toggleSort} align="right" />
                    <SortHeader label="Amount" sortKey="amount" sort={t.sort} onSort={t.toggleSort} align="right" />
                    <SortHeader label="Status" sortKey="status" sort={t.sort} onSort={t.toggleSort} align="right" />
                  </tr>
                </thead>
                <tbody>
                  {t.rows.map((tx, i) => (
                    <motion.tr
                      key={tx.id + t.page}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.025 }}
                      tabIndex={0}
                      onClick={() => openTx(tx)}
                      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), openTx(tx))}
                      className="cursor-pointer border-b border-white/[0.04] outline-none transition-colors hover:bg-white/[0.035] focus-visible:bg-white/[0.05]"
                    >
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <TxIcon type={tx.type} size={34} />
                          <div>
                            <p className="font-medium text-fg">
                              {txTitle(tx)} {tx.userCreated && <Badge tone="accent" className="ml-1">This session</Badge>}
                            </p>
                            <p className="text-xs text-muted">{txSubtitle(tx)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="tnum px-3 py-3 text-fg-2">{formatDate(tx.date, state.settings.locale)}</td>
                      <td className="px-3 py-3 font-mono text-xs text-muted">{tx.id}</td>
                      <td className="tnum px-3 py-3 text-right text-fg-2">{tx.qty != null ? formatQty(tx.qty) : "—"}</td>
                      <td className={cn("tnum px-3 py-3 text-right font-medium", tx.amount >= 0 ? "text-pos" : "text-fg")}>{money(tx.amount, { sign: true })}</td>
                      <td className="px-3 py-3 text-right">
                        <StatusPill status={tx.status} />
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="mt-4 space-y-2 md:hidden">
              {t.rows.map((tx) => (
                <li key={tx.id}>
                  <button type="button" onClick={() => openTx(tx)} className="flex w-full items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3 text-left">
                    <TxIcon type={tx.type} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{txTitle(tx)}</span>
                      <span className="block text-xs text-muted">{formatDate(tx.date, state.settings.locale)}</span>
                    </span>
                    <span className="flex flex-col items-end gap-1">
                      <span className={cn("tnum text-sm font-medium", tx.amount >= 0 ? "text-pos" : "text-fg")}>{money(tx.amount, { sign: true })}</span>
                      <StatusPill status={tx.status} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-5">
              <Pagination page={t.page} pages={t.pages} onChange={t.setPage} total={t.total} pageSize={PAGE} />
            </div>
          </>
        )}
        <p className="mt-4 flex items-center gap-2 text-xs text-muted">
          <Info size={13} /> Simulated records for demonstration. They are not statements and carry no financial or tax meaning.
        </p>
      </Card>
      <TxDetailModal tx={sel} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
