"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Wallet, ArrowUpRight, ArrowLeftRight, FileText, Landmark, CreditCard, Building2, CheckCircle2, Info } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { useUI } from "@/components/providers/UIProvider";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Segmented, Select, AssetLogo, ChangePill } from "@/components/ui/primitives";
import { ASSETS, ASSET_MAP } from "@/data/assets";
import { assetChange, RANGES } from "@/lib/series";
import { REPORT_TYPES, buildReportCSV, downloadText } from "@/lib/reports";
import { cn, formatQty } from "@/lib/format";

function SimNotice({ children }) {
  return (
    <div className="flex gap-2.5 rounded-xl border border-warn/20 bg-warn/[0.06] p-3 text-xs leading-relaxed text-fg-2">
      <Info size={15} className="mt-px shrink-0 text-warn" />
      <span>{children}</span>
    </div>
  );
}

function SuccessView({ title, lines, onDone }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-6 text-center">
      <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.05 }} className="relative mb-4 grid h-16 w-16 place-items-center rounded-full bg-pos/10 text-pos">
        <span className="absolute inset-0 rounded-full bg-pos/10 [animation:pulse-ring_1.8s_ease-out_infinite]" />
        <CheckCircle2 size={30} />
      </motion.div>
      <p className="text-lg font-semibold text-fg">{title}</p>
      <div className="mt-2 space-y-1 text-sm text-fg-2">{lines.map((l, i) => <p key={i}>{l}</p>)}</div>
      <Button variant="secondary" className="mt-6" onClick={onDone} data-autofocus>
        Done
      </Button>
    </motion.div>
  );
}

const PRESETS = [250, 1000, 2500, 5000];
const METHODS = [
  { id: "Bank transfer", icon: Landmark, sub: "1–2 business days (simulated)" },
  { id: "Debit card", icon: CreditCard, sub: "Instant (simulated)" },
  { id: "Wire transfer", icon: Building2, sub: "Same day (simulated)" },
];

function FundsModal({ mode, onClose, open }) {
  const { state, dispatch } = useApp();
  const money = useMoney();
  const { toast } = useUI();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState(METHODS[0].id);
  const [done, setDone] = useState(null);
  const [loading, setLoading] = useState(false);
  const n = Number(amount);
  const deposit = mode === "deposit";
  const error = amount && (!(n > 0) ? "Enter a positive amount" : n > 1_000_000 ? "Demo limit is $1,000,000" : !deposit && n > state.cash ? "Exceeds available balance" : null);
  const submit = (e) => {
    e?.preventDefault();
    if (!n || error) return;
    setLoading(true);
    setTimeout(() => {
      dispatch({ type: deposit ? "cash/deposit" : "cash/withdraw", amount: n, method });
      dispatch({ type: "notif/add", payload: { kind: "transaction", title: deposit ? "Simulated deposit completed" : "Simulated withdrawal pending", body: `${money(n, { reveal: true })} via ${method}. No real money moved.`, href: "/transactions" } });
      toast({ title: deposit ? "Funds added (simulation)" : "Withdrawal requested (simulation)", description: "Recorded in your demo transactions." });
      setLoading(false);
      setDone(n);
    }, 700);
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={deposit ? Wallet : ArrowUpRight}
      title={deposit ? "Add funds" : "Withdraw funds"}
      description={`Available balance: ${money(state.cash)}`}
      footer={
        !done && (
          <>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit} disabled={!n || !!error} loading={loading}>
              {deposit ? "Add funds" : "Withdraw"} · simulated
            </Button>
          </>
        )
      }
    >
      {done ? (
        <SuccessView
          title={deposit ? "Funds added" : "Withdrawal requested"}
          lines={[`${money(done, { reveal: true })} via ${method}`, "This is a simulation. No real money has moved."]}
          onDone={onClose}
        />
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <Input label="Amount (USD)" type="number" inputMode="decimal" min="0" step="0.01" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} error={error} data-autofocus suffix={<span className="text-xs text-muted">USD</span>} />
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p} type="button" onClick={() => setAmount(String(p))} className={cn("tnum rounded-full border px-3 py-1.5 text-xs transition-all active:scale-95", n === p ? "border-[rgba(var(--accent-rgb),0.5)] bg-[rgba(var(--accent-rgb),0.12)] text-fg" : "border-white/10 text-fg-2 hover:border-white/20 hover:text-fg")}>
                ${p.toLocaleString()}
              </button>
            ))}
            {!deposit && (
              <button type="button" onClick={() => setAmount(String(Math.floor(state.cash)))} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-fg-2 hover:text-fg">
                Max
              </button>
            )}
          </div>
          <fieldset>
            <legend className="mb-2 text-xs font-medium text-fg-2">{deposit ? "Funding method" : "Destination"}</legend>
            <div className="grid gap-2">
              {METHODS.filter((m) => deposit || m.id !== "Debit card").map((m) => (
                <label key={m.id} className={cn("flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-all", method === m.id ? "border-[rgba(var(--accent-rgb),0.5)] bg-[rgba(var(--accent-rgb),0.07)]" : "border-white/10 hover:border-white/20")}>
                  <input type="radio" name="method" className="sr-only" checked={method === m.id} onChange={() => setMethod(m.id)} />
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/[0.05] text-fg-2">
                    <m.icon size={16} />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm text-fg">{m.id}</span>
                    <span className="block text-xs text-muted">{m.sub}</span>
                  </span>
                  <span className={cn("h-4 w-4 rounded-full border-2 transition-all", method === m.id ? "border-accent bg-accent shadow-[inset_0_0_0_2px_#15161c]" : "border-white/25")} />
                </label>
              ))}
            </div>
          </fieldset>
          <SimNotice>FluxP is a demonstration. This action only updates demo data stored in your browser — no bank, card or account is contacted and no money is transferred.</SimNotice>
        </form>
      )}
    </Modal>
  );
}

