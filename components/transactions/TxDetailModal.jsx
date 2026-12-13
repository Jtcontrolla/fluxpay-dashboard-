"use client";

import { ReceiptText, Info } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { StatusPill, CopyButton } from "@/components/ui/primitives";
import { TxIcon, txTitle, txSubtitle } from "./TxRow";
import { describeTx } from "@/data/transactions";
import { cn, formatDateTime, formatQty } from "@/lib/format";
import { downloadText } from "@/lib/reports";

export function TxDetailModal({ tx, open, onClose }) {
  const money = useMoney();
  const { state } = useApp();
  if (!tx) return <Modal open={false} onClose={onClose} title="" />;
  const rows = [
    ["Reference ID", <span key="r" className="flex items-center gap-1 font-mono text-xs">{tx.id}<CopyButton text={tx.id} /></span>],
    ["Date", formatDateTime(tx.date, state.settings.locale)],
    ["Type", tx.type],
    ["Asset", tx.symbol ? `${tx.symbol} · ${txSubtitle(tx)}` : "—"],
    tx.qty != null && ["Quantity", formatQty(tx.qty)],
    tx.price != null && ["Execution price", money(tx.price, { public: true })],
    ["Amount", <span key="a" className={tx.amount >= 0 ? "text-pos" : "text-fg"}>{money(tx.amount, { sign: true })}</span>],
    ["Fee", money(tx.fee ?? 0)],
    tx.realized != null && ["Realized P/L", <span key="p" className={tx.realized >= 0 ? "text-pos" : "text-neg"}>{money(tx.realized, { sign: true })}</span>],
    tx.method && ["Method", tx.method],
    ["Status", <StatusPill key="s" status={tx.status} />],
  ].filter(Boolean);
  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={ReceiptText}
      title="Transaction details"
      description={txTitle(tx)}
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() =>
              downloadText(
                `fluxp-receipt-${tx.id}.txt`,
                [
                  "FluxP — SIMULATED TRANSACTION RECEIPT",
                  "Demonstration data only. Not a financial record.",
                  "",
                  `Reference: ${tx.id}`,
                  `Date: ${new Date(tx.date).toISOString()}`,
                  `Type: ${tx.type}`,
                  `Asset: ${tx.symbol ?? "-"}`,
                  tx.qty != null ? `Quantity: ${tx.qty}` : null,
                  tx.price != null ? `Price (USD): ${tx.price.toFixed(2)}` : null,
                  `Amount (USD): ${tx.amount.toFixed(2)}`,
                  `Fee (USD): ${(tx.fee ?? 0).toFixed(2)}`,
                  `Status: ${tx.status}`,
                  "",
                  describeTx(tx),
                ]
                  .filter((l) => l !== null)
                  .join("\n"),
                "text/plain"
              )
            }
          >
            Download receipt
          </Button>
          <Button variant="primary" onClick={onClose}>
            Close
          </Button>
        </>
      }
    >
      <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
        <TxIcon type={tx.type} size={44} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-fg">{txTitle(tx)}</p>
          <p className="truncate text-xs text-muted">{txSubtitle(tx)}</p>
        </div>
        <p className={cn("tnum text-lg font-semibold", tx.amount >= 0 ? "text-pos" : "text-fg")}>{money(tx.amount, { sign: true })}</p>
      </div>
      <dl className="mt-4 divide-y divide-white/[0.06]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-4 py-2.5 text-sm">
            <dt className="text-fg-2">{k}</dt>
            <dd className="tnum text-right text-fg">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-fg-2">{describeTx(tx)}</p>
      <div className="mt-4 flex gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-xs text-muted">
        <Info size={14} className="mt-px shrink-0" />
        Simulated activity{tx.userCreated ? " created in this demo session" : ""}. No real funds or securities were involved.
      </div>
    </Modal>
  );
}
