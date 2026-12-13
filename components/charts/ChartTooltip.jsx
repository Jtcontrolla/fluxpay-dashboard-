"use client";

import { cn } from "@/lib/format";

export function TooltipShell({ children, className }) {
  return <div className={cn("glass-strong min-w-[160px] rounded-xl px-3 py-2.5 text-xs shadow-2xl", className)}>{children}</div>;
}

export function TooltipRow({ label, value, color, valueClass }) {
  return (
    <div className="flex items-center justify-between gap-4 py-0.5">
      <span className="flex items-center gap-1.5 text-fg-2">
        {color && <span className="h-2 w-2 rounded-full" style={{ background: color }} />}
        {label}
      </span>
      <span className={cn("tnum font-medium text-fg", valueClass)}>{value}</span>
    </div>
  );
}
