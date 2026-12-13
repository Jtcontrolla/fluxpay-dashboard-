// FluxP insight engine — DEMONSTRATION MODE.
//
// No AI model is connected. Responses are produced by deterministic templates that
// read the user's demo portfolio (holdings, allocation, simulated history). They are
// observations about demo data, never verified market intelligence or advice.
//
// To connect a real provider later, implement `createProvider()` returning an object
// with the same `respond(question, context)` async-iterator signature (e.g. streaming
// from an API route) and swap it in `getInsightProvider()`.

import { formatMoney, formatPct } from "@/lib/format";
import { monthlyReturns, HISTORY_DAYS } from "@/lib/series";

export const SUGGESTED_QUESTIONS = [
  "How is my portfolio performing?",
  "Which assets contribute most to my returns?",
  "How diversified is my portfolio?",
  "What are the major risks in my holdings?",
  "Compare my monthly and annual performance.",
];

const usd = (v) => formatMoney(v, { compact: Math.abs(v) >= 100000 });

export function buildContext({ positions, summary, allocation, history, risk }) {
  return { positions, summary, allocation, history, risk };
}

export function staticInsights(ctx) {
  const { positions, allocation, risk, history } = ctx;
  const tech = positions.filter((p) => ["Technology", "Semiconductors"].includes(p.sector)).reduce((s, p) => s + p.allocation, 0);
  const d = history.daily;
  const r90 = (d[HISTORY_DAYS - 1] / d[HISTORY_DAYS - 91] - 1) * 100;
  const top = positions[0];
  const stocks = allocation.find((a) => a.name === "Stocks")?.pct ?? 0;
  return [
    {
      id: "tech",
      kind: "Concentration",
      tone: tech > 40 ? "warn" : "accent",
      title: `Technology is ${tech.toFixed(0)}% of invested capital`,
      body: `Your technology holdings account for a significant portion of your portfolio. ${top.symbol} alone is ${top.allocation.toFixed(1)}%.`,
      metric: formatPct(tech, { sign: false, decimals: 1 }),
    },
    {
      id: "perf",
      kind: "Performance",
      tone: r90 >= 0 ? "pos" : "neg",
      title: r90 >= 0 ? "Positive performance over 90 days" : "Negative performance over 90 days",
      body: `Your portfolio has moved ${formatPct(r90)} over the last 90 days of simulated history.`,
      metric: formatPct(r90),
    },
    {
      id: "alloc",
      kind: "Allocation",
      tone: "accent",
      title: "Review concentration risk",
      body: `Equities make up ${stocks.toFixed(0)}% of the total portfolio. Consider reviewing your asset allocation to understand concentration risk.`,
      metric: `${risk.effectiveN.toFixed(1)} eff. holdings`,
    },
    {
      id: "vol",
      kind: "Risk",
      tone: risk.annualVol > 25 ? "warn" : "flat",
      title: `Annualised volatility of ${risk.annualVol.toFixed(1)}%`,
      body: `On a typical day the demo portfolio moves about ±${risk.dailyVol.toFixed(2)}%. Maximum drawdown over 12 months: ${formatPct(risk.drawdown)}.`,
      metric: `${risk.annualVol.toFixed(1)}%`,
    },
  ];
}

