"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Plus, X, ArrowUpDown, StarOff } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { useUI } from "@/components/providers/UIProvider";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Popover } from "@/components/ui/Popover";
import { AssetLogo, ChangePill, SearchInput, Segmented, EmptyState } from "@/components/ui/primitives";
import { Sparkline } from "@/components/charts/Sparkline";
import { ASSETS, ASSET_MAP } from "@/data/assets";
import { assetChange, assetDaily, sparkFrom } from "@/lib/series";
import { cn } from "@/lib/format";

function AddAssetPopover() {
  const { state, dispatch } = useApp();
  const { toast } = useUI();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const options = ASSETS.filter((a) => !state.watchlist.includes(a.symbol)).filter((a) => !q || a.symbol.toLowerCase().includes(q.toLowerCase()) || a.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Popover
      open={open}
      onClose={() => setOpen(false)}
      width="w-[min(20rem,calc(100vw-2rem))]"
      trigger={
        <Button size="sm" variant="outline" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <Plus size={14} /> Add
        </Button>
      }
    >
      <div className="p-3">
        <SearchInput value={q} onChange={setQ} placeholder="Find an asset to watch" />
        <ul data-lenis-prevent className="mt-2 max-h-72 overflow-y-auto">
          {options.map((a) => (
            <li key={a.symbol}>
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: "watch/add", symbol: a.symbol });
                  toast({ title: `${a.symbol} added to watchlist`, duration: 2200 });
                }}
                className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left text-sm transition-colors hover:bg-white/[0.06]"
              >
                <AssetLogo asset={a} size={28} />
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-medium text-fg">{a.symbol}</span> <span className="text-muted">{a.name}</span>
                </span>
                <Plus size={14} className="text-muted" />
              </button>
            </li>
          ))}
          {!options.length && <li className="px-2 py-6 text-center text-xs text-muted">{q ? "No matches" : "Everything is already on your watchlist"}</li>}
        </ul>
      </div>
    </Popover>
  );
}

export function WatchlistRows({ symbols, onRemove, dense = false }) {
  const router = useRouter();
  const money = useMoney();
  return (
    <ul className="space-y-1">
      <AnimatePresence initial={false}>
        {symbols.map((s) => {
          const a = ASSET_MAP[s];
          const ch = assetChange(a);
          return (
            <motion.li key={s} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -30, height: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="group relative">
              <button
                type="button"
                onClick={() => router.push(`/investments/${s}`)}
                className={cn("flex w-full items-center gap-3 rounded-2xl px-2.5 text-left transition-colors hover:bg-white/[0.05]", dense ? "py-2" : "py-2.5")}
              >
                <AssetLogo asset={a} size={dense ? 34 : 38} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-fg">{s}</span>
                  <span className="block truncate text-xs text-muted">{a.name}</span>
                </span>
                <span className="hidden w-24 shrink-0 sm:block md:w-28">
                  <Sparkline data={sparkFrom(assetDaily(a), 30)} height={30} positive={ch.pct >= 0} />
                </span>
                <span className="w-24 shrink-0 text-right sm:w-28">
                  <span className="tnum block text-sm font-medium text-fg">{money(a.price, { public: true })}</span>
                  <ChangePill value={ch.pct} className="mt-0.5" />
                </span>
              </button>
              {onRemove && (
                <button
                  type="button"
                  aria-label={`Remove ${s} from watchlist`}
                  onClick={() => onRemove(s)}
                  className="absolute -left-1 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full border border-white/10 bg-elev text-muted opacity-0 shadow-lg transition-all hover:text-neg focus:opacity-100 group-hover:opacity-100"
                >
                  <X size={12} />
                </button>
              )}
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}

export function useWatchlistView() {
  const { state } = useApp();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("default");
  const symbols = useMemo(() => {
    let list = state.watchlist.filter((s) => ASSET_MAP[s]);
    if (q) list = list.filter((s) => s.toLowerCase().includes(q.toLowerCase()) || ASSET_MAP[s].name.toLowerCase().includes(q.toLowerCase()));
    if (sort !== "default") list = [...list].sort((a, b) => (assetChange(ASSET_MAP[b]).pct - assetChange(ASSET_MAP[a]).pct) * (sort === "gainers" ? 1 : -1));
    return list;
  }, [state.watchlist, q, sort]);
  return { q, setQ, sort, setSort, symbols, count: state.watchlist.length };
}

export function WatchlistCard({ limit }) {
  const { dispatch } = useApp();
  const { toast } = useUI();
  const v = useWatchlistView();
  const shown = limit ? v.symbols.slice(0, limit) : v.symbols;
  const remove = (s) => {
    dispatch({ type: "watch/remove", symbol: s });
    toast({ title: `${s} removed`, tone: "info", duration: 2200 });
  };
  return (
    <Card className="flex h-full flex-col p-5 sm:p-6">
      <CardHeader title="Market watchlist" subtitle={`${v.count} assets · demonstration prices`} icon={Star} action={<AddAssetPopover />} />
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <SearchInput value={v.q} onChange={v.setQ} placeholder="Search watchlist" className="flex-1" />
        <Segmented
          value={v.sort}
          onChange={v.setSort}
          layoutId="wl-sort"
          ariaLabel="Sort watchlist"
          options={[
            { id: "default", label: "Default" },
            { id: "gainers", label: "Gainers", icon: ArrowUpDown },
            { id: "losers", label: "Losers" },
          ]}
        />
      </div>
      <div className="mt-3 flex-1">
        {shown.length ? (
          <WatchlistRows symbols={shown} onRemove={remove} />
        ) : (
          <EmptyState icon={StarOff} title={v.q ? "No matching assets" : "Your watchlist is empty"} description={v.q ? "Try a different symbol or name." : "Add assets to follow their demonstration prices."} />
        )}
      </div>
    </Card>
  );
}

export { AddAssetPopover };
