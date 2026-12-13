"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";
import { useUI } from "@/components/providers/UIProvider";
import { Modal } from "./Modal";
import { Button } from "./Button";
import { cn } from "@/lib/format";

const ICONS = { success: CheckCircle2, warn: AlertTriangle, error: XCircle, info: Info };
const TONES = { success: "text-pos", warn: "text-warn", error: "text-neg", info: "text-accent" };

export function Toaster() {
  const { toasts, dismissToast } = useUI();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-3 bottom-24 z-[90] flex flex-col items-center gap-2 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:items-end lg:bottom-6">
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const Icon = ICONS[t.tone] ?? Info;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="glass-strong pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-2xl p-4 pr-10"
              role="status"
            >
              <Icon size={18} className={cn("mt-0.5 shrink-0", TONES[t.tone])} />
              <div className="min-w-0">
                <p className="text-sm font-medium text-fg">{t.title}</p>
                {t.description && <p className="mt-0.5 text-xs leading-relaxed text-fg-2">{t.description}</p>}
              </div>
              <button type="button" aria-label="Dismiss notification" onClick={() => dismissToast(t.id)} className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-lg text-muted hover:bg-white/[0.07] hover:text-fg">
                <X size={14} />
              </button>
              <motion.span
                className="absolute bottom-0 left-0 h-[2px] bg-[linear-gradient(90deg,var(--accent),var(--accent-2))]"
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: (t.duration ?? 3800) / 1000, ease: "linear" }}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export function ConfirmHost() {
  const { confirm, setConfirm } = useUI();
  const close = (v) => {
    confirm?.resolve(v);
    setConfirm(null);
  };
  return (
    <Modal
      open={!!confirm}
      onClose={() => close(false)}
      size="sm"
      title={confirm?.title ?? "Are you sure?"}
      description={confirm?.description}
      icon={confirm?.tone === "danger" ? AlertTriangle : Info}
      footer={
        <>
          <Button variant="ghost" onClick={() => close(false)}>
            {confirm?.cancelLabel ?? "Cancel"}
          </Button>
          <Button variant={confirm?.tone === "danger" ? "danger" : "primary"} onClick={() => close(true)} data-autofocus>
            {confirm?.confirmLabel ?? "Confirm"}
          </Button>
        </>
      }
    >
      {confirm?.body && <div className="text-sm text-fg-2">{confirm.body}</div>}
    </Modal>
  );
}
