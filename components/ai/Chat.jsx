"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowUp, Square, RotateCcw } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { useRisk, usePortfolioRange, useMonthly } from "@/hooks/usePortfolioData";
import { Avatar } from "@/components/ui/Avatar";
import { BarSeries } from "@/components/charts/Charts";
import { DonutChart } from "@/components/charts/DonutChart";
import { PerformanceChart } from "@/components/charts/PerformanceChart";
import { getInsightProvider, SUGGESTED_QUESTIONS } from "@/lib/ai/engine";
import { cn } from "@/lib/format";

function RichText({ text }) {
  // Minimal **bold** + paragraph rendering (no HTML injection).
  return text.split("\n\n").map((para, i) => (
    <p key={i} className={i ? "mt-2.5" : ""}>
      {para.split(/(\*\*[^*]+\*\*)/g).map((seg, j) => (seg.startsWith("**") && seg.endsWith("**") ? <strong key={j} className="font-semibold text-fg">{seg.slice(2, -2)}</strong> : <Fragment key={j}>{seg}</Fragment>))}
    </p>
  ));
}

function InlineChart({ kind }) {
  const app = useApp();
  const money = useMoney();
  const { points } = usePortfolioRange("1Y");
  const monthly = useMonthly(12);
  if (kind === "performance") return <PerformanceChart data={points} rangeId="1Y" money={money} height={170} showYAxis={false} valueLabel="Portfolio" />;
  if (kind === "allocation") return <DonutChart data={app.allocation} money={money} size={150} legend={false} />;
  if (kind === "monthly") return <BarSeries data={monthly} height={170} />;
  if (kind === "contributors")
    return <BarSeries data={[...app.positions].sort((a, b) => b.pl - a.pl).slice(0, 6).map((p) => ({ label: p.symbol, pct: p.pl, tooltipTitle: p.name }))} height={170} format={(v) => money(v, { compact: true, sign: true })} tooltipLabel="P/L" yWidth={60} />;
  if (kind === "risk") return <BarSeries data={app.positions.slice(0, 6).map((p) => ({ label: p.symbol, pct: p.vol * Math.sqrt(252) * 100, tooltipTitle: `${p.name} — annualised volatility`, color: p.tint }))} colorBySign={false} height={170} format={(v) => `${Number(v).toFixed(0)}%`} tooltipLabel="Volatility" />;
  return null;
}

let mid = 0;

