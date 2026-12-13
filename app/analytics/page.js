"use client";

import { useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, ShieldAlert, Boxes, GitCompare, Activity, CalendarDays, Sun, CalendarRange, Gauge, Waves, Target, PieChart, Award } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { PageHeader, Card, CardHeader } from "@/components/ui/Card";
import { Segmented, Select, DemoTag, InfoTip, Progress } from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/StatCard";
import { PerformanceChart } from "@/components/charts/PerformanceChart";
import { BarSeries, MultiLineChart, StackedAreaChart } from "@/components/charts/Charts";
import { DonutChart } from "@/components/charts/DonutChart";
import { usePortfolioRange, useRisk, useMonthly } from "@/hooks/usePortfolioData";
import { useChartTheme } from "@/hooks/useChartTheme";
import { histogram, riskLevel } from "@/lib/portfolio";
import { ASSETS, ASSET_MAP, CATEGORY_META } from "@/data/assets";
import { assetDaily, dateForIndex, HISTORY_DAYS, RANGES } from "@/lib/series";
import { cn, formatPct } from "@/lib/format";

const TABS = [
  { id: "performance", label: "Performance", icon: TrendingUp },
  { id: "risk", label: "Risk", icon: ShieldAlert },
  { id: "assets", label: "Assets", icon: Boxes },
  { id: "compare", label: "Compare", icon: GitCompare },
];

function PerformanceTab() {
  const { history, state } = useApp();
  const money = useMoney();
  const [range, setRange] = useState("1Y");
  const { points, summary } = usePortfolioRange(range);
  const monthly = useMonthly(12);
  const d = history.daily;
  const daily = useMemo(
    () =>
      Array.from({ length: 30 }, (_, k) => {
        const i = HISTORY_DAYS - 30 + k;
        const t = dateForIndex(i);
        return { label: t.toLocaleDateString(state.settings.locale, { day: "numeric" }), tooltipTitle: t.toLocaleDateString(state.settings.locale, { month: "short", day: "numeric" }), pct: (d[i] / d[i - 1] - 1) * 100 };
      }),
    [d, state.settings.locale]
  );
  const annual = useMemo(
    () =>
      [2, 1, 0].map((y) => {
        const end = HISTORY_DAYS - 1 - y * 365;
        const start = Math.max(0, end - 364);
        const t = dateForIndex(end);
        return { label: y === 0 ? "Last 12m" : `${t.getFullYear()}`, tooltipTitle: `12 months to ${t.toLocaleDateString(state.settings.locale, { month: "short", year: "numeric" })}`, pct: (d[end] / d[start] - 1) * 100 };
      }),
    [d, state.settings.locale]
  );
  const monthlyArea = useMemo(() => {
    const pts = [];
    for (let m = 24; m >= 0; m--) {
      const i = HISTORY_DAYS - 1 - m * 30;
      const prev = d[Math.max(0, i - 30)];
      pts.push({ t: dateForIndex(i), ts: dateForIndex(i).getTime(), value: d[i], change: d[i] - prev, changePct: (d[i] / prev - 1) * 100 });
    }
    return pts;
  }, [d]);
  return (
    <div className="space-y-5 lg:space-y-6">
      <Card className="p-5 sm:p-6">
        <CardHeader
          title="Portfolio growth"
          subtitle={`${formatPct(summary.pct)} over ${RANGES.find((r) => r.id === range).label}`}
          icon={Activity}
          action={<Segmented value={range} onChange={setRange} layoutId="an-range" options={RANGES.map((r) => ({ id: r.id, label: r.label }))} ariaLabel="Range" className="max-w-[60vw] overflow-x-auto no-scrollbar" />}
        />
        <div className="mt-4">
          <PerformanceChart key={range} data={points} rangeId={range} money={money} locale={state.settings.locale} height={320} valueLabel="Portfolio" />
        </div>
      </Card>
      <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <CardHeader title="Monthly performance" subtitle="Return per 30-day period, last 12 months" icon={CalendarDays} />
          <BarSeries className="mt-4" data={monthly} height={250} />
        </Card>
        <Card className="p-5 sm:p-6">
          <CardHeader title="Daily performance" subtitle="Last 30 trading days" icon={Sun} />
          <BarSeries className="mt-4" data={daily} height={250} />
        </Card>
        <Card className="p-5 sm:p-6">
          <CardHeader title="Monthly value" subtitle="Month-end portfolio value, 24 months" icon={Waves} />
          <PerformanceChart className="mt-4" data={monthlyArea} rangeId="1Y" money={money} locale={state.settings.locale} height={250} valueLabel="Month-end value" baseline={false} />
        </Card>
        <Card className="p-5 sm:p-6">
          <CardHeader title="Annual performance" subtitle="Rolling 12-month returns" icon={CalendarRange} />
          <BarSeries className="mt-4" data={annual} height={250} />
        </Card>
      </div>
    </div>
  );
}

