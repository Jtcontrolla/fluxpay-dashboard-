"use client";

import { useMemo, useState } from "react";
import { Star, StarOff, LineChart, TrendingUp, TrendingDown, Eye } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { useUI } from "@/components/providers/UIProvider";
import { PageHeader, Card, CardHeader } from "@/components/ui/Card";
import { SearchInput, Segmented, EmptyState, Checkbox, DemoTag } from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/StatCard";
import { MultiLineChart } from "@/components/charts/Charts";
import { WatchlistRows, useWatchlistView, AddAssetPopover } from "@/components/investments/Watchlist";
import { ASSET_MAP } from "@/data/assets";
import { assetChange, assetDaily, dateForIndex, HISTORY_DAYS } from "@/lib/series";
import { useChartTheme } from "@/hooks/useChartTheme";
import { formatPct } from "@/lib/format";

const RANGE_DAYS = { "1M": 30, "3M": 90, "1Y": 365 };

export default function WatchlistPage() {
  const { state, dispatch } = useApp();
  const { toast } = useUI();
  const v = useWatchlistView();
  const theme = useChartTheme();
  const [compareRange, setCompareRange] = useState("3M");
  const [picked, setPicked] = useState(() => state.watchlist.slice(0, 4));
  const selected = picked.filter((s) => state.watchlist.includes(s));

  const stats = useMemo(() => {
    const ch = state.watchlist.map((s) => ({ s, pct: assetChange(ASSET_MAP[s]).pct }));
    if (!ch.length) return null;
    const avg = ch.reduce((a, b) => a + b.pct, 0) / ch.length;
    const best = ch.reduce((a, b) => (b.pct > a.pct ? b : a));
    const worst = ch.reduce((a, b) => (b.pct < a.pct ? b : a));
    return { avg, best, worst, up: ch.filter((c) => c.pct > 0).length };
  }, [state.watchlist]);

  const compare = useMemo(() => {
    const days = RANGE_DAYS[compareRange];
    const start = HISTORY_DAYS - 1 - days;
    const step = days > 100 ? 4 : 1;
    const rows = [];
    for (let i = start; i < HISTORY_DAYS; i += step) {
      const row = { ts: dateForIndex(i).getTime() };
      selected.forEach((s) => {
        const d = assetDaily(ASSET_MAP[s]);
        row[s] = (d[i] / d[start] - 1) * 100;
      });
      rows.push(row);
    }
    return rows;
  }, [selected, compareRange]);

  const remove = (s) => {
    dispatch({ type: "watch/remove", symbol: s });
    toast({ title: `${s} removed from watchlist`, tone: "info", duration: 2200 });
  };

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader eyebrow="Watchlist" title="Assets you’re following." description="Track demonstration prices, compare performance and jump into any asset." actions={<AddAssetPopover />} />

      {stats && (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard label="Watching" icon={Eye} value={String(state.watchlist.length)} sub={`${stats.up} up today`} />
          <StatCard label="Average move (24h)" icon={LineChart} value={formatPct(stats.avg)} />
          <StatCard label="Best performer" icon={TrendingUp} value={stats.best.s} sub={<span className="text-pos">{formatPct(stats.best.pct)}</span>} />
          <StatCard label="Weakest performer" icon={TrendingDown} value={stats.worst.s} sub={<span className="text-neg">{formatPct(stats.worst.pct)}</span>} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-12">
        <Card className="p-5 sm:p-6 xl:col-span-6">
          <CardHeader title="Your list" subtitle="Hover a row to remove · click for details" icon={Star} action={<DemoTag>Demo prices</DemoTag>} />
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <SearchInput value={v.q} onChange={v.setQ} placeholder="Search" className="flex-1" />
            <Segmented value={v.sort} onChange={v.setSort} layoutId="wlp-sort" options={[{ id: "default", label: "Custom" }, { id: "gainers", label: "Gainers" }, { id: "losers", label: "Losers" }]} ariaLabel="Sort" />
          </div>
          <div className="mt-3">
            {v.symbols.length ? <WatchlistRows symbols={v.symbols} onRemove={remove} /> : <EmptyState icon={StarOff} title={v.q ? "No matches" : "Nothing here yet"} description="Use “Add” to follow an asset." />}
          </div>
        </Card>
        <Card className="p-5 sm:p-6 xl:col-span-6">
          <CardHeader title="Compare performance" subtitle="Normalised return from start of period" icon={LineChart} action={<Segmented value={compareRange} onChange={setCompareRange} layoutId="wl-cmp" options={["1M", "3M", "1Y"]} ariaLabel="Comparison range" />} />
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
            {state.watchlist.map((s) => (
              <Checkbox
                key={s}
                label={s}
                checked={selected.includes(s)}
                onChange={(c) => setPicked((p) => (c ? [...p.filter((x) => state.watchlist.includes(x)), s].slice(-6) : p.filter((x) => x !== s)))}
              />
            ))}
          </div>
          <div className="mt-4">
            {selected.length ? (
              <MultiLineChart
                key={compareRange + selected.join()}
                data={compare}
                height={320}
                series={selected.map((s, i) => ({ key: s, label: s, color: theme.series[i % theme.series.length] }))}
                xFormat={(ts) => new Date(ts).toLocaleDateString(state.settings.locale, { month: "short", day: "numeric" })}
              />
            ) : (
              <EmptyState icon={LineChart} title="Select assets to compare" description="Tick up to six assets above." />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
