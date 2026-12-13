"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Globe2, Flame, TrendingUp, TrendingDown, Bitcoin, Grid3x3, SearchX } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { PageHeader, Card, CardHeader } from "@/components/ui/Card";
import { Drawer } from "@/components/ui/Modal";
import { SearchInput, Segmented, ChangePill, AssetLogo, EmptyState, DemoTag, Stat } from "@/components/ui/primitives";
import { Sparkline } from "@/components/charts/Sparkline";
import { PerformanceChart } from "@/components/charts/PerformanceChart";
import { BarSeries } from "@/components/charts/Charts";
import { ASSETS, MARKET_INDICES } from "@/data/assets";
import { dailySeries, intradaySeries, toRangePoints, rangeSummary, assetChange, assetDaily, HISTORY_DAYS } from "@/lib/series";
import { cn, formatNumber, formatPct } from "@/lib/format";

function indexData(m) {
  const d = dailySeries("idx:" + m.id, m.value, m.vol, m.drift);
  const prev = d[HISTORY_DAYS - 2];
  return { d, intraday: intradaySeries("idx:" + m.id, prev, m.value, m.vol), abs: m.value - prev, pct: (m.value / prev - 1) * 100 };
}

const fmtIdx = (v, m) => (m.id === "us10y" ? `${v.toFixed(3)}%` : formatNumber(v, { decimals: 2 }));

function MarketDrawer({ market, open, onClose }) {
  const { state } = useApp();
  const [range, setRange] = useState("3M");
  const data = useMemo(() => (market ? indexData(market) : null), [market]);
  const points = useMemo(() => (data ? toRangePoints(data.d, data.intraday, range) : []), [data, range]);
  if (!market) return <Drawer open={false} onClose={onClose} />;
  const s = rangeSummary(points);
  const y = data.d.slice(HISTORY_DAYS - 366);
  const f = (v) => fmtIdx(v, market);
  return (
    <Drawer open={open} onClose={onClose} title={market.name} width="max-w-xl">
      <div className="space-y-5 p-5">
        <div>
          <p className="tnum text-3xl font-semibold tracking-[-0.03em]">{f(market.value)}</p>
          <div className="mt-1 flex items-center gap-2">
            <ChangePill value={data.pct} size="md" />
            <span className={cn("tnum text-sm", data.abs >= 0 ? "text-pos" : "text-neg")}>
              {data.abs >= 0 ? "+" : "−"}
              {f(Math.abs(data.abs))} today
            </span>
            <DemoTag>Simulated</DemoTag>
          </div>
        </div>
        <Segmented value={range} onChange={setRange} layoutId="mk-range" options={["1D", "7D", "1M", "3M", "1Y", "ALL"]} ariaLabel="Range" />
        <PerformanceChart key={range} data={points} rangeId={range} money={(v) => f(v)} formatValue={f} locale={state.settings.locale} height={260} color={s.pct >= 0 ? undefined : "#FF687C"} valueLabel={market.name} />
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 sm:grid-cols-3">
          <Stat label="Period change" value={<span className={s.pct >= 0 ? "text-pos" : "text-neg"}>{formatPct(s.pct)}</span>} />
          <Stat label="Period high" value={f(s.high)} />
          <Stat label="Period low" value={f(s.low)} />
          <Stat label="52w high" value={f(Math.max(...y))} />
          <Stat label="52w low" value={f(Math.min(...y))} />
          <Stat label="Region" value={market.region} />
        </div>
        <p className="text-xs leading-relaxed text-muted">Historical values are simulated for demonstration and do not reflect the real {market.name}.</p>
      </div>
    </Drawer>
  );
}