function RiskTab() {
  const { history, positions, allocation, state } = useApp();
  const money = useMoney();
  const risk = useRisk();
  const theme = useChartTheme();
  const level = riskLevel(risk.annualVol);
  const hist = useMemo(() => histogram(risk.rets, 16).map((b) => ({ label: `${b.mid.toFixed(1)}%`, pct: b.count, tooltipTitle: `${b.from.toFixed(2)}% to ${b.to.toFixed(2)}%`, color: b.mid >= 0 ? theme.pos : theme.neg })), [risk.rets, theme]);
  const underwater = useMemo(() => {
    const d = history.daily;
    let peak = 0;
    const out = [];
    for (let i = HISTORY_DAYS - 366; i < HISTORY_DAYS; i++) {
      peak = Math.max(peak, d[i]);
      if ((i - (HISTORY_DAYS - 366)) % 2 === 0) {
        const dd = (d[i] / peak - 1) * 100;
        out.push({ t: dateForIndex(i), ts: dateForIndex(i).getTime(), value: dd, change: 0, changePct: dd });
      }
    }
    return out;
  }, [history]);
  const concentration = positions.slice(0, 8).map((p) => ({ label: p.symbol, pct: p.allocation, color: p.tint, tooltipTitle: p.name }));
  const riskByCat = allocation
    .filter((a) => a.name !== "Cash")
    .map((a) => {
      const vols = positions.filter((p) => p.category === a.name);
      const v = vols.reduce((s, p) => s + p.vol * p.value, 0) / Math.max(1, vols.reduce((s, p) => s + p.value, 0));
      return { name: a.name, value: a.value * v, color: a.color };
    });
  return (
    <div className="space-y-5 lg:space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Annual volatility" icon={Gauge} value={formatPct(risk.annualVol, { sign: false })} sub={<span className={`text-${level.tone === "accent" ? "accent" : level.tone}`}>{level.label} profile</span>} tip="Standard deviation of daily returns × √252, last 12 months." />
        <StatCard label="Max drawdown" icon={Waves} value={formatPct(risk.drawdown)} tip="Largest peak-to-trough decline over the last 12 months." />
        <StatCard label="Sharpe ratio" icon={Target} value={risk.sharpe.toFixed(2)} tip="(12m return − 4.2% demo risk-free rate) ÷ annual volatility." />
        <StatCard label="1-day VaR (95%)" icon={ShieldAlert} value={formatPct(-risk.var95)} tip="Parametric estimate: on 19 of 20 days, losses should not exceed this (based on simulated data)." />
        <StatCard className="col-span-2 lg:col-span-1" label="Diversification" icon={PieChart} value={`${risk.diversification}/100`} sub={`${risk.effectiveN.toFixed(1)} effective holdings`} tip="Inverse Herfindahl index relative to number of positions." />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <CardHeader title="Risk distribution" subtitle="Histogram of daily returns, 12 months" icon={Activity} />
          <BarSeries className="mt-4" data={hist} height={260} colorBySign={false} format={(v) => (typeof v === "number" && v % 1 === 0 ? `${v}` : `${v}`)} tooltipLabel="Days" yWidth={32} />
        </Card>
        <Card className="p-5 sm:p-6">
          <CardHeader title="Drawdown" subtitle="Distance from running peak, 12 months" icon={Waves} />
          <PerformanceChart className="mt-4" data={underwater} rangeId="1Y" money={(v) => formatPct(v, { decimals: 1 })} formatValue={(v) => formatPct(v)} locale={state.settings.locale} height={260} color={theme.neg} baseline={false} valueLabel="Drawdown" />
        </Card>
        <Card className="p-5 sm:p-6">
          <CardHeader title="Asset concentration" subtitle={`Top 3 positions = ${risk.top3.toFixed(1)}% of invested capital`} icon={Boxes} />
          <BarSeries className="mt-4" data={concentration} layout="vertical" colorBySign={false} height={280} format={(v) => `${Number(v).toFixed(1)}%`} tooltipLabel="Weight" />
        </Card>
        <Card className="p-5 sm:p-6">
          <CardHeader title="Risk contribution by category" subtitle="Value × volatility weighting (approximation)" icon={ShieldAlert} />
          <div className="mt-6">
            <DonutChart data={riskByCat} money={(v) => `${((v / riskByCat.reduce((s, x) => s + x.value, 0)) * 100).toFixed(1)}%`} size={200} centerLabel="Risk share" />
          </div>
        </Card>
      </div>
    </div>
  );
}

