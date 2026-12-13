"use client";

import { useId, useMemo } from "react";
import { useReplayInView } from "@/hooks/useMisc";

/**
 * Lightweight SVG sparkline. Draws itself (stroke-dashoffset) every time it enters
 * the viewport — no charting library overhead for dozens of mini charts.
 */
export function Sparkline({ data, width = 120, height = 36, color, positive, className, fill = true, strokeWidth = 1.6 }) {
  const id = useId().replace(/:/g, "");
  const [ref, inView] = useReplayInView(0.1);
  const stroke = color ?? (positive ?? data[data.length - 1] >= data[0] ? "var(--pos)" : "var(--neg)");
  const { line, area } = useMemo(() => {
    if (!data?.length) return { line: "", area: "" };
    const min = Math.min(...data);
    const max = Math.max(...data);
    const span = max - min || 1;
    const pad = 3;
    const pts = data.map((v, i) => [(i / (data.length - 1)) * width, pad + (1 - (v - min) / span) * (height - pad * 2)]);
    // Catmull-Rom → cubic Bézier for a smooth curve
    let d = `M${pts[0][0].toFixed(2)},${pts[0][1].toFixed(2)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] ?? pts[i];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2] ?? p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(2)},${c1[1].toFixed(2)} ${c2[0].toFixed(2)},${c2[1].toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
    }
    return { line: d, area: `${d} L${width},${height} L0,${height} Z` };
  }, [data, width, height]);

  return (
    <svg ref={ref} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className={className} width="100%" height={height} aria-hidden>
      <defs>
        <linearGradient id={`sg-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <path d={area} fill={`url(#sg-${id})`} style={{ opacity: inView ? 1 : 0, transition: "opacity 0.9s 0.35s var(--ease-out)" }} />}
      <path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        pathLength="1"
        style={{ strokeDasharray: 1, strokeDashoffset: inView ? 0 : 1, transition: "stroke-dashoffset 1.1s var(--ease-out)" }}
      />
    </svg>
  );
}
