"use client";

import { useEffect, useState } from "react";
import { CalendarRange } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { Segmented, DemoTag } from "@/components/ui/primitives";
import { PortfolioValueCard } from "@/components/dashboard/PortfolioValueCard";
import { PerformanceCard } from "@/components/dashboard/PerformanceCard";
import { MetricCards } from "@/components/dashboard/MetricCards";
import { AllocationCard } from "@/components/dashboard/AllocationCard";
import { WatchlistCard } from "@/components/investments/Watchlist";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { AIInsightsCard } from "@/components/dashboard/AIInsightsCard";
import { usePortfolioRange } from "@/hooks/usePortfolioData";
import { usMarketStatus } from "@/lib/market";
import { RANGES } from "@/lib/series";
import { cn } from "@/lib/format";

function MarketPill() {
  const [s, setS] = useState(() => usMarketStatus());
  useEffect(() => {
    const t = setInterval(() => setS(usMarketStatus()), 30000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-fg-2" title={s.detail}>
      <span className={cn("pulse-dot h-1.5 w-1.5 rounded-full", s.open ? "bg-pos text-pos" : s.pre ? "bg-warn text-warn" : "bg-muted text-muted")} />
      {s.label} <span className="hidden text-muted sm:inline">· {s.detail}</span>
    </span>
  );
}

export default function DashboardPage() {
  const [rangeId, setRangeId] = useState("3M");
  const { points, summary } = usePortfolioRange(rangeId);
  useApp();

  return (
    <div className="space-y-5 lg:space-y-6">
      <section data-reveal className="relative flex flex-col gap-5 pt-2 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <MarketPill />
            <DemoTag>Simulated portfolio</DemoTag>
          </div>
          <h1 data-split className="max-w-2xl text-[32px] font-semibold leading-[1.05] tracking-[-0.04em] text-fg sm:text-[42px] xl:text-[48px]">
            Your financial world, <span className="text-gradient">in perspective.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-fg-2 sm:text-[15px]">Monitor your portfolio, discover opportunities, and make smarter investment decisions.</p>
        </div>
        <div className="flex flex-col items-start gap-2 lg:items-end">
          <span className="flex items-center gap-1.5 text-xs text-muted">
            <CalendarRange size={13} /> Date range
          </span>
          <Segmented value={rangeId} onChange={setRangeId} layoutId="dash-range" size="md" ariaLabel="Dashboard date range" options={RANGES.map((r) => ({ id: r.id, label: r.label }))} className="max-w-full overflow-x-auto no-scrollbar" />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-12">
        <div className="xl:col-span-4">
          <PortfolioValueCard rangeId={rangeId} rangeSummary={summary} />
        </div>
        <div className="xl:col-span-8">
          <PerformanceCard rangeId={rangeId} onRangeChange={setRangeId} points={points} summary={summary} height={330} />
        </div>
      </div>

      <MetricCards />

      <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <AllocationCard />
        </div>
        <div className="xl:col-span-7">
          <WatchlistCard />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <RecentTransactions />
        </div>
        <div className="xl:col-span-5">
          <AIInsightsCard />
        </div>
      </div>
    </div>
  );
}
