"use client";

import { memo, useState } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { useChartReady } from "@/hooks/useChartReady";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/format";

/**
 * Interactive allocation donut. Hovering a segment (or its legend row) highlights it,
 * dims the rest and swaps the centre label with an animated transition.
 */
export const DonutChart = memo(function DonutChart({ data, money, size = 220, centerLabel = "Total", total, className, legend = true, onSelect }) {
  const [active, setActive] = useState(null);
  const [ref, ready] = useChartReady();
  const reduce = useReducedMotion();
  const sum = total ?? data.reduce((s, d) => s + d.value, 0);
  const cur = active != null ? data[active] : null;
  return (
    <div className={cn("flex flex-col items-center gap-6 sm:flex-row sm:items-center xl:flex-col 3xl:flex-row", className)}>
      <div ref={ref} className="relative shrink-0" style={{ width: size, height: size }}>
        {ready && (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius="72%"
                outerRadius="96%"
                paddingAngle={2.2}
                cornerRadius={6}
                stroke="none"
                startAngle={90}
                endAngle={-270}
                isAnimationActive={!reduce}
                animationDuration={1100}
                animationEasing="ease-out"
                onMouseEnter={(_, i) => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onClick={(d, i) => onSelect?.(data[i])}
              >
                {data.map((d, i) => (
                  <Cell
                    key={d.name}
                    fill={d.color}
                    style={{
                      opacity: active == null || active === i ? 1 : 0.28,
                      transition: "opacity 250ms, transform 250ms",
                      transform: active === i ? "scale(1.035)" : "scale(1)",
                      transformOrigin: "center",
                      transformBox: "fill-box",
                      cursor: onSelect ? "pointer" : "default",
                      filter: active === i ? `drop-shadow(0 0 10px ${d.color}88)` : "none",
                    }}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        )}
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <AnimatePresence mode="wait">
            <motion.div key={cur?.name ?? "total"} initial={{ opacity: 0, y: 6, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.96 }} transition={{ duration: 0.2 }}>
              <p className="text-[11px] text-muted">{cur ? cur.name : centerLabel}</p>
              <p className="tnum mt-0.5 text-lg font-semibold tracking-[-0.02em] text-fg">{money(cur ? cur.value : sum, { compact: (cur ? cur.value : sum) > 999999 })}</p>
              {cur && <p className="tnum text-xs" style={{ color: cur.color }}>{((cur.value / sum) * 100).toFixed(1)}%</p>}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      {legend && (
        <ul className="grid w-full min-w-0 flex-1 grid-cols-1 gap-1 xs:grid-cols-2 sm:grid-cols-1">
          {data.map((d, i) => (
            <li key={d.name}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => onSelect?.(d)}
                className={cn("flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13px] transition-all", active === i ? "bg-white/[0.06]" : active != null ? "opacity-50" : "")}
              >
                <span className="h-2.5 w-2.5 shrink-0 rounded-[4px]" style={{ background: d.color, boxShadow: `0 0 10px ${d.color}66` }} />
                <span className="flex-1 truncate text-fg-2">{d.name}</span>
                <span className="tnum text-xs text-muted">{money(d.value, { compact: true })}</span>
                <span className="tnum w-12 text-right text-xs font-medium text-fg">{((d.value / sum) * 100).toFixed(1)}%</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});