function AssetsTab() {
  const { positions, allocation, state } = useApp();
  const money = useMoney();
  const sorted = [...positions].sort((a, b) => b.plPct - a.plPct);
  const best = sorted.slice(0, 5).map((p) => ({ label: p.symbol, pct: p.plPct, tooltipTitle: p.name }));
  const worst = sorted.slice(-5).reverse().map((p) => ({ label: p.symbol, pct: p.plPct, tooltipTitle: p.name }));
  const totalPl = positions.reduce((s, p) => s + p.pl, 0);
  const contrib = [...positions].sort((a, b) => b.pl - a.pl).map((p) => ({ label: p.symbol, pct: p.pl, tooltipTitle: p.name, extra: ["Share of gains", `${((p.pl / totalPl) * 100).toFixed(1)}%`] }));
  const stacked = useMemo(() => {
    const top = positions.slice(0, 5);
    const rows = [];
    for (let i = HISTORY_DAYS - 181; i < HISTORY_DAYS; i += 5) {
      const row = { ts: dateForIndex(i).getTime() };
      top.forEach((p) => (row[p.symbol] = p.qty * assetDaily(ASSET_MAP[p.symbol])[i]));
      rows.push(row);
    }
    return { rows, keys: top.map((p) => p.symbol), colors: Object.fromEntries(top.map((p, i) => [p.symbol, ["#B98AFF", "#E7A2DC", "#7C9CFF", "#45D6A0", "#F2C46D"][i]])) };
  }, [positions]);
  return (
    <div className="space-y-5 lg:space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <CardHeader title="Best-performing assets" subtitle="Total return since purchase" icon={Award} />
          <BarSeries className="mt-4" data={best} layout="vertical" height={230} />
        </Card>
        <Card className="p-5 sm:p-6">
          <CardHeader title="Worst-performing assets" subtitle="Total return since purchase" icon={TrendingUp} />
          <BarSeries className="mt-4" data={worst} layout="vertical" height={230} />
        </Card>
      </div>
      <Card className="p-5 sm:p-6">
        <CardHeader title="Contribution to returns" subtitle={`Unrealized P/L by position · total ${money(totalPl, { sign: true })}`} icon={Boxes} />
        <BarSeries className="mt-4" data={contrib} height={280} format={(v) => money(v, { compact: true, sign: true })} tooltipLabel="P/L" yWidth={64} />
      </Card>
      <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-12">
        <Card className="p-5 sm:p-6 xl:col-span-5">
          <CardHeader title="Asset allocation" icon={PieChart} />
          <div className="mt-6">
            <DonutChart data={allocation} money={money} size={200} />
          </div>
        </Card>
        <Card className="p-5 sm:p-6 xl:col-span-7">
          <CardHeader title="Top holdings over time" subtitle="Stacked value of the five largest positions, 6 months" icon={Boxes} />
          <StackedAreaChart className="mt-4" data={stacked.rows} keys={stacked.keys} colors={stacked.colors} money={money} height={280} xFormat={(ts) => new Date(ts).toLocaleDateString(state.settings.locale, { month: "short" })} />
        </Card>
      </div>
    </div>
  );
}

const BENCHMARKS = [
  { value: "VOO", label: "S&P 500 (VOO)" },
  { value: "QQQ", label: "Nasdaq-100 (QQQ)" },
  { value: "VTI", label: "Total US market (VTI)" },
  { value: "BND", label: "US bonds (BND)" },
  { value: "6040", label: "60/40 (VOO/BND)" },
];

