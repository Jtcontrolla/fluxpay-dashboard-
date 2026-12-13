"use client";

import { memo, useId, useMemo } from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceDot, ReferenceLine } from "recharts";
import { useChartTheme } from "@/hooks/useChartTheme";
import { useChartReady } from "@/hooks/useChartReady";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { TooltipShell, TooltipRow } from "./ChartTooltip";
import { formatPct, cn } from "@/lib/format";

function tickFormatter(rangeId, locale) {
  return (ts) => {
    const d = new Date(ts);
    if (rangeId === "1D") return d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
    if (rangeId === "ALL" || rangeId === "1Y") return d.toLocaleDateString(locale, { month: "short", year: "2-digit" });
    return d.toLocaleDateString(locale, { month: "short", day: "numeric" });
  };
}

function PulseDot({ cx, cy, color }) {
  if (cx == null || cy == null) return null;
  return (
    <g>
      <circle cx={cx} cy={cy} r={5} fill={color} className="chart-pulse" opacity={0.5} />
      <circle cx={cx} cy={cy} r={9} fill={color} opacity={0.15} />
      <circle cx={cx} cy={cy} r={4} fill="#fff" stroke={color} strokeWidth={2.5} />
    </g>
  );
}

/**
 * The signature FluxP chart: smooth curve, gradient fill, crosshair, rich tooltip,
 * left-to-right draw on first view and a glowing marker at the latest value.
 */
export const PerformanceChart = memo(function PerformanceChart({
  data,
  rangeId,
  height = 300,
  money,
  locale = "en-US",
  variant = "area",
  color,
  showYAxis = true,
  showXAxis = true,
  baseline = true,
  className,
  valueLabel = "Value",
  formatValue,
}) {
  const theme = useChartTheme();
  const reduce = useReducedMotion();
  const [ref, ready] = useChartReady();
  const gid = useId().replace(/:/g, "");
  const stroke = color ?? theme.accent;
  const fmt = formatValue ?? ((v) => money(v));
  const last = data[data.length - 1];
  const first = data[0];
  const domain = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    for (const p of data) {
      if (p.value < min) min = p.value;
      if (p.value > max) max = p.value;
    }
    const pad = (max - min) * 0.12 || max * 0.01;
    return [min - pad, max + pad];
  }, [data]);
  const xFmt = useMemo(() => tickFormatter(rangeId, locale), [rangeId, locale]);

  const renderTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const p = payload[0].payload;
    const fromStart = first ? (p.value / first.value - 1) * 100 : 0;
    const d = new Date(p.ts);
    return (
      <TooltipShell>
        <p className="mb-1.5 text-[11px] text-muted">
          {p.intraday ? d.toLocaleString(locale, { weekday: "short", hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString(locale, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
        </p>
        <TooltipRow label={valueLabel} value={fmt(p.value)} color={stroke} />
        <TooltipRow label={p.intraday ? "Hourly change" : "Daily change"} value={`${p.change >= 0 ? "+" : "−"}${fmt(Math.abs(p.change)).replace(/^[−+]/, "")}`} valueClass={p.change >= 0 ? "text-pos" : "text-neg"} />
        <TooltipRow label="Change %" value={formatPct(p.changePct)} valueClass={p.changePct >= 0 ? "text-pos" : "text-neg"} />
        <TooltipRow label="Since start" value={formatPct(fromStart)} valueClass={fromStart >= 0 ? "text-pos" : "text-neg"} />
      </TooltipShell>
    );
  };

  return (
    <div ref={ref} className={cn("relative w-full", className)} style={{ height }}>
      {ready && (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 12, right: 8, left: showYAxis ? 4 : 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`pf-${gid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={stroke} stopOpacity={variant === "line" ? 0 : 0.32} />
                <stop offset="60%" stopColor={stroke} stopOpacity={variant === "line" ? 0 : 0.08} />
                <stop offset="100%" stopColor={stroke} stopOpacity={0} />
              </linearGradient>
              <filter id={`glow-${gid}`} x="-20%" y="-50%" width="140%" height="200%">
                <feGaussianBlur stdDeviation="4" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <CartesianGrid vertical={false} stroke={theme.grid} strokeDasharray="0" />
            {showXAxis && (
              <XAxis
                dataKey="ts"
                type="number"
                scale="time"
                domain={["dataMin", "dataMax"]}
                tickFormatter={xFmt}
                tick={{ fill: theme.axis, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                minTickGap={40}
                tickMargin={10}
              />
            )}
            <YAxis
              hide={!showYAxis}
              domain={domain}
              tickFormatter={(v) => money(v, { compact: true })}
              tick={{ fill: theme.axis, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={62}
              tickCount={5}
            />
            {baseline && first && <ReferenceLine y={first.value} stroke="rgba(255,255,255,0.14)" strokeDasharray="3 5" />}
            <Tooltip content={renderTooltip} cursor={{ stroke: "rgba(255,255,255,0.35)", strokeWidth: 1, strokeDasharray: "4 4" }} isAnimationActive={false} />
            <Area
              type="monotone"
              dataKey="value"
              stroke={stroke}
              strokeWidth={2.2}
              fill={`url(#pf-${gid})`}
              filter={`url(#glow-${gid})`}
              isAnimationActive={!reduce}
              animationDuration={1400}
              animationEasing="ease-out"
              activeDot={{ r: 5, fill: "#fff", stroke, strokeWidth: 2.5 }}
              dot={false}
            />
            {last && <ReferenceDot x={last.ts} y={last.value} r={0} shape={(p) => <PulseDot {...p} color={stroke} />} ifOverflow="visible" />}
          </AreaChart>
        </ResponsiveContainer>
      )}
      {!ready && <div className="skeleton absolute inset-x-0 bottom-6 top-4 opacity-40" />}
    </div>
  );
});
