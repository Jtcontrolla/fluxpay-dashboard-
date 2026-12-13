"use client";

import { useCallback, useMemo } from "react";
import { TrendingUp, CalendarDays, Sun, Percent, Info } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { FlipCard, FlipBackButton } from "@/components/ui/FlipCard";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { ChangePill } from "@/components/ui/primitives";
import { Sparkline } from "@/components/charts/Sparkline";
import { HISTORY_DAYS } from "@/lib/series";
import { cn, formatPct } from "@/lib/format";

function useMetrics() {
  const { history, summary } = useApp();
  return useMemo(() => {
    const d = history.daily;
    const end = d[HISTORY_DAYS - 1];
    const at = (n) => d[HISTORY_DAYS - 1 - n];
    const m = end - at(30);
    const mPct = (end / at(30) - 1) * 100;
    const prevM = (at(30) / at(60) - 1) * 100;
    const day = summary.dayChange;
    const dayPct = summary.dayChangePct;
    const prevDayPct = (at(1) / at(2) - 1) * 100;
    const years = (HISTORY_DAYS - 1) / 365;
    const cagr = (Math.pow(end / d[0], 1 / years) - 1) * 100;
    const yoy = (end / at(365) - 1) * 100;
    const cagrPrev = (Math.pow(at(365) / d[0], 1 / (years - 1)) - 1) * 100;
    const spark = (n, len = 40) => d.slice(HISTORY_DAYS - n).filter((_, i, arr) => i % Math.max(1, Math.floor(arr.length / len)) === 0);
    return [
      {
        id: "total",
        label: "Total returns",
        icon: TrendingUp,
        value: summary.totalReturn,
        pct: summary.growthPct,
        compare: `vs. cost basis of ${""}`,
        compareValue: summary.costBasis,
        spark: spark(365),
        back: [
          ["Unrealized gains", summary.unrealized],
          ["Realized gains", summary.realized],
          ["Dividends", summary.dividends],
        ],
        note: "Unrealized + realized + dividends.",
      },
      {
        id: "monthly",
        label: "Monthly returns",
        icon: CalendarDays,
        value: m,
        pct: mPct,
        delta: mPct - prevM,
        compareLabel: "vs. previous month",
        spark: spark(30, 30),
        back: [
          ["Start of period", at(30)],
          ["Current value", end],
          ["Previous month", null, prevM],
        ],
        note: "Change in total portfolio value over 30 days.",
      },
      {
        id: "daily",
        label: "Daily performance",
        icon: Sun,
        value: day,
        pct: dayPct,
        delta: dayPct - prevDayPct,
        compareLabel: "vs. yesterday",
        spark: spark(8, 8),
        back: [
          ["Previous close", at(1)],
          ["Current value", end],
          ["Yesterday", null, prevDayPct],
        ],
        note: "Holdings × change since previous close.",
      },
      {
        id: "annual",
        label: "Annualized returns",
        icon: Percent,
        pct: cagr,
        isPctOnly: true,
        delta: cagr - cagrPrev,
        compareLabel: "vs. prior-year CAGR",
        spark: spark(HISTORY_DAYS),
        back: [
          ["Last 12 months", null, yoy],
          ["3-year CAGR", null, cagr],
          ["Period", "3 years"],
        ],
        note: "Compound annual growth rate over 3 years.",
      },
    ];
  }, [history, summary]);
}

function MetricFront({ m, flip, money }) {
  const fmt = useCallback((v) => (m.isPctOnly ? formatPct(v) : money(v, { sign: true })), [m.isPctOnly, money]);
  return (
    <div className="glass card card-hover glow-border relative flex h-full flex-col overflow-hidden p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-fg-2">
          <m.icon size={15} className="text-accent" />
          {m.label}
        </div>
        <button type="button" onClick={flip} aria-label={`Show details for ${m.label}`} className="grid h-7 w-7 place-items-center rounded-lg text-muted transition-colors hover:bg-white/[0.07] hover:text-fg">
          <Info size={14} />
        </button>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <AnimatedNumber value={m.isPctOnly ? m.pct : m.value} format={fmt} className={cn("tnum block truncate text-2xl font-semibold tracking-[-0.03em]", (m.isPctOnly ? m.pct : m.value) >= 0 ? "text-fg" : "text-neg")} />
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {!m.isPctOnly && <ChangePill value={m.pct} />}
            {m.delta != null && (
              <span className="text-[11px] text-muted">
                <span className={m.delta >= 0 ? "text-pos" : "text-neg"}>{formatPct(m.delta)}</span> {m.compareLabel}
              </span>
            )}
            {m.id === "total" && <span className="text-[11px] text-muted">on {money(m.compareValue, { compact: true })} cost</span>}
          </div>
        </div>
        <div className="w-24 shrink-0">
          <Sparkline data={m.spark} height={44} />
        </div>
      </div>
    </div>
  );
}

function MetricBack({ m, unflip, money }) {
  return (
    <div className="glass-strong card relative flex h-full flex-col overflow-hidden p-5">
      <div className="ambient -right-10 -top-10 h-32 w-32 opacity-40" />
      <div className="relative flex items-center justify-between">
        <p className="text-sm font-medium text-fg">{m.label}</p>
        <FlipBackButton onClick={unflip} />
      </div>
      <dl className="relative mt-3 space-y-1.5 text-xs">
        {m.back.map(([k, v, pct]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className="text-fg-2">{k}</dt>
            <dd className={cn("tnum", pct != null ? (pct >= 0 ? "text-pos" : "text-neg") : "text-fg")}>{pct != null ? formatPct(pct) : typeof v === "number" ? money(v) : v}</dd>
          </div>
        ))}
      </dl>
      <p className="relative mt-auto pt-3 text-[11px] leading-relaxed text-muted">{m.note} Demonstration data.</p>
    </div>
  );
}

export function MetricCards() {
  const metrics = useMetrics();
  const money = useMoney();
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      {metrics.map((m) => (
        <FlipCard key={m.id} className="h-[164px]" label={`${m.label} details`} front={({ flip }) => <MetricFront m={m} flip={flip} money={money} />} back={({ unflip }) => <MetricBack m={m} unflip={unflip} money={money} />} />
      ))}
    </div>
  );
}