function CompareTab() {
  const { history, state } = useApp();
  const [bench, setBench] = useState("VOO");
  const [range, setRange] = useState("1Y");
  const [a1, setA1] = useState("NVDA");
  const [a2, setA2] = useState("MSFT");
  const days = { "3M": 90, "6M": 180, "1Y": 365, ALL: HISTORY_DAYS - 1 }[range];
  const benchSeries = (i) => {
    if (bench === "6040") return 0.6 * assetDaily(ASSET_MAP.VOO)[i] / assetDaily(ASSET_MAP.VOO)[HISTORY_DAYS - 1 - days] + 0.4 * assetDaily(ASSET_MAP.BND)[i] / assetDaily(ASSET_MAP.BND)[HISTORY_DAYS - 1 - days];
    return assetDaily(ASSET_MAP[bench])[i] / assetDaily(ASSET_MAP[bench])[HISTORY_DAYS - 1 - days];
  };
  const data = useMemo(() => {
    const start = HISTORY_DAYS - 1 - days;
    const step = days > 200 ? 4 : 2;
    const out = [];
    for (let i = start; i < HISTORY_DAYS; i += step) {
      out.push({ ts: dateForIndex(i).getTime(), pf: (history.daily[i] / history.daily[start] - 1) * 100, bm: (benchSeries(i) - 1) * 100 });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history, bench, days]);
  const last = data[data.length - 1];
  const assets = useMemo(() => {
    const start = HISTORY_DAYS - 1 - days;
    const s1 = assetDaily(ASSET_MAP[a1]);
    const s2 = assetDaily(ASSET_MAP[a2]);
    const out = [];
    for (let i = start; i < HISTORY_DAYS; i += days > 200 ? 4 : 2) out.push({ ts: dateForIndex(i).getTime(), a: (s1[i] / s1[start] - 1) * 100, b: (s2[i] / s2[start] - 1) * 100 });
    return out;
  }, [a1, a2, days]);
  const xf = (ts) => new Date(ts).toLocaleDateString(state.settings.locale, { month: "short", year: range === "ALL" ? "2-digit" : undefined });
  const opts = ASSETS.map((a) => ({ value: a.symbol, label: `${a.symbol} — ${a.name}` }));
  return (
    <div className="space-y-5 lg:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Select label="Benchmark" value={bench} onChange={setBench} options={BENCHMARKS} className="sm:w-64" />
        <Segmented value={range} onChange={setRange} layoutId="cmp-range" options={["3M", "6M", "1Y", "ALL"]} ariaLabel="Range" size="md" />
      </div>
      <Card className="p-5 sm:p-6">
        <CardHeader title="Portfolio vs. benchmark" subtitle="Cumulative return, simulated" icon={GitCompare} />
        <div className="mt-4 grid grid-cols-3 gap-4 border-b border-white/[0.06] pb-4">
          <div>
            <p className="text-xs text-muted">Your portfolio</p>
            <p className={cn("tnum mt-1 text-lg font-semibold", last.pf >= 0 ? "text-pos" : "text-neg")}>{formatPct(last.pf)}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Benchmark</p>
            <p className={cn("tnum mt-1 text-lg font-semibold", last.bm >= 0 ? "text-pos" : "text-neg")}>{formatPct(last.bm)}</p>
          </div>
          <div>
            <p className="flex items-center gap-1 text-xs text-muted">
              Relative <InfoTip content="Portfolio return minus benchmark return over the period." />
            </p>
            <p className={cn("tnum mt-1 text-lg font-semibold", last.pf - last.bm >= 0 ? "text-pos" : "text-neg")}>{formatPct(last.pf - last.bm)}</p>
          </div>
        </div>
        <MultiLineChart
          key={bench + range}
          className="mt-4"
          data={data}
          height={320}
          xFormat={xf}
          series={[
            { key: "pf", label: "Portfolio", width: 2.4 },
            { key: "bm", label: BENCHMARKS.find((b) => b.value === bench).label, color: "#8A8B99", dashed: true },
          ]}
        />
      </Card>
      <Card className="p-5 sm:p-6">
        <CardHeader title="Asset comparison" subtitle="Compare any two assets over the same period" icon={GitCompare} />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Select label="Asset A" value={a1} onChange={setA1} options={opts} />
          <Select label="Asset B" value={a2} onChange={setA2} options={opts} />
        </div>
        <MultiLineChart
          key={a1 + a2 + range}
          className="mt-4"
          data={assets}
          height={300}
          xFormat={xf}
          series={[
            { key: "a", label: a1 },
            { key: "b", label: a2 },
          ]}
        />
      </Card>
    </div>
  );
}

export default function AnalyticsPage() {
  const [tab, setTab] = useState("performance");
  const prev = useRef(0);
  const idx = TABS.findIndex((t) => t.id === tab);
  const dir = idx >= prev.current ? 1 : -1;
  const change = (t) => {
    prev.current = idx;
    setTab(t);
  };
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Analytics" title="Understand what drives your returns." description="Performance, risk, asset and comparative analytics — every figure calculated from your demo holdings and simulated price history." actions={<DemoTag>Simulated analytics</DemoTag>} />
      <div data-reveal className="sticky top-[72px] z-20 -mx-1 px-1 py-1">
        <Segmented value={tab} onChange={change} layoutId="an-tabs" size="md" options={TABS} ariaLabel="Analytics sections" className="glass-strong max-w-full overflow-x-auto no-scrollbar" />
      </div>
      <AnimatePresence mode="wait" custom={dir}>
        <motion.div
          key={tab}
          custom={dir}
          initial={{ opacity: 0, x: dir * 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: dir * -40 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          role="tabpanel"
        >
          {tab === "performance" && <PerformanceTab />}
          {tab === "risk" && <RiskTab />}
          {tab === "assets" && <AssetsTab />}
          {tab === "compare" && <CompareTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
