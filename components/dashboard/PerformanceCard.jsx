"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, LineChart, AreaChart } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { Card, CardHeader } from "@/components/ui/Card";
import { Segmented, ChangePill } from "@/components/ui/primitives";
import { PerformanceChart } from "@/components/charts/PerformanceChart";
import { RANGES } from "@/lib/series";
import { cn } from "@/lib/format";

export function PerformanceCard({ rangeId, onRangeChange, points, summary, title = "Portfolio performance", height = 320 }) {
  const money = useMoney();
  const { state } = useApp();
  const [variant, setVariant] = useState("area");
  return (
    <Card className="flex h-full flex-col p-5 sm:p-6">
      <CardHeader
        title={title}
        subtitle="Simulated history derived from current holdings"
        icon={Activity}
        action={
          <Segmented
            value={variant}
            onChange={setVariant}
            layoutId="perf-variant"
            ariaLabel="Chart style"
            options={[
              { id: "area", label: <span className="sr-only sm:not-sr-only">Area</span>, icon: AreaChart },
              { id: "line", label: <span className="sr-only sm:not-sr-only">Line</span>, icon: LineChart },
            ]}
          />
        }
      />
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
          <div>
            <p className="text-xs text-muted">Period change</p>
            <p className={cn("tnum mt-1 text-2xl font-semibold tracking-[-0.03em]", summary.abs >= 0 ? "text-fg" : "text-fg")}>
              {money(summary.abs, { sign: true })} <ChangePill value={summary.pct} className="ml-1 align-middle" />
            </p>
          </div>
          <div className="hidden gap-6 sm:flex">
            <div>
              <p className="text-xs text-muted">High</p>
              <p className="tnum mt-1 text-sm text-fg-2">{money(summary.high)}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Low</p>
              <p className="tnum mt-1 text-sm text-fg-2">{money(summary.low)}</p>
            </div>
          </div>
        </div>
        {onRangeChange && (
          <Segmented value={rangeId} onChange={onRangeChange} layoutId="perf-range" ariaLabel="Chart range" options={RANGES.map((r) => ({ id: r.id, label: r.label }))} className="max-w-full overflow-x-auto no-scrollbar" />
        )}
      </div>
      <div className="relative mt-4 flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={rangeId} initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(4px)" }} transition={{ duration: 0.25 }}>
            <PerformanceChart data={points} rangeId={rangeId} money={money} locale={state.settings.locale} variant={variant} height={height} valueLabel="Portfolio" />
          </motion.div>
        </AnimatePresence>
      </div>
    </Card>
  );
}