export default function MarketsPage() {
  const money = useMoney();
  const [group, setGroup] = useState("All");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(null);
  const [open, setOpen] = useState(false);
  const groups = ["All", ...new Set(MARKET_INDICES.map((m) => m.group))];
  const markets = useMemo(() => MARKET_INDICES.map((m) => ({ ...m, ...indexData(m) })), []);
  const shown = markets.filter((m) => (group === "All" || m.group === group) && (!q || m.name.toLowerCase().includes(q.toLowerCase()) || m.region.toLowerCase().includes(q.toLowerCase())));

  const movers = useMemo(() => ASSETS.map((a) => ({ ...a, ch: assetChange(a) })).sort((a, b) => b.ch.pct - a.ch.pct), []);
  const gainers = movers.filter((a) => a.ch.pct > 0).slice(0, 5);
  const losers = [...movers].reverse().filter((a) => a.ch.pct < 0).slice(0, 5);
  const trending = useMemo(
    () =>
      ASSETS.map((a) => {
        const d = assetDaily(a);
        return { ...a, w: (d[HISTORY_DAYS - 1] / d[HISTORY_DAYS - 8] - 1) * 100 };
      })
        .sort((a, b) => Math.abs(b.w) - Math.abs(a.w))
        .slice(0, 8),
    []
  );
  const stocks = ASSETS.filter((a) => a.category === "Stocks").map((a) => ({ label: a.symbol, pct: assetChange(a).pct, tooltipTitle: a.name }));
  const crypto = ASSETS.filter((a) => a.category === "Crypto");
  const adv = movers.filter((a) => a.ch.pct > 0).length;
  const dec = movers.length - adv;

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader eyebrow="Markets" title="The market, at a glance." description="Indices, crypto, rates and movers. All values are simulated for demonstration — not live market data." actions={<DemoTag>Simulated market data</DemoTag>} />

      <div data-reveal className="flex flex-col gap-3 md:flex-row md:items-center">
        <SearchInput value={q} onChange={setQ} placeholder="Search markets or regions" className="md:w-72" />
        <Segmented value={group} onChange={setGroup} options={groups} layoutId="mk-group" ariaLabel="Market group" className="max-w-full overflow-x-auto no-scrollbar" />
      </div>

      <motion.div layout className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {shown.map((m, i) => (
            <motion.button
              layout
              key={m.id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, transition: { delay: i * 0.03 } }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => {
                setSel(m);
                setOpen(true);
              }}
              className="glass card card-hover glow-border relative overflow-hidden p-4 text-left"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-fg">{m.name}</p>
                  <p className="text-[11px] text-muted">
                    {m.region} · {m.group}
                  </p>
                </div>
                <ChangePill value={m.pct} />
              </div>
              <p className="tnum mt-3 text-xl font-semibold tracking-[-0.02em]">{fmtIdx(m.value, m)}</p>
              <p className={cn("tnum text-xs", m.abs >= 0 ? "text-pos" : "text-neg")}>
                {m.abs >= 0 ? "+" : "−"}
                {fmtIdx(Math.abs(m.abs), m)}
              </p>
              <div className="mt-2">
                <Sparkline data={m.d.slice(HISTORY_DAYS - 45)} height={44} />
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>
      {!shown.length && <EmptyState icon={SearchX} title="No markets match" description="Try a different search or group." />}

      <Card className="p-5 sm:p-6">
        <CardHeader title="Trending this week" subtitle="Largest 7-day moves across the asset universe" icon={Flame} />
        <div className="no-scrollbar -mx-5 mt-4 flex snap-x gap-3 overflow-x-auto px-5 pb-1 sm:-mx-6 sm:px-6" data-lenis-prevent>
          {trending.map((a) => (
            <Link key={a.symbol} href={`/investments/${a.symbol}`} className="group w-44 shrink-0 snap-start rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3.5 transition-all hover:-translate-y-0.5 hover:border-white/15">
              <div className="flex items-center gap-2">
                <AssetLogo asset={a} size={30} />
                <span className="text-sm font-medium group-hover:text-accent">{a.symbol}</span>
              </div>
              <p className="tnum mt-3 text-sm">{money(a.price, { public: true })}</p>
              <p className={cn("tnum text-xs", a.w >= 0 ? "text-pos" : "text-neg")}>{formatPct(a.w)} · 7D</p>
              <Sparkline data={assetDaily(a).slice(HISTORY_DAYS - 8)} height={30} className="mt-2" />
            </Link>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
        {[
          { title: "Biggest gainers", icon: TrendingUp, list: gainers },
          { title: "Biggest losers", icon: TrendingDown, list: losers },
        ].map((block) => (
          <Card key={block.title} className="p-5 sm:p-6">
            <CardHeader title={block.title} subtitle="24h · demonstration prices" icon={block.icon} />
            <ul className="mt-3 space-y-1">
              {block.list.map((a, i) => (
                <li key={a.symbol}>
                  <Link href={`/investments/${a.symbol}`} className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-white/[0.05]">
                    <span className="tnum w-4 text-xs text-muted">{i + 1}</span>
                    <AssetLogo asset={a} size={34} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{a.symbol}</span>
                      <span className="block truncate text-xs text-muted">{a.name}</span>
                    </span>
                    <span className="tnum text-sm">{money(a.price, { public: true })}</span>
                    <ChangePill value={a.ch.pct} />
                  </Link>
                </li>
              ))}
              {!block.list.length && <li className="py-6 text-center text-sm text-muted">No assets in this group today.</li>}
            </ul>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-12">
        <Card className="p-5 sm:p-6 xl:col-span-7">
          <CardHeader title="Stock market performance" subtitle="24h change, large-cap demo stocks" icon={Globe2} />
          <div className="mt-4">
            <BarSeries data={stocks} height={260} tooltipLabel="24h change" />
          </div>
        </Card>
        <Card className="p-5 sm:p-6 xl:col-span-5">
          <CardHeader title="Cryptocurrency overview" subtitle="Simulated prices" icon={Bitcoin} />
          <ul className="mt-3 space-y-1">
            {crypto.map((a) => {
              const c = assetChange(a);
              return (
                <li key={a.symbol}>
                  <Link href={`/investments/${a.symbol}`} className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-white/[0.05]">
                    <AssetLogo asset={a} size={36} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{a.name}</span>
                      <span className="block text-xs text-muted">Mkt cap ${formatNumber(a.marketCap, { compact: true })}</span>
                    </span>
                    <span className="w-20">
                      <Sparkline data={assetDaily(a).slice(HISTORY_DAYS - 30)} height={28} />
                    </span>
                    <span className="w-24 text-right">
                      <span className="tnum block text-sm">{money(a.price, { public: true })}</span>
                      <ChangePill value={c.pct} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <Card className="p-5 sm:p-6">
        <CardHeader title="Market activity" subtitle={`${adv} advancing · ${dec} declining (24h)`} icon={Grid3x3} />
        <div className="mt-4 flex h-2 overflow-hidden rounded-full">
          <motion.div initial={{ width: 0 }} whileInView={{ width: `${(adv / movers.length) * 100}%` }} viewport={{ once: false }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} className="bg-pos" />
          <div className="flex-1 bg-neg/80" />
        </div>
        <div className="mt-5 grid grid-cols-3 gap-1.5 xs:grid-cols-4 sm:grid-cols-6 lg:grid-cols-9">
          {movers.map((a) => {
            const p = a.ch.pct;
            const intensity = Math.min(1, Math.abs(p) / 4);
            return (
              <Link
                key={a.symbol}
                href={`/investments/${a.symbol}`}
                title={`${a.name}: ${formatPct(p)}`}
                className="group relative grid aspect-[4/3] place-items-center rounded-xl border border-white/[0.06] text-center transition-transform hover:z-10 hover:scale-105"
                style={{ background: p >= 0 ? `rgba(69,214,160,${0.08 + intensity * 0.35})` : `rgba(255,104,124,${0.08 + intensity * 0.35})` }}
              >
                <span>
                  <span className="block text-xs font-semibold text-fg">{a.symbol}</span>
                  <span className="tnum block text-[10.5px] text-fg/80">{formatPct(p, { decimals: 1 })}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </Card>
      <MarketDrawer market={sel} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
