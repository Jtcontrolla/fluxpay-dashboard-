"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Layers, SearchX } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { Card, CardHeader } from "@/components/ui/Card";
import { AssetLogo, ChangePill, SearchInput, SortHeader, Pagination, EmptyState, Segmented } from "@/components/ui/primitives";
import { useTable } from "@/hooks/useMisc";
import { AssetDrawer } from "./AssetDrawer";
import { cn, formatPct, formatQty } from "@/lib/format";

const PAGE = 8;

export function HoldingsTable() {
  const { positions } = useApp();
  const money = useMoney();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [sel, setSel] = useState(null);
  const [open, setOpen] = useState(false);
  const cats = ["All", ...new Set(positions.map((p) => p.category))];
  const filtered = useMemo(
    () => positions.filter((p) => (cat === "All" || p.category === cat) && (!q || p.symbol.toLowerCase().includes(q.toLowerCase()) || p.name.toLowerCase().includes(q.toLowerCase()))),
    [positions, q, cat]
  );
  const t = useTable(filtered, { pageSize: PAGE, initialSort: { key: "value", dir: "desc" } });
  const openRow = (s) => {
    setSel(s);
    setOpen(true);
  };

  return (
    <Card className="p-5 sm:p-6">
      <CardHeader title="Holdings" subtitle={`${positions.length} positions · click a row for details`} icon={Layers} />
      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <SearchInput
          value={q}
          onChange={(v) => {
            setQ(v);
            t.setPage(1);
          }}
          placeholder="Search holdings"
          className="md:w-72"
        />
        <Segmented
          value={cat}
          onChange={(c) => {
            setCat(c);
            t.setPage(1);
          }}
          layoutId="hold-cat"
          options={cats}
          ariaLabel="Filter by category"
          className="max-w-full overflow-x-auto no-scrollbar"
        />
      </div>

      {t.total === 0 ? (
        <EmptyState icon={SearchX} title="No holdings match" description="Adjust the search or category filter." />
      ) : (
        <>
          {/* Desktop table */}
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="text-left text-xs">
                <tr className="border-b border-white/[0.07]">
                  <SortHeader label="Asset" sortKey="symbol" sort={t.sort} onSort={t.toggleSort} />
                  <SortHeader label="Quantity" sortKey="qty" sort={t.sort} onSort={t.toggleSort} align="right" />
                  <SortHeader label="Avg. price" sortKey="avgCost" sort={t.sort} onSort={t.toggleSort} align="right" />
                  <SortHeader label="Price" sortKey="price" sort={t.sort} onSort={t.toggleSort} align="right" />
                  <SortHeader label="Market value" sortKey="value" sort={t.sort} onSort={t.toggleSort} align="right" />
                  <SortHeader label="Total return" sortKey="pl" sort={t.sort} onSort={t.toggleSort} align="right" />
                  <SortHeader label="Allocation" sortKey="allocation" sort={t.sort} onSort={t.toggleSort} align="right" />
                </tr>
              </thead>
              <tbody>
                {t.rows.map((p, i) => (
                  <motion.tr
                    key={p.symbol + t.page + (t.sort?.key ?? "") + (t.sort?.dir ?? "")}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: i * 0.035, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => openRow(p.symbol)}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), openRow(p.symbol))}
                    tabIndex={0}
                    className="group cursor-pointer border-b border-white/[0.04] outline-none transition-colors hover:bg-white/[0.035] focus-visible:bg-white/[0.05]"
                  >
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <AssetLogo asset={p} size={34} />
                        <div className="min-w-0">
                          <p className="font-medium text-fg transition-colors group-hover:text-accent">{p.symbol}</p>
                          <p className="truncate text-xs text-muted">{p.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="tnum px-3 py-3 text-right text-fg-2">{formatQty(p.qty)}</td>
                    <td className="tnum px-3 py-3 text-right text-fg-2">{money(p.avgCost)}</td>
                    <td className="px-3 py-3 text-right">
                      <span className="tnum block text-fg">{money(p.price, { public: true })}</span>
                      <ChangePill value={p.dayChangePct} showIcon={false} className="mt-0.5" />
                    </td>
                    <td className="tnum px-3 py-3 text-right font-medium text-fg">{money(p.value)}</td>
                    <td className="px-3 py-3 text-right">
                      <span className={cn("tnum block", p.pl >= 0 ? "text-pos" : "text-neg")}>{money(p.pl, { sign: true })}</span>
                      <span className={cn("tnum text-xs", p.plPct >= 0 ? "text-pos/80" : "text-neg/80")}>{formatPct(p.plPct)}</span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/[0.07]">
                          <div className="h-full rounded-full" style={{ width: `${Math.min(100, p.allocation * 3)}%`, background: p.tint }} />
                        </div>
                        <span className="tnum w-12 text-right text-fg-2">{p.allocation.toFixed(1)}%</span>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="mt-4 space-y-2 md:hidden">
            {t.rows.map((p) => (
              <li key={p.symbol}>
                <button type="button" onClick={() => openRow(p.symbol)} className="flex w-full items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3 text-left active:scale-[0.99]">
                  <AssetLogo asset={p} size={38} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-fg">{p.symbol}</p>
                    <p className="tnum text-xs text-muted">
                      {formatQty(p.qty)} · {p.allocation.toFixed(1)}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="tnum text-sm font-medium text-fg">{money(p.value)}</p>
                    <p className={cn("tnum text-xs", p.pl >= 0 ? "text-pos" : "text-neg")}>
                      {money(p.pl, { sign: true })} · {formatPct(p.plPct)}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-5">
            <Pagination page={t.page} pages={t.pages} onChange={t.setPage} total={t.total} pageSize={PAGE} />
          </div>
        </>
      )}
      <AssetDrawer symbol={sel} open={open} onClose={() => setOpen(false)} />
    </Card>
  );
}
