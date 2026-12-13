"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { useRisk } from "@/hooks/usePortfolioData";
import { Card } from "@/components/ui/Card";
import { Button, Magnetic } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/primitives";
import { staticInsights } from "@/lib/ai/engine";
import { cn } from "@/lib/format";

const DOT = { warn: "bg-warn", pos: "bg-pos", neg: "bg-neg", accent: "bg-accent", flat: "bg-fg-2" };

export function AIInsightsCard() {
  const app = useApp();
  const risk = useRisk();
  const router = useRouter();
  const insights = useMemo(() => staticInsights({ ...app, risk }).slice(0, 3), [app, risk]);
  return (
    <Card glow strong className="relative flex h-full flex-col overflow-hidden p-5 sm:p-6">
      <div className="ambient -left-20 -top-24 h-72 w-72 opacity-60" />
      <div className="ambient ambient-2 -bottom-28 -right-16 h-72 w-72 opacity-50" />
      <div data-parallax="-8" className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full border border-white/[0.06]" />
      <div data-parallax="-14" className="pointer-events-none absolute -right-2 top-4 h-24 w-24 rounded-full border border-white/[0.05]" />
      <div className="relative flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-[linear-gradient(135deg,var(--accent-2),var(--accent))] text-[#0b0b10] shadow-[0_0_24px_rgba(var(--accent-rgb),0.5)]">
          <Sparkles size={15} />
        </span>
        <span className="text-sm text-fg-2">AI Insights</span>
        <DemoTag className="ml-auto">Demo insights</DemoTag>
      </div>
      <h2 className="relative mt-5 text-2xl font-semibold tracking-[-0.03em] text-fg">
        Your portfolio, <span className="text-gradient">understood.</span>
      </h2>
      <p className="relative mt-2 max-w-md text-sm leading-relaxed text-fg-2">Get intelligent insights into your investments and discover patterns in your financial performance.</p>
      <ul className="relative mt-5 space-y-2.5">
        {insights.map((i) => (
          <li key={i.id} className="flex gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3 transition-colors hover:border-white/15 hover:bg-white/[0.05]">
            <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", DOT[i.tone])} />
            <span className="text-[13px] leading-relaxed text-fg-2">{i.body}</span>
          </li>
        ))}
      </ul>
      <div className="relative mt-auto flex items-center gap-3 pt-5">
        <Magnetic>
          <Button variant="primary" onClick={() => router.push("/ai-insights")}>
            Explore AI Insights <ArrowRight size={15} className="transition-transform group-hover/btn:translate-x-0.5" />
          </Button>
        </Magnetic>
        <p className="text-[11px] leading-snug text-muted">Generated from demo data by rule-based templates.</p>
      </div>
    </Card>
  );
}