function TradeModal({ symbol: initialSymbol = "VOO", side: initialSide = "buy", onClose, open }) {
  const { state, dispatch } = useApp();
  const money = useMoney();
  const { toast } = useUI();
  const [symbol, setSymbol] = useState(initialSymbol);
  const [side, setSide] = useState(initialSide);
  const [mode, setMode] = useState("amount");
  const [input, setInput] = useState("");
  const [done, setDone] = useState(null);
  const [loading, setLoading] = useState(false);
  const asset = ASSET_MAP[symbol];
  const held = state.holdings[symbol]?.qty ?? 0;
  const v = Number(input);
  const qty = mode === "amount" ? (v > 0 ? v / asset.price : 0) : v;
  const total = qty * asset.price;
  const fee = total * 0.001;
  const error =
    input &&
    (!(v > 0)
      ? "Enter a positive value"
      : side === "buy" && total + fee > state.cash
        ? "Exceeds available balance — add funds first"
        : side === "sell" && qty > held + 1e-9
          ? `You hold ${formatQty(held)} ${symbol}`
          : null);
  const ch = assetChange(asset);
  const submit = () => {
    if (!qty || error) return;
    setLoading(true);
    setTimeout(() => {
      const q = +qty.toFixed(asset.category === "Crypto" ? 6 : 4);
      dispatch({ type: side === "buy" ? "trade/buy" : "trade/sell", symbol, qty: q });
      toast({ title: `Simulated ${side} order filled`, description: `${formatQty(q)} ${symbol} at ${money(asset.price, { public: true })}` });
      setLoading(false);
      setDone({ q, total });
    }, 800);
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={ArrowLeftRight}
      size="md"
      title={side === "buy" ? "Invest" : "Sell"}
      description="Simulated order — no real trade will be executed."
      footer={
        !done && (
          <>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit} disabled={!qty || !!error} loading={loading}>
              {side === "buy" ? "Place simulated buy" : "Place simulated sell"}
            </Button>
          </>
        )
      }
    >
      {done ? (
        <SuccessView
          title="Order simulated"
          lines={[`${side === "buy" ? "Bought" : "Sold"} ${formatQty(done.q)} ${symbol} · ${money(done.total, { reveal: true })}`, "Demo holdings updated. No real trade was placed."]}
          onDone={onClose}
        />
      ) : (
        <div className="space-y-5">
          <Segmented value={side} onChange={setSide} layoutId="trade-side" size="md" options={[{ id: "buy", label: "Buy" }, { id: "sell", label: "Sell" }]} ariaLabel="Order side" />
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
            <AssetLogo asset={asset} size={40} />
            <div className="min-w-0 flex-1">
              <Select size="sm" value={symbol} onChange={setSymbol} options={ASSETS.map((a) => ({ value: a.symbol, label: `${a.symbol} — ${a.name}` }))} label={null} />
            </div>
            <div className="text-right">
              <p className="tnum text-sm font-medium text-fg">{money(asset.price, { public: true })}</p>
              <ChangePill value={ch.pct} />
            </div>
          </div>
          <div className="flex items-end gap-2">
            <Input
              className="flex-1"
              label={mode === "amount" ? "Amount (USD)" : `Quantity (${symbol})`}
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              error={error}
              placeholder="0"
              data-autofocus
            />
            <Segmented value={mode} onChange={(m) => { setMode(m); setInput(""); }} layoutId="trade-mode" options={[{ id: "amount", label: "$" }, { id: "qty", label: "Qty" }]} className="mb-[2px] h-11" ariaLabel="Input mode" />
          </div>
          <dl className="space-y-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm">
            {[
              ["Estimated quantity", `${qty ? formatQty(qty) : "0"} ${symbol}`],
              ["Estimated value", money(total, { reveal: true })],
              ["Simulated fee (0.10%)", money(fee, { reveal: true })],
              [side === "buy" ? "Available balance" : "Position held", side === "buy" ? money(state.cash) : `${formatQty(held)} ${symbol}`],
            ].map(([k, val]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="text-fg-2">{k}</dt>
                <dd className="tnum text-fg">{val}</dd>
              </div>
            ))}
          </dl>
          <SimNotice>Orders are simulated against demonstration prices and only change demo data in your browser. FluxP does not execute trades or provide investment advice.</SimNotice>
        </div>
      )}
    </Modal>
  );
}

