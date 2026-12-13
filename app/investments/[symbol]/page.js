"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Star, ShieldAlert, BarChart3, Info, Scale, Layers, SearchX } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { useUI } from "@/components/providers/UIProvider";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button, Magnetic } from "@/components/ui/Button";
import { AssetLogo, ChangePill, Badge, Segmented, Stat, DemoTag, EmptyState, Progress } from "@/components/ui/primitives";
import { PerformanceChart } from "@/components/charts/PerformanceChart";
import { MultiLineChart } from "@/components/charts/Charts";
import { Sparkline } from "@/components/charts/Sparkline";
import { useAssetRange } from "@/hooks/usePortfolioData";
import { ASSETS, ASSET_MAP } from "@/data/assets";
import { assetChange, assetDaily, RANGES, HISTORY_DAYS, dailyReturns, stdev, maxDrawdown, dateForIndex } from "@/lib/series";
import { cn, formatPct, formatNumber, formatQty } from "@/lib/format";

function riskScore(asset) {
  const v = asset.vol * Math.sqrt(252) * 100;
  return Math.min(100, Math.round(v * 1.6));
}

export default function AssetPage() {
  const { symbol: raw } = useParams();
  const symbol = String(raw).toUpperCase();
  const asset = ASSET_MAP[symbol];
  const { state, dispatch, positions } = useApp();
  const money = useMoney();
  const { openModal, toast } = useUI();
  const [rangeId, setRangeId] = useState("3M");
  const { points, summary } = useAssetRange(symbol, rangeId);

  const stats = useMemo(() => {
    if (!asset) return null;
    const d = assetDaily(asset);
    const y = d.slice(HISTORY_DAYS - 366);
    const vol = stdev(dailyReturns(y)) * Math.sqrt(252);
    let hi = -Infinity;
    let lo = Infinity;
    y.forEach((v) => {
      hi = Math.max(hi, v);
      lo = Math.min(lo, v);
    });
    return {
      r1y: (d[HISTORY_DAYS - 1] / d[HISTORY_DAYS - 366] - 1) * 100,
      r3y: (d[HISTORY_DAYS - 1] / d[0] - 1) * 100,
      vol,
      dd: maxDrawdown(y).pct,
      hi,
      lo,
    };
  }, [asset]);

  const compare = useMemo(() => {
    if (!asset) return [];
    const bench = ASSET_MAP.VOO;
    const a = assetDaily(asset);
    const b = assetDaily(bench);
    const start = HISTORY_DAYS - 366;
    const out = [];
    for (let i = start; i < HISTORY_DAYS; i += 3) out.push({ ts: dateForIndex(i).getTime(), asset: (a[i] / a[start] - 1) * 100, bench: (b[i] / b[start] - 1) * 100 });
    return out;
  }, [asset]);

  if (!asset)
    return (
      <Card className="mt-10 p-8">
        <EmptyState
          icon={SearchX}
          title={`No asset called “${symbol}”`}
          description="It may not be part of the FluxP demonstration universe."
          action={
            <Link href="/investments" className="text-sm text-accent">
              Browse investments
            </Link>
          }
        />
      </Card>
    );

  const ch = assetChange(asset);
  const pos = positions.find((p) => p.symbol === symbol);
  const watched = state.watchlist.includes(symbol);
  const related = ASSETS.filter((x) => x.category === asset.category && x.symbol !== symbol).slice(0, 4);
  const risk = riskScore(asset);

  return (
    <div className="space-y-5 lg:space-y-6">
      <Link href="/investments" className="inline-flex items-center gap-1.5 text-sm text-fg-2 transition-colors hover:text-fg">
        <ArrowLeft size={15} /> Investments
      </Link>

      <section data-reveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="flex items-center gap-4">
          <AssetLogo asset={asset} size={60} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">{asset.name}</h1>
              <Badge>{asset.symbol}</Badge>
              <Badge tone="accent">{asset.category}</Badge>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span className="tnum text-3xl font-semibold tracking-[-0.03em]">{money(asset.price, { public: true })}</span>
              <ChangePill value={ch.pct} size="md" />
              <span className={cn("tnum text-sm", ch.abs >= 0 ? "text-pos" : "text-neg")}>{money(ch.abs, { sign: true, public: true })} today</span>
              <DemoTag>Demo price</DemoTag>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="lg"
            aria-pressed={watched}
            onClick={() => {
              dispatch({ type: watched ? "watch/remove" : "watch/add", symbol });
              toast({ title: watched ? "Removed from watchlist" : "Added to watchlist", duration: 2000 });
            }}
          >
            <Star size={17} className={cn(watched && "fill-accent text-accent")} /> {watched ? "Watching" : "Watchlist"}
          </Button>
          <Magnetic>
            <Button variant="primary" size="lg" className="px-8" onClick={() => openModal("trade", { symbol, side: "buy" })}>
              Invest
            </Button>
          </Magnetic>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-12">
        <Card className="p-5 sm:p-6 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted">Price performance</p>
              <p className="tnum mt-1 text-lg font-semibold">
                {money(summary.abs, { sign: true, public: true })} <ChangePill value={summary.pct} className="ml-1 align-middle" />
              </p>
            </div>
            <Segmented value={rangeId} onChange={setRangeId} layoutId="asset-range" options={RANGES.map((r) => ({ id: r.id, label: r.label }))} ariaLabel="Range" className="max-w-full overflow-x-auto no-scrollbar" />
          </div>
          <div className="mt-4">
            <PerformanceChart key={rangeId} data={points} rangeId={rangeId} money={(v, o) => money(v, { public: true, ...o })} locale={state.settings.locale} height={340} color={summary.pct >= 0 ? undefined : "#FF687C"} valueLabel="Price" />
          </div>
        </Card>

        <div className="flex flex-col gap-5 lg:gap-6 xl:col-span-4">
          <Card className="p-5 sm:p-6">
            <CardHeader title="Your position" icon={Layers} subtitle={pos ? "Demo holding" : "Not held"} />
            {pos ? (
              <>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <Stat label="Quantity" value={formatQty(pos.qty)} />
                  <Stat label="Market value" value={money(pos.value)} />
                  <Stat label="Avg. price" value={money(pos.avgCost)} />
                  <Stat label="Return" value={<span className={pos.pl >= 0 ? "text-pos" : "text-neg"}>{formatPct(pos.plPct)}</span>} sub={<span className="text-muted">{money(pos.pl, { sign: true })}</span>} />
                </div>
                <div className="mt-4 flex gap-2">
                  <Button className="flex-1" variant="secondary" onClick={() => openModal("trade", { symbol, side: "buy" })}>
                    Buy more
                  </Button>
                  <Button className="flex-1" variant="ghost" onClick={() => openModal("trade", { symbol, side: "sell" })}>
                    Sell
                  </Button>
                </div>
              </>
            ) : (
              <p className="mt-4 text-sm text-fg-2">You don’t hold {symbol} yet. Use “Invest” to place a simulated order with your demo balance.</p>
            )}
          </Card>
          <Card className="flex-1 p-5 sm:p-6">
            <CardHeader title="Risk information" icon={ShieldAlert} subtitle={`${asset.risk} risk category`} />
            <div className="mt-4">
              <div className="mb-2 flex justify-between text-xs">
                <span className="text-muted">Volatility score</span>
                <span className="tnum text-fg">{risk}/100</span>
              </div>
              <Progress value={risk} tone={risk > 60 ? "neg" : risk > 35 ? "warn" : "pos"} label="Volatility score" />
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-4">
              <Stat label="Annual volatility" value={formatPct(stats.vol, { sign: false, decimals: 1 })} />
              <Stat label="Max drawdown (1Y)" value={<span className="text-neg">{formatPct(stats.dd, { decimals: 1 })}</span>} />
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-muted">Volatility and drawdown are calculated from simulated price history. Past performance, real or simulated, does not indicate future results.</p>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-12">
        <Card className="p-5 sm:p-6 xl:col-span-5">
          <CardHeader title="Key statistics" icon={BarChart3} />
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5">
            <Stat label="52-week high" value={money(stats.hi, { public: true })} />
            <Stat label="52-week low" value={money(stats.lo, { public: true })} />
            <Stat label="1Y return" value={<span className={stats.r1y >= 0 ? "text-pos" : "text-neg"}>{formatPct(stats.r1y)}</span>} />
            <Stat label="3Y return" value={<span className={stats.r3y >= 0 ? "text-pos" : "text-neg"}>{formatPct(stats.r3y)}</span>} />
            <Stat label="Market cap" value={asset.marketCap ? `$${formatNumber(asset.marketCap, { compact: true })}` : "—"} />
            <Stat label={asset.expenseRatio != null ? "Expense ratio" : "P/E ratio"} value={asset.expenseRatio != null ? `${asset.expenseRatio}%` : asset.peRatio ?? "—"} />
            <Stat label="Dividend yield" value={asset.dividendYield != null ? `${asset.dividendYield}%` : "—"} />
            <Stat label="Exchange" value={asset.exchange} />
          </dl>
        </Card>
        <Card className="p-5 sm:p-6 xl:col-span-7">
          <CardHeader title="Compared with benchmark" subtitle="12-month return vs. VOO (S&P 500 ETF), simulated" icon={Scale} />
          <div className="mt-4">
            <MultiLineChart
              data={compare}
              height={260}
              series={[
                { key: "asset", label: asset.symbol, width: 2.2 },
                { key: "bench", label: "VOO", color: "#8A8B99", dashed: true },
              ]}
              xFormat={(ts) => new Date(ts).toLocaleDateString(state.settings.locale, { month: "short" })}
            />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-12">
        <Card className="p-5 sm:p-6 xl:col-span-5">
          <CardHeader title="Investment information" icon={Info} />
          <p className="mt-4 text-sm leading-relaxed text-fg-2">{asset.description}</p>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Sector</dt>
              <dd>{asset.sector}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Trading</dt>
              <dd>{asset.category === "Crypto" ? "24/7 (simulated)" : "Market hours (simulated)"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Fractional orders</dt>
              <dd>Supported in demo</dd>
            </div>
          </dl>
        </Card>
        <Card className="p-5 sm:p-6 xl:col-span-7">
          <CardHeader title="Related assets" subtitle={`More in ${asset.category}`} icon={Layers} />
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {related.map((r) => {
              const rc = assetChange(r);
              return (
                <Link key={r.symbol} href={`/investments/${r.symbol}`} className="group flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3 transition-all hover:-translate-y-0.5 hover:border-white/15">
                  <AssetLogo asset={r} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-fg group-hover:text-accent">{r.symbol}</p>
                    <p className="truncate text-xs text-muted">{r.name}</p>
                  </div>
                  <div className="w-16">
                    <Sparkline data={assetDaily(r).slice(HISTORY_DAYS - 30)} height={26} />
                  </div>
                  <ChangePill value={rc.pct} />
                </Link>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
