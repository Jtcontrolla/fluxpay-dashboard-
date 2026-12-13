"use client";

import { useMemo } from "react";
import { useApp } from "@/components/providers/AppProvider";
import { toRangePoints, rangeSummary, assetDaily, assetIntraday, monthlyReturns, HISTORY_DAYS } from "@/lib/series";
import { riskMetrics } from "@/lib/portfolio";
import { ASSET_MAP } from "@/data/assets";

export function usePortfolioRange(rangeId) {
  const { history } = useApp();
  return useMemo(() => {
    const points = toRangePoints(history.daily, history.intraday, rangeId);
    return { points, summary: rangeSummary(points) };
  }, [history, rangeId]);
}

export function useAssetRange(symbol, rangeId) {
  return useMemo(() => {
    const a = ASSET_MAP[symbol];
    if (!a) return { points: [], summary: rangeSummary([]) };
    const points = toRangePoints(assetDaily(a), assetIntraday(a), rangeId);
    return { points, summary: rangeSummary(points) };
  }, [symbol, rangeId]);
}

export function useRisk() {
  const { history, positions } = useApp();
  return useMemo(() => riskMetrics(history.daily, positions), [history, positions]);
}

export function useMonthly(months = 12) {
  const { history } = useApp();
  return useMemo(() => monthlyReturns(history.daily, months), [history, months]);
}

/** Return (%) over the last `days` for the portfolio. */
export function usePeriodReturn(days) {
  const { history } = useApp();
  return useMemo(() => {
    const d = history.daily;
    const end = d[HISTORY_DAYS - 1];
    const start = d[Math.max(0, HISTORY_DAYS - 1 - days)];
    return { abs: end - start, pct: (end / start - 1) * 100, series: d.slice(HISTORY_DAYS - 1 - Math.min(days, 60)) };
  }, [history, days]);
}
