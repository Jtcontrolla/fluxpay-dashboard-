"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Star } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { useUI } from "@/components/providers/UIProvider";
import { Drawer } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { AssetLogo, ChangePill, Segmented, Badge, Stat } from "@/components/ui/primitives";
import { PerformanceChart } from "@/components/charts/PerformanceChart";
import { useAssetRange } from "@/hooks/usePortfolioData";
import { ASSET_MAP } from "@/data/assets";
import { assetChange } from "@/lib/series";
import { cn, formatPct, formatQty } from "@/lib/format";

/** Slide-in quick view for a holding or asset. */
export function AssetDrawer({ symbol, open, onClose }) {
  const { state, dispatch, positions } = useApp();
  const money = useMoney();
  const { openModal, toast } = useUI();
  const router = useRouter();
  const [range, setRange] = useState("1M");
  const a = ASSET_MAP[symbol];
  const { points, summary } = useAssetRange(symbol ?? "AAPL", range);
  if (!a) return <Drawer open={false} onClose={onClose} />;
  const pos = positions.find((p) => p.symbol === symbol);
  const ch = assetChange(a);
  const watched = state.watchlist.includes(symbol);
  return (
    <Drawer open={open} onClose={onClose} title={`${a.symbol} · ${a.name}`} width="max-w-lg">
      <div className="space-y-5 p-5">
        <div className="flex items-center gap-3">
          <AssetLogo asset={a} size={48} />
          <div className="min-w-0 flex-1">
            <p className="tnum text-2xl font-semibold tracking-[-0.03em]">{money(a.price, { public: true })}</p>
            <div className="mt-1 flex items-center gap-2">
              <ChangePill value={ch.pct} />
              <span className="text-xs text-muted">24h · demo price</span>
            </div>
          </div>
          <Badge tone="flat">{a.category}</Badge>
        </div>
        <Segmented value={range} onChange={setRange} layoutId="drawer-range" options={["7D", "1M", "3M", "1Y"]} ariaLabel="Chart range" />
        <PerformanceChart key={range} data={points} rangeId={range} money={(v, o) => money(v, { public: true, ...o })} height={200} showYAxis={false} color={summary.pct >= 0 ? "#45D6A0" : "#FF687C"} valueLabel="Price" />
        {pos ? (
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
            <Stat label="Quantity" value={formatQty(pos.qty)} />
            <Stat label="Avg. purchase price" value={money(pos.avgCost)} />
            <Stat label="Market value" value={money(pos.value)} />
            <Stat label="Total return" value={<span className={pos.pl >= 0 ? "text-pos" : "text-neg"}>{money(pos.pl, { sign: true })}</span>} sub={<span className={pos.plPct >= 0 ? "text-pos" : "text-neg"}>{formatPct(pos.plPct)}</span>} />
            <Stat label="Allocation" value={formatPct(pos.allocation, { sign: false })} />
            <Stat label="Today" value={<span className={pos.dayChange >= 0 ? "text-pos" : "text-neg"}>{money(pos.dayChange, { sign: true })}</span>} />
          </div>
        ) : (
          <p className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 text-sm text-fg-2">You don’t hold {a.symbol} in your demo portfolio.</p>
        )}
        <p className="text-sm leading-relaxed text-fg-2">{a.description}</p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="primary" onClick={() => openModal("trade", { symbol, side: "buy" })}>
            {pos ? "Buy more" : "Invest"}
          </Button>
          <Button variant="secondary" disabled={!pos} onClick={() => openModal("trade", { symbol, side: "sell" })}>
            Sell
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              dispatch({ type: watched ? "watch/remove" : "watch/add", symbol });
              toast({ title: watched ? `${symbol} removed from watchlist` : `${symbol} added to watchlist`, duration: 2200 });
            }}
          >
            <Star size={15} className={cn(watched && "fill-accent text-accent")} /> {watched ? "Watching" : "Watch"}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              onClose();
              router.push(`/investments/${symbol}`);
            }}
          >
            <ExternalLink size={15} /> Full details
          </Button>
        </div>
      </div>
    </Drawer>
  );
}