function ReportModal({ type: initialType = "Performance", onClose, open }) {
  const app = useApp();
  const { toast } = useUI();
  const router = useRouter();
  const [type, setType] = useState(initialType);
  const [period, setPeriod] = useState("1M");
  const [step, setStep] = useState(0); // 0 form, 1 generating, 2 done
  const [progress, setProgress] = useState(0);
  const [report, setReport] = useState(null);
  useEffect(() => {
    if (step !== 1) return;
    let p = 0;
    const t = setInterval(() => {
      p += 7 + Math.random() * 18;
      setProgress(Math.min(100, p));
      if (p >= 100) {
        clearInterval(t);
        const r = { id: "r" + Date.now(), name: REPORT_TYPES.find((x) => x.id === type).label, type, period, format: "CSV", createdAt: Date.now() };
        app.dispatch({ type: "report/add", report: r });
        setReport(r);
        setStep(2);
      }
    }, 120);
    return () => clearInterval(t);
  }, [step, type, period, app]);
  const download = () => {
    const csv = buildReportCSV({ type, period }, { positions: app.positions, summary: app.summary, transactions: app.transactions, allocation: app.allocation, history: app.history });
    downloadText(`fluxp-${type.toLowerCase()}-${period.toLowerCase()}.csv`, csv);
    toast({ title: "Report downloaded", description: "CSV generated from demo data." });
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={FileText}
      title="Generate report"
      description="Export a CSV built from your demo portfolio."
      footer={
        step === 0 ? (
          <>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setStep(1)}>
              Generate
            </Button>
          </>
        ) : step === 2 ? (
          <>
            <Button variant="ghost" onClick={() => { onClose(); router.push("/reports"); }}>
              View all reports
            </Button>
            <Button variant="primary" onClick={download} data-autofocus>
              Download CSV
            </Button>
          </>
        ) : null
      }
    >
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="form" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-4">
            <div className="grid gap-2">
              {REPORT_TYPES.map((r) => (
                <label key={r.id} className={cn("flex cursor-pointer gap-3 rounded-xl border p-3 transition-all", type === r.id ? "border-[rgba(var(--accent-rgb),0.5)] bg-[rgba(var(--accent-rgb),0.07)]" : "border-white/10 hover:border-white/20")}>
                  <input type="radio" name="rtype" className="sr-only" checked={type === r.id} onChange={() => setType(r.id)} />
                  <span className={cn("mt-0.5 h-4 w-4 shrink-0 rounded-full border-2", type === r.id ? "border-accent bg-accent shadow-[inset_0_0_0_2px_#15161c]" : "border-white/25")} />
                  <span>
                    <span className="block text-sm text-fg">{r.label}</span>
                    <span className="block text-xs text-muted">{r.description}</span>
                  </span>
                </label>
              ))}
            </div>
            {(type === "Performance" || type === "Transactions") && (
              <div>
                <p className="mb-2 text-xs font-medium text-fg-2">Period</p>
                <Segmented value={period} onChange={setPeriod} layoutId="report-period" options={RANGES.map((r) => ({ id: r.id, label: r.label }))} ariaLabel="Report period" />
              </div>
            )}
          </motion.div>
        )}
        {step === 1 && (
          <motion.div key="gen" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="py-8 text-center">
            <p className="text-sm text-fg">Compiling {REPORT_TYPES.find((x) => x.id === type).label.toLowerCase()}…</p>
            <div className="mx-auto mt-4 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-white/[0.07]">
              <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--accent),var(--accent-2))] transition-[width] duration-150" style={{ width: `${progress}%` }} />
            </div>
            <p className="tnum mt-2 text-xs text-muted">{Math.round(progress)}%</p>
          </motion.div>
        )}
        {step === 2 && report && <SuccessView key="done" title="Report ready" lines={[`${report.name} · ${report.period}`, "Generated locally from demonstration data."]} onDone={download} />}
      </AnimatePresence>
    </Modal>
  );
}

export function ModalHost() {
  const { modal, closeModal } = useUI();
  const [last, setLast] = useState(modal);
  useEffect(() => {
    if (modal) setLast(modal);
  }, [modal]);
  const shown = modal ?? last;
  if (!shown) return null;
  const open = !!modal;
  const p = shown.props ?? {};
  const common = { open, onClose: closeModal };
  const k = shown.id;
  switch (shown.name) {
    case "addFunds":
      return <FundsModal key={k} {...common} mode="deposit" />;
    case "withdraw":
      return <FundsModal key={k} {...common} mode="withdraw" />;
    case "trade":
      return <TradeModal key={k} {...common} {...p} />;
    case "report":
      return <ReportModal key={k} {...common} {...p} />;
    default:
      return null;
  }
}
