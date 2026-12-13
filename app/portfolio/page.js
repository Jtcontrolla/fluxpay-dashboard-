"use client";

import { useCallback, useMemo, useState } from "react";
import { Wallet, PiggyBank, TrendingUp, CircleDollarSign, Activity, Layers3, Plus, FileDown } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { useUI } from "@/components/providers/UIProvider";
import { PageHeader, Card, CardHeader } from "@/components/ui/Card";
import { Button, Magnetic } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/primitives";
import { StatCard } from "@/components/ui/StatCard";
import { PerformanceCard } from "@/components/dashboard/PerformanceCard";
import { DonutChart } from "@/components/charts/DonutChart";
import { StackedAreaChart } from "@/components/charts/Charts";
import { HoldingsTable } from "@/components/portfolio/HoldingsTable";
import { usePortfolioRange } from "@/hooks/usePortfolioData";
import { allocationBySector, categoryHistory } from "@/lib/portfolio";
import { CATEGORY_META } from "@/data/assets";
import { dateForIndex, HISTORY_DAYS } from "@/lib/series";

const SECTOR_COLORS = ["#B98AFF", "#E7A2DC", "#7C9CFF", "#45D6A0", "#F2C46D", "#FF9F7A", "#8A8B99", "#6FD8D0", "#C6C7D4"];

export default function PortfolioPage() {
  const { summary, allocation, positions, state, history } = useApp();
  const money = useMoney();
  const { openModal } = useUI();
  const [rangeId, setRangeId] = useState("6M");
  const [allocBy, setAllocBy] = useState("category");
  const { points, summary: rs } = usePortfolioRange(rangeId);
  const fmt = useCallback((v) => money(v), [money]);
  const fmtSigned = useCallback((v) => money(v, { sign: true }), [money]);

  const sectors = useMemo(() => allocationBySector(positions).map((s, i) => ({ ...s, color: SECTOR_COLORS[i % SECTOR_COLORS.length] })), [positions]);
  const stacked = useMemo(() => {
    const { rows, keys } = categoryHistory(state.holdings, 365, 7);
    return { rows: rows.map((r) => ({ ...r, ts: dateForIndex(r.idx).getTime() })), keys };
  }, [state.holdings]);
  const spark = useMemo(() => history.daily.slice(HISTORY_DAYS - 60).filter((_, i) => i % 2 === 0), [history]);
  const colors = Object.fromEntries(Object.entries(CATEGORY_META).map(([k, v]) => [k, v.color]));

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        eyebrow="Portfolio"
        title="Every holding, in one view."
        description="A complete overview of your demonstration investments — values, returns and allocation derived from your holdings."
        actions={
          <>
            <Button variant="secondary" onClick={() => openModal("report", { type: "Holdings" })}>
              <FileDown size={16} /> Export
            </Button>
            <Magnetic>
              <Button variant="primary" onClick={() => openModal("trade", { symbol: "VOO", side: "buy" })}>
                <Plus size={16} /> Invest
              </Button>
            </Magnetic>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard className="col-span-2 lg:col-span-1 xl:col-span-1" label="Total portfolio value" icon={Wallet} value={summary.total} format={fmt} spark={spark} tip="Holdings at demonstration prices plus available cash." />
        <StatCard label="Total invested" icon={PiggyBank} value={summary.costBasis} format={fmt} tip="Cost basis: quantity × average purchase price, summed across holdings." />
        <StatCard label="Unrealized P/L" icon={TrendingUp} value={summary.unrealized} format={fmtSigned} tone={summary.unrealized >= 0 ? "pos" : "neg"} pct={(summary.unrealized / summary.costBasis) * 100} tip="Market value minus cost basis for open positions." />
        <StatCard label="Realized P/L" icon={CircleDollarSign} value={summary.realized} format={fmtSigned} tone={summary.realized >= 0 ? "pos" : "neg"} tip="Gains or losses locked in through completed sells." />
        <StatCard label={`Performance · ${rangeId}`} icon={Activity} value={rs.abs} format={fmtSigned} pct={rs.pct} tone={rs.abs >= 0 ? "pos" : "neg"} tip="Change in total portfolio value over the selected chart range." />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <PerformanceCard rangeId={rangeId} onRangeChange={setRangeId} points={points} summary={rs} height={300} />
        </div>
        <div className="xl:col-span-4">
          <Card className="flex h-full flex-col p-5 sm:p-6">
            <CardHeader
              title="Allocation"
              subtitle={allocBy === "category" ? "By asset category" : "By sector (invested only)"}
              icon={Layers3}
              action={<Segmented value={allocBy} onChange={setAllocBy} layoutId="pf-alloc" options={[{ id: "category", label: "Category" }, { id: "sector", label: "Sector" }]} ariaLabel="Allocation grouping" />}
            />
            <div className="mt-6 flex-1">
              <DonutChart key={allocBy} data={allocBy === "category" ? allocation : sectors} money={money} size={200} className="!flex-col" centerLabel={allocBy === "category" ? "Portfolio" : "Invested"} />
            </div>
          </Card>
        </div>
      </div>

      <HoldingsTable />

      <Card className="p-5 sm:p-6">
        <CardHeader title="Allocation over time" subtitle="Category values over the last 12 months (current quantities, simulated prices)" icon={Layers3} />
        <div className="mt-5">
          <StackedAreaChart
            data={stacked.rows}
            keys={stacked.keys}
            colors={colors}
            money={money}
            height={280}
            xFormat={(ts) => new Date(ts).toLocaleDateString(state.settings.locale, { month: "short" })}
          />
        </div>
      </Card>
    </div>
  );
}
