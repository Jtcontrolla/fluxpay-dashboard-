"use client";

import { useCallback } from "react";
import { Eye, EyeOff, Plus, ArrowUpRight, Wallet } from "lucide-react";
import { useApp, useMoney, useSettings } from "@/components/providers/AppProvider";
import { useUI } from "@/components/providers/UIProvider";
import { Card } from "@/components/ui/Card";
import { Button, Magnetic } from "@/components/ui/Button";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { ChangePill, InfoTip, DemoTag } from "@/components/ui/primitives";
import { RANGES } from "@/lib/series";
import { cn, formatPct } from "@/lib/format";

export function PortfolioValueCard({ rangeId, rangeSummary }) {
  const { summary } = useApp();
  const money = useMoney();
  const [settings, set] = useSettings();
  const { openModal } = useUI();
  const fmt = useCallback((v) => money(v), [money]);
  const rangeLabel = RANGES.find((r) => r.id === rangeId)?.label ?? rangeId;
  const investedPct = (summary.invested / summary.total) * 100;

  const stats = [
    { label: "Available balance", value: summary.cash, tip: "Uninvested cash you can deploy or withdraw (simulated)." },
    { label: "Invested capital", value: summary.invested, tip: "Current market value of all holdings, at demonstration prices." },
    { label: "Total return", value: summary.totalReturn, sign: true, tip: "Unrealized gains + realized gains from sells + dividends received." },
    { label: "Portfolio growth", pct: summary.growthPct, tip: "Total return divided by the cost basis of current holdings." },
  ];

  return (
    <Card glow strong className="theme-ink relative flex h-full flex-col p-5 sm:p-6">
      <div className="ambient -right-16 -top-20 h-64 w-64" />
      <div className="ambient ambient-2 -bottom-24 -left-10 h-52 w-52 opacity-30" />
      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-ink/10 bg-ink/[0.05] text-accent">
            <Wallet size={15} />
          </span>
          <span className="text-sm text-fg-2">Total portfolio value</span>
          <InfoTip content="Invested capital plus available balance, converted to your display currency. All values are demonstration data." />
        </div>
        <button
          type="button"
          onClick={() => set({ hideBalances: !settings.hideBalances })}
          aria-label={settings.hideBalances ? "Show balances" : "Hide balances"}
          aria-pressed={settings.hideBalances}
          className="grid h-8 w-8 place-items-center rounded-lg text-fg-2 transition-colors hover:bg-ink/[0.06] hover:text-fg"
        >
          {settings.hideBalances ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>

      <div className="relative mt-5">
        <AnimatedNumber value={summary.total} format={fmt} className="tnum block text-[34px] font-semibold leading-none tracking-[-0.035em] text-fg sm:text-[40px]" />
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <ChangePill value={rangeSummary.pct} size="md" />
          <span className={cn("tnum", rangeSummary.abs >= 0 ? "text-pos" : "text-neg")}>{money(rangeSummary.abs, { sign: true })}</span>
          <span className="text-muted">· {rangeLabel === "Today" ? "today" : `past ${rangeLabel}`}</span>
          <DemoTag className="ml-auto" />
        </div>
      </div>

      <div className="relative mt-6">
        <div className="mb-2 flex justify-between text-[11px] text-muted">
          <span>Invested {formatPct(investedPct, { sign: false, decimals: 1 })}</span>
          <span>Cash {formatPct(100 - investedPct, { sign: false, decimals: 1 })}</span>
        </div>
        <div className="flex h-1.5 gap-1 overflow-hidden rounded-full">
          <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--accent),var(--accent-2))] transition-[width] duration-700" style={{ width: `${investedPct}%` }} />
          <div className="h-full flex-1 rounded-full bg-ink/15" />
        </div>
      </div>

      <dl className="relative mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
        {stats.map((s) => (
          <div key={s.label} className="min-w-0">
            <dt className="flex items-center gap-1 text-xs text-muted">
              {s.label}
              <InfoTip content={s.tip} />
            </dt>
            <dd className={cn("tnum mt-1 truncate text-[15px] font-medium", s.sign ? (s.value >= 0 ? "text-pos" : "text-neg") : s.pct != null ? (s.pct >= 0 ? "text-pos" : "text-neg") : "text-fg")}>
              {s.pct != null ? formatPct(s.pct) : money(s.value, { sign: s.sign })}
            </dd>
          </div>
        ))}
      </dl>

      <div className="relative mt-auto flex gap-2 pt-6">
        <Magnetic className="flex-1">
          <Button variant="primary" className="w-full" onClick={() => openModal("addFunds")}>
            <Plus size={16} /> Add funds
          </Button>
        </Magnetic>
        <Magnetic className="flex-1">
          <Button variant="secondary" className="w-full" onClick={() => openModal("withdraw")}>
            <ArrowUpRight size={16} /> Withdraw
          </Button>
        </Magnetic>
      </div>
    </Card>
  );
}
