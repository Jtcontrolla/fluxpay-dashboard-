"use client";

import { Card } from "./Card";
import { AnimatedNumber } from "./AnimatedNumber";
import { InfoTip, ChangePill } from "./primitives";
import { Sparkline } from "@/components/charts/Sparkline";
import { cn } from "@/lib/format";

export function StatCard({ label, value, format, icon: Icon, tip, pct, sub, spark, tone, className }) {
  return (
    <Card className={cn("relative p-4 sm:p-5", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted">
          {Icon && <Icon size={14} className="shrink-0 text-accent" />}
          <span className="truncate">{label}</span>
          {tip && <InfoTip content={tip} />}
        </span>
        {pct != null && <ChangePill value={pct} />}
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <div className="min-w-0">
          {typeof value === "number" ? (
            <AnimatedNumber value={value} format={format} className={cn("tnum block truncate text-xl font-semibold tracking-[-0.03em] sm:text-[22px]", tone === "pos" ? "text-pos" : tone === "neg" ? "text-neg" : "text-fg")} />
          ) : (
            <span className="tnum block truncate text-xl font-semibold tracking-[-0.03em] text-fg sm:text-[22px]">{value}</span>
          )}
          {sub && <div className="mt-1 text-xs text-muted">{sub}</div>}
        </div>
        {spark && (
          <div className="w-20 shrink-0">
            <Sparkline data={spark} height={34} />
          </div>
        )}
      </div>
    </Card>
  );
}
