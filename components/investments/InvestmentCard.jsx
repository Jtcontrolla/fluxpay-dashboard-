"use client";

import Link from "next/link";
import { ArrowUpRight, Star, Info } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { useUI } from "@/components/providers/UIProvider";
import { FlipCard, FlipBackButton } from "@/components/ui/FlipCard";
import { AssetLogo, ChangePill, Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/Button";
import { Sparkline } from "@/components/charts/Sparkline";
import { assetChange, assetDaily, HISTORY_DAYS } from "@/lib/series";
import { cn, formatPct, formatNumber } from "@/lib/format";

const RISK_TONE = { Low: "pos", "Low–Moderate": "pos", Moderate: "accent", High: "warn", "Very high": "neg", "Very low": "pos" };

export function InvestmentCard({ asset }) {
  const { state, dispatch } = useApp();
  const money = useMoney();
  const { toast, openModal } = useUI();
  const ch = assetChange(asset);
  const d = assetDaily(asset);
  const spark = d.slice(HISTORY_DAYS - 90).filter((_, i) => i % 2 === 0);
  const r1y = (d[HISTORY_DAYS - 1] / d[HISTORY_DAYS - 366] - 1) * 100;
  const r3m = (d[HISTORY_DAYS - 1] / d[HISTORY_DAYS - 91] - 1) * 100;
  const watched = state.watchlist.includes(asset.symbol);
  const toggleWatch = () => {
    dispatch({ type: watched ? "watch/remove" : "watch/add", symbol: asset.symbol });
    toast({ title: watched ? `${asset.symbol} removed from watchlist` : `${asset.symbol} added to watchlist`, duration: 2000 });
  };
  return (
    <FlipCard
      reveal={false}
      className="h-[268px]"
      label={`${asset.symbol} key statistics`}
      front={({ flip }) => (
        <div className="glass card card-hover glow-border relative flex h-full flex-col overflow-hidden p-5">
          <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-30 blur-3xl" style={{ background: asset.tint }} />
          <div className="relative flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-3">
              <AssetLogo asset={asset} size={42} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-fg">{asset.symbol}</p>
                <p className="truncate text-xs text-muted">{asset.name}</p>
              </div>
            </div>
            <div className="flex gap-0.5">
              <button type="button" onClick={toggleWatch} aria-pressed={watched} aria-label={watched ? `Unwatch ${asset.symbol}` : `Watch ${asset.symbol}`} className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-all hover:bg-white/[0.06] hover:text-fg active:scale-90">
                <Star size={15} className={cn("transition-all", watched && "scale-110 fill-accent text-accent")} />
              </button>
              <button type="button" onClick={flip} aria-label={`Show ${asset.symbol} statistics`} className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-white/[0.06] hover:text-fg">
                <Info size={15} />
              </button>
            </div>
          </div>
          <div className="relative mt-4 flex items-end justify-between">
            <div>
              <p className="tnum text-xl font-semibold tracking-[-0.02em]">{money(asset.price, { public: true })}</p>
              <ChangePill value={ch.pct} className="mt-1" />
            </div>
            <Badge tone={RISK_TONE[asset.risk] ?? "flat"}>{asset.risk} risk</Badge>
          </div>
          <div className="relative mt-3 flex-1">
            <Sparkline data={spark} height={56} />
          </div>
          <div className="relative mt-2 flex items-center justify-between">
            <span className="text-xs text-muted">
              3M <span className={r3m >= 0 ? "text-pos" : "text-neg"}>{formatPct(r3m)}</span>
            </span>
            <Link href={`/investments/${asset.symbol}`} className="group/l inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-fg">
              View details <ArrowUpRight size={13} className="transition-transform group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5" />
            </Link>
          </div>
        </div>
      )}
      back={({ unflip }) => (
        <div className="glass-strong card relative flex h-full flex-col overflow-hidden p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">{asset.symbol} · key statistics</p>
            <FlipBackButton onClick={unflip} />
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
            {[
              ["Category", asset.category],
              ["Exchange", asset.exchange],
              ["1Y return", <span key="1" className={r1y >= 0 ? "text-pos" : "text-neg"}>{formatPct(r1y)}</span>],
              ["Volatility", `${(asset.vol * Math.sqrt(252) * 100).toFixed(1)}%`],
              ["Market cap", asset.marketCap ? `$${formatNumber(asset.marketCap, { compact: true })}` : "—"],
              [asset.expenseRatio != null ? "Expense ratio" : "P/E", asset.expenseRatio != null ? `${asset.expenseRatio}%` : asset.peRatio ?? "—"],
              ["Dividend yield", asset.dividendYield != null ? `${asset.dividendYield}%` : "—"],
              ["Risk", asset.risk],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted">{k}</dt>
                <dd className="tnum mt-0.5 text-fg">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-auto flex gap-2 pt-3">
            <Button size="sm" variant="primary" className="flex-1" onClick={() => openModal("trade", { symbol: asset.symbol, side: "buy" })}>
              Invest
            </Button>
            <Link href={`/investments/${asset.symbol}`} className="inline-flex h-8 flex-1 items-center justify-center rounded-[10px] border border-white/10 bg-white/[0.06] text-[13px] font-medium text-fg hover:bg-white/[0.1]">
              Details
            </Link>
          </div>
        </div>
      )}
    />
  );
}
