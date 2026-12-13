"use client";

import { memo, useId, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  LineChart,
  Line,
  AreaChart,
  Area,
  Legend,
} from "recharts";
import { useChartTheme } from "@/hooks/useChartTheme";
import { useChartReady } from "@/hooks/useChartReady";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { TooltipShell, TooltipRow } from "./ChartTooltip";
import { formatPct, cn } from "@/lib/format";

const axisProps = (theme) => ({ tick: { fill: theme.axis, fontSize: 11 }, axisLine: false, tickLine: false });

/** Positive/negative bar chart (returns, monthly performance, contributions). */
export const BarSeries = memo(function BarSeries({ data, xKey = "label", yKey = "pct", height = 260, format = (v) => formatPct(v), tooltipLabel = "Return", colorBySign = true, color, className, layout = "horizontal", yWidth = 48 }) {
  const theme = useChartTheme();
  const reduce = useReducedMotion();
  const [ref, ready] = useChartReady();
  const [hover, setHover] = useState(null);
  const vertical = layout === "vertical";
  return (
    <div ref={ref} className={cn("w-full", className)} style={{ height }}>
      {ready && (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout={layout} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} onMouseLeave={() => setHover(null)}>
            <CartesianGrid vertical={vertical} horizontal={!vertical} stroke={theme.grid} />
            {vertical ? (
              <>
                <XAxis type="number" {...axisProps(theme)} tickFormatter={(v) => format(v)} />
                <YAxis type="category" dataKey={xKey} {...axisProps(theme)} width={yWidth} />
              </>
            ) : (
              <>
                <XAxis dataKey={xKey} {...axisProps(theme)} tickMargin={8} minTickGap={8} />
                <YAxis {...axisProps(theme)} tickFormatter={(v) => format(v)} width={yWidth} />
              </>
            )}
            <ReferenceLine {...(vertical ? { x: 0 } : { y: 0 })} stroke="rgba(128,128,128,0.35)" />
            <Tooltip
              cursor={{ fill: "rgba(128,128,128,0.08)" }}
              isAnimationActive={false}
              content={({ active, payload }) =>
                active && payload?.length ? (
                  <TooltipShell>
                    <p className="mb-1 text-[11px] text-muted">{payload[0].payload.tooltipTitle ?? payload[0].payload[xKey]}</p>
                    <TooltipRow label={tooltipLabel} value={format(payload[0].value)} valueClass={colorBySign ? (payload[0].value >= 0 ? "text-pos" : "text-neg") : ""} />
                    {payload[0].payload.extra && <TooltipRow label={payload[0].payload.extra[0]} value={payload[0].payload.extra[1]} />}
                  </TooltipShell>
                ) : null
              }
            />
            <Bar dataKey={yKey} radius={vertical ? [0, 6, 6, 0] : [6, 6, 2, 2]} isAnimationActive={!reduce} animationDuration={900} onMouseEnter={(_, i) => setHover(i)} maxBarSize={vertical ? 18 : 34}>
              {data.map((d, i) => {
                const base = colorBySign ? (d[yKey] >= 0 ? theme.pos : theme.neg) : d.color ?? color ?? theme.accent;
                return <Cell key={i} fill={base} fillOpacity={hover == null || hover === i ? 0.9 : 0.35} style={{ transition: "fill-opacity 200ms" }} />;
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
});

/** Multiple normalised series (asset/benchmark comparison). */
export const MultiLineChart = memo(function MultiLineChart({ data, series, height = 300, format = (v) => formatPct(v), xFormat, className }) {
  const theme = useChartTheme();
  const reduce = useReducedMotion();
  const [ref, ready] = useChartReady();
  const [hidden, setHidden] = useState({});
  return (
    <div ref={ref} className={cn("w-full", className)} style={{ height }}>
      {ready && (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={theme.grid} />
            <XAxis dataKey="ts" type="number" scale="time" domain={["dataMin", "dataMax"]} tickFormatter={xFormat} {...axisProps(theme)} minTickGap={40} tickMargin={8} />
            <YAxis {...axisProps(theme)} tickFormatter={(v) => format(v)} width={52} />
            <ReferenceLine y={0} stroke="rgba(128,128,128,0.35)" strokeDasharray="3 5" />
            <Tooltip
              isAnimationActive={false}
              cursor={{ stroke: "rgba(128,128,128,0.55)", strokeDasharray: "4 4" }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <TooltipShell>
                    <p className="mb-1 text-[11px] text-muted">{xFormat ? xFormat(label) : label}</p>
                    {payload.map((p) => (
                      <TooltipRow key={p.dataKey} label={series.find((s) => s.key === p.dataKey)?.label} value={format(p.value)} color={p.color} valueClass={p.value >= 0 ? "text-pos" : "text-neg"} />
                    ))}
                  </TooltipShell>
                ) : null
              }
            />
            <Legend
              verticalAlign="top"
              height={32}
              iconType="circle"
              iconSize={8}
              onClick={(e) => setHidden((h) => ({ ...h, [e.dataKey]: !h[e.dataKey] }))}
              formatter={(value, entry) => <span className={cn("cursor-pointer text-xs", hidden[entry.dataKey] ? "text-muted line-through" : "text-fg-2")}>{series.find((s) => s.key === value)?.label ?? value}</span>}
            />
            {series.map((s, i) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                hide={!!hidden[s.key]}
                stroke={s.color ?? theme.series[i]}
                strokeWidth={s.width ?? 2}
                strokeDasharray={s.dashed ? "5 5" : undefined}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0 }}
                isAnimationActive={!reduce}
                animationDuration={1200}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
});

/** Stacked area — e.g. category values over time. */
export const StackedAreaChart = memo(function StackedAreaChart({ data, keys, colors, height = 280, money, xFormat, className, percent = false }) {
  const theme = useChartTheme();
  const reduce = useReducedMotion();
  const [ref, ready] = useChartReady();
  const gid = useId().replace(/:/g, "");
  return (
    <div ref={ref} className={cn("w-full", className)} style={{ height }}>
      {ready && (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} stackOffset={percent ? "expand" : "none"} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              {keys.map((k) => (
                <linearGradient key={k} id={`st-${gid}-${k.replace(/\s/g, "")}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colors[k]} stopOpacity={0.55} />
                  <stop offset="100%" stopColor={colors[k]} stopOpacity={0.12} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} stroke={theme.grid} />
            <XAxis dataKey="ts" type="number" scale="time" domain={["dataMin", "dataMax"]} tickFormatter={xFormat} {...axisProps(theme)} minTickGap={40} tickMargin={8} />
            <YAxis {...axisProps(theme)} width={56} tickFormatter={(v) => (percent ? `${Math.round(v * 100)}%` : money(v, { compact: true }))} />
            <Tooltip
              isAnimationActive={false}
              cursor={{ stroke: "rgba(128,128,128,0.55)", strokeDasharray: "4 4" }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const tot = payload.reduce((s, p) => s + (p.payload[p.dataKey] ?? 0), 0);
                return (
                  <TooltipShell>
                    <p className="mb-1 text-[11px] text-muted">{xFormat ? xFormat(label) : label}</p>
                    {[...payload].reverse().map((p) => (
                      <TooltipRow key={p.dataKey} label={p.dataKey} color={colors[p.dataKey]} value={`${money(p.payload[p.dataKey], { compact: true })} · ${((p.payload[p.dataKey] / tot) * 100).toFixed(1)}%`} />
                    ))}
                  </TooltipShell>
                );
              }}
            />
            {keys.map((k) => (
              <Area key={k} type="monotone" dataKey={k} stackId="1" stroke={colors[k]} strokeWidth={1.4} fill={`url(#st-${gid}-${k.replace(/\s/g, "")})`} isAnimationActive={!reduce} animationDuration={1200} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
});