export function InsightChat() {
  const app = useApp();
  const risk = useRisk();
  const provider = useMemo(() => getInsightProvider(), []);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: `Hi ${app.state.profile.name.split(" ")[0]} — I can walk you through your **demo portfolio**: performance, what’s driving returns, diversification and risk.\n\nI’m running in demonstration mode, so my answers come from rule-based templates applied to your simulated data rather than a live AI model.`,
      done: true,
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [thinking, setThinking] = useState(false);
  const abortRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const ask = async (question) => {
    const q = question.trim();
    if (!q || busy) return;
    setInput("");
    setBusy(true);
    setThinking(true);
    const uid = ++mid;
    const aid = ++mid;
    setMessages((m) => [...m, { id: uid, role: "user", text: q }]);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await provider.respond(q, { ...app, risk }, { signal: ctrl.signal });
      if (ctrl.signal.aborted) return;
      setThinking(false);
      setMessages((m) => [...m, { id: aid, role: "assistant", text: "", bullets: res.bullets, after: res.after, chart: res.chart, done: false }]);
      let acc = "";
      for await (const chunk of res.stream) {
        acc += chunk;
        const snapshot = acc;
        setMessages((m) => m.map((x) => (x.id === aid ? { ...x, text: snapshot } : x)));
      }
      setMessages((m) => m.map((x) => (x.id === aid ? { ...x, text: res.text, done: true } : x)));
    } finally {
      setThinking(false);
      setBusy(false);
    }
  };

  const stop = () => {
    abortRef.current?.abort();
    setMessages((m) => m.map((x) => (!x.done && x.role === "assistant" ? { ...x, done: true, stopped: true } : x)));
    setBusy(false);
    setThinking(false);
  };

  return (
    <div className="glass card relative flex h-[min(760px,calc(100dvh-180px))] min-h-[560px] flex-col overflow-hidden">
      <div className="ambient -right-24 -top-24 h-72 w-72 opacity-40" />
      <div className="relative flex items-center gap-3 border-b border-white/[0.07] px-5 py-4">
        <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-[linear-gradient(135deg,var(--accent-2),var(--accent))] text-[#0b0b10]">
          <Sparkles size={16} />
          <span className="absolute -inset-1 -z-10 rounded-2xl bg-[rgba(var(--accent-rgb),0.35)] blur-md" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">FluxP Insight Assistant</p>
          <p className="text-xs text-muted">{provider.name} · no AI provider connected</p>
        </div>
        <button
          type="button"
          onClick={() => setMessages((m) => m.slice(0, 1))}
          disabled={busy || messages.length < 2}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs text-fg-2 transition-colors hover:bg-white/[0.06] hover:text-fg disabled:opacity-40"
        >
          <RotateCcw size={13} /> Reset
        </button>
      </div>

      <div ref={listRef} data-lenis-prevent className="relative flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-5" aria-live="polite">
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}>
              {m.role === "user" ? (
                <Avatar size={30} />
              ) : (
                <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-accent">
                  <Sparkles size={14} />
                </span>
              )}
              <div className={cn("max-w-[85%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed", m.role === "user" ? "rounded-tr-md bg-[linear-gradient(135deg,rgba(var(--accent-2-rgb),0.22),rgba(var(--accent-rgb),0.22))] text-fg" : "rounded-tl-md border border-white/[0.07] bg-white/[0.035] text-fg-2")}>
                {m.role === "user" ? m.text : <RichText text={m.text} />}
                {!m.done && <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 animate-pulse bg-accent" />}
                {m.done && m.bullets?.length > 0 && (
                  <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 space-y-1.5">
                    {m.bullets.map((b, i) => (
                      <motion.li key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0, transition: { delay: i * 0.06 } }} className="flex gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                        <span>
                          <RichText text={b} />
                        </span>
                      </motion.li>
                    ))}
                  </motion.ul>
                )}
                {m.done && m.after && (
                  <div className="mt-3">
                    <RichText text={m.after} />
                  </div>
                )}
                {m.done && m.chart && !m.stopped && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 rounded-xl border border-white/[0.06] bg-black/20 p-3">
                    <InlineChart kind={m.chart} />
                  </motion.div>
                )}
                {m.stopped && <p className="mt-2 text-xs text-muted">Response stopped.</p>}
                {m.done && m.role === "assistant" && m.id !== "welcome" && <p className="mt-3 text-[10.5px] uppercase tracking-wider text-muted">Demo insight · based on simulated data · not advice</p>}
              </div>
            </motion.div>
          ))}
          {thinking && (
            <motion.div key="typing" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-3">
              <span className="grid h-[30px] w-[30px] place-items-center rounded-full border border-white/10 bg-white/[0.05] text-accent">
                <Sparkles size={14} />
              </span>
              <span className="flex items-center gap-1 rounded-2xl rounded-tl-md border border-white/[0.07] bg-white/[0.035] px-4 py-3.5" aria-label="Assistant is analysing">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="typing-dot h-1.5 w-1.5 rounded-full bg-fg-2" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
                <span className="ml-2 text-xs text-muted">Analysing demo portfolio…</span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="relative border-t border-white/[0.07] p-3 sm:p-4">
        <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto" data-lenis-prevent>
          {SUGGESTED_QUESTIONS.map((s) => (
            <button key={s} type="button" disabled={busy} onClick={() => ask(s)} className="shrink-0 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-fg-2 transition-all hover:-translate-y-px hover:border-[rgba(var(--accent-rgb),0.45)] hover:text-fg disabled:opacity-40">
              {s}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.035] p-1.5 pl-4 transition-[border-color,box-shadow] focus-within:border-[rgba(var(--accent-rgb),0.5)] focus-within:shadow-[0_0_0_4px_rgba(var(--accent-rgb),0.1)]"
        >
          <label htmlFor="ai-input" className="sr-only">
            Ask about your portfolio
          </label>
          <textarea
            id="ai-input"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                ask(input);
              }
            }}
            placeholder="Ask about performance, risk, diversification…"
            className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent py-2.5 text-sm text-fg outline-none placeholder:text-muted"
          />
          {busy ? (
            <button type="button" onClick={stop} aria-label="Stop response" className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-fg transition-colors hover:bg-white/15">
              <Square size={14} className="fill-current" />
            </button>
          ) : (
            <button type="submit" disabled={!input.trim()} aria-label="Send question" className="grid h-10 w-10 place-items-center rounded-xl bg-[linear-gradient(135deg,var(--accent-2),var(--accent))] text-[#0b0b10] transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100">
              <ArrowUp size={17} />
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