function answer(question, ctx) {
  const q = question.toLowerCase();
  const { positions, summary, allocation, history, risk } = ctx;
  const d = history.daily;
  const end = d[HISTORY_DAYS - 1];
  const ret = (n) => (end / d[HISTORY_DAYS - 1 - n] - 1) * 100;

  if (/(perform|doing|how is|return)/.test(q) && !/contribut|most/.test(q)) {
    return {
      text: `Here's a summary of your demo portfolio's performance.\n\nTotal value is **${usd(summary.total)}**, of which **${usd(summary.invested)}** is invested and **${usd(summary.cash)}** is available cash. Total return stands at **${formatMoney(summary.totalReturn, { sign: true })}** (${formatPct(summary.growthPct)} on cost basis).\n\nOver the simulated history: 1 month **${formatPct(ret(30))}**, 3 months **${formatPct(ret(90))}**, 12 months **${formatPct(ret(365))}**.`,
      bullets: [
        `Unrealized gains: ${formatMoney(summary.unrealized, { sign: true })}`,
        `Realized gains: ${formatMoney(summary.realized, { sign: true })}`,
        `Dividends received: ${formatMoney(summary.dividends)}`,
      ],
      chart: "performance",
    };
  }
  if (/contribut|most|best|driver|top/.test(q)) {
    const sorted = [...positions].sort((a, b) => b.pl - a.pl);
    const top = sorted.slice(0, 4);
    const worst = sorted[sorted.length - 1];
    const totalPl = positions.reduce((s, p) => s + p.pl, 0);
    return {
      text: `Your unrealized gains of **${formatMoney(totalPl, { sign: true })}** are concentrated in a few positions. The top contributors are:`,
      bullets: top.map((p) => `**${p.symbol}** — ${formatMoney(p.pl, { sign: true })} (${formatPct(p.plPct)}), ${((p.pl / totalPl) * 100).toFixed(0)}% of total gains`),
      after: `The weakest position is **${worst.symbol}** at ${formatMoney(worst.pl, { sign: true })} (${formatPct(worst.plPct)}).`,
      chart: "contributors",
    };
  }
  if (/diversif|spread|balance/.test(q)) {
    return {
      text: `Your demo portfolio holds **${positions.length} positions** across **${allocation.length} categories**. Weighted by value, it behaves like roughly **${risk.effectiveN.toFixed(1)} equally-sized holdings** (diversification score ${risk.diversification}/100).`,
      bullets: allocation.map((a) => `${a.name}: ${a.pct.toFixed(1)}% (${usd(a.value)})`),
      after: `The three largest positions make up **${risk.top3.toFixed(1)}%** of invested capital.`,
      chart: "allocation",
    };
  }
  if (/risk|danger|volatil|drawdown|exposure/.test(q)) {
    const tech = positions.filter((p) => ["Technology", "Semiconductors"].includes(p.sector)).reduce((s, p) => s + p.allocation, 0);
    const crypto = allocation.find((a) => a.name === "Crypto")?.pct ?? 0;
    return {
      text: "Based on the simulated history, these are the main risk observations for your holdings:",
      bullets: [
        `**Sector concentration** — technology & semiconductors are ${tech.toFixed(0)}% of invested capital.`,
        `**Volatility** — annualised volatility is ${risk.annualVol.toFixed(1)}%, with a 1-day 95% VaR of about ${risk.var95.toFixed(2)}%.`,
        `**Drawdown** — the largest peak-to-trough decline over 12 months was ${formatPct(risk.drawdown)}.`,
        `**Crypto exposure** — ${crypto.toFixed(1)}% of the portfolio is in highly volatile digital assets.`,
      ],
      after: "These are descriptive observations about demo data, not recommendations.",
      chart: "risk",
    };
  }
  if (/month|annual|year|compare/.test(q)) {
    const months = monthlyReturns(d, 12);
    const best = months.reduce((a, b) => (b.pct > a.pct ? b : a));
    const worst = months.reduce((a, b) => (b.pct < a.pct ? b : a));
    const pos = months.filter((m) => m.pct > 0).length;
    return {
      text: `Over the last 12 months the demo portfolio returned **${formatPct(ret(365))}**. ${pos} of 12 months were positive.`,
      bullets: [
        `Average month: ${formatPct(months.reduce((s, m) => s + m.pct, 0) / months.length)}`,
        `Best month: ${best.label} (${formatPct(best.pct)})`,
        `Worst month: ${worst.label} (${formatPct(worst.pct)})`,
        `Latest month: ${formatPct(months[months.length - 1].pct)}`,
      ],
      chart: "monthly",
    };
  }
  return {
    text: "I can describe your demo portfolio's performance, return contributors, diversification, risk profile, or monthly vs. annual results. Try one of the suggested questions below.",
    bullets: [],
  };
}

/** Async generator yielding text chunks to simulate streaming. */
async function* streamText(text, signal) {
  const words = text.split(/(\s+)/);
  for (let i = 0; i < words.length; i += 2) {
    if (signal?.aborted) return;
    await new Promise((r) => setTimeout(r, 14 + Math.random() * 22));
    yield words.slice(i, i + 2).join("");
  }
}

export function getInsightProvider() {
  return {
    name: "FluxP demo engine",
    connected: false,
    async respond(question, ctx, { signal } = {}) {
      await new Promise((r) => setTimeout(r, 650 + Math.random() * 500)); // "thinking"
      const res = answer(question, ctx);
      return { ...res, stream: streamText(res.text, signal) };
    },
  };
}
