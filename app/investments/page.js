"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { SearchX, Compass } from "lucide-react";
import { PageHeader } from "@/components/ui/Card";
import { SearchInput, Segmented, Select, EmptyState, DemoTag } from "@/components/ui/primitives";
import { InvestmentCard } from "@/components/investments/InvestmentCard";
import { ASSETS, CATEGORIES, CATEGORY_META } from "@/data/assets";
import { assetChange, assetDaily, HISTORY_DAYS } from "@/lib/series";
import { cn } from "@/lib/format";

const SORTS = [
  { value: "popular", label: "Featured" },
  { value: "gainers", label: "Top gainers (24h)" },
  { value: "losers", label: "Top losers (24h)" },
  { value: "1y", label: "Best 1Y return" },
  { value: "risk", label: "Lowest volatility" },
];

export default function InvestmentsPage() {
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("popular");
  const list = useMemo(() => {
    let l = ASSETS.filter((a) => (cat === "All" || a.category === cat) && (!q || a.symbol.toLowerCase().includes(q.toLowerCase()) || a.name.toLowerCase().includes(q.toLowerCase())));
    const r1y = (a) => {
      const d = assetDaily(a);
      return d[HISTORY_DAYS - 1] / d[HISTORY_DAYS - 366];
    };
    if (sort === "gainers") l = [...l].sort((a, b) => assetChange(b).pct - assetChange(a).pct);
    if (sort === "losers") l = [...l].sort((a, b) => assetChange(a).pct - assetChange(b).pct);
    if (sort === "1y") l = [...l].sort((a, b) => r1y(b) - r1y(a));
    if (sort === "risk") l = [...l].sort((a, b) => a.vol - b.vol);
    return l;
  }, [cat, q, sort]);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Investments" title="Discover what’s next." description="Explore assets across six categories. Prices and performance are demonstration data; investing is simulated." actions={<DemoTag>Simulated investing</DemoTag>} />

      <div data-reveal className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {CATEGORIES.map((c) => {
          const n = ASSETS.filter((a) => a.category === c).length;
          const active = cat === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => setCat(active ? "All" : c)}
              aria-pressed={active}
              className={cn("glass card group relative overflow-hidden p-4 text-left transition-all duration-300 hover:-translate-y-0.5", active && "!border-[rgba(var(--accent-rgb),0.55)]")}
            >
              <span className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-25 blur-2xl transition-opacity group-hover:opacity-50" style={{ background: CATEGORY_META[c].color }} />
              <span className="relative block h-1.5 w-6 rounded-full" style={{ background: CATEGORY_META[c].color }} />
              <span className="relative mt-3 block text-sm font-medium text-fg">{c}</span>
              <span className="relative block text-xs text-muted">{n} assets · {CATEGORY_META[c].risk} risk</span>
            </button>
          );
        })}
      </div>

      <div data-reveal className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput value={q} onChange={setQ} placeholder="Search by name or symbol" className="lg:w-80" />
        <Segmented value={cat} onChange={setCat} layoutId="inv-cat" options={["All", ...CATEGORIES]} ariaLabel="Category" className="max-w-full overflow-x-auto no-scrollbar" />
        <Select value={sort} onChange={setSort} options={SORTS} size="sm" className="lg:ml-auto lg:w-52" label={null} />
      </div>

      <LayoutGroup>
        <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {list.map((a, i) => (
              <motion.div key={a.symbol} layout initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: Math.min(i, 12) * 0.03 } }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                <InvestmentCard asset={a} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>
      {!list.length && <EmptyState icon={SearchX} title="No assets found" description="Try another search or category." />}
      <p className="flex items-center gap-2 text-xs text-muted">
        <Compass size={13} /> Asset tiles use symbol monograms. Nothing on this page is a recommendation to buy or sell.
      </p>
    </div>
  );
}
