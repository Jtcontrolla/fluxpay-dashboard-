"use client";

import { useEffect, useId, useRef } from "react";

import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/format";

function useDialogBehaviour(open, onClose, ref) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    window.__lenis?.stop();
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      const el = ref.current?.querySelector("[data-autofocus]") ?? ref.current?.querySelector("input,select,textarea,button:not([data-close])");
      el?.focus();
    }, 60);
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeRef.current?.();
      }
      if (e.key === "Tab" && ref.current) {
        const f = ref.current.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.__lenis?.start();
      prev?.focus?.();
    };
  }, [open, ref]);
}

export function Modal({ open, onClose, title, description, children, footer, size = "md", icon: Icon }) {
  const ref = useRef(null);
  const titleId = useId();
  useDialogBehaviour(open, onClose, ref);
  if (typeof document === "undefined") return null;
  const widths = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-4xl" };
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className={cn("glass-strong relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px]", widths[size])}
          >
            <div className="ambient -right-20 -top-24 h-56 w-56 opacity-40" />
            <div className="relative flex items-start justify-between gap-4 px-5 pb-2 pt-5 sm:px-6 sm:pt-6">
              <div className="flex items-start gap-3">
                {Icon && (
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-accent">
                    <Icon size={18} />
                  </span>
                )}
                <div>
                  <h2 id={titleId} className="text-lg font-semibold tracking-[-0.02em] text-fg">
                    {title}
                  </h2>
                  {description && <p className="mt-0.5 text-sm text-fg-2">{description}</p>}
                </div>
              </div>
              <button data-close type="button" aria-label="Close dialog" onClick={onClose} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-fg-2 transition-all hover:rotate-90 hover:bg-white/[0.07] hover:text-fg">
                <X size={18} />
              </button>
            </div>
            <div data-lenis-prevent className="relative overflow-y-auto px-5 py-4 sm:px-6">
              {children}
            </div>
            {footer && <div className="relative flex flex-col-reverse gap-2 border-t border-white/[0.07] px-5 py-4 sm:flex-row sm:justify-end sm:px-6">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export function Drawer({ open, onClose, title, children, side = "right", width = "max-w-md", headerExtra, label }) {
  const ref = useRef(null);
  const titleId = useId();
  useDialogBehaviour(open, onClose, ref);
  if (typeof document === "undefined") return null;
  const from = side === "right" ? { x: "100%" } : { x: "-100%" };
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]">
          <motion.div className="absolute inset-0 bg-black/55 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            aria-label={title ? undefined : label}
            initial={from}
            animate={{ x: 0 }}
            exit={from}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={cn("glass-strong absolute top-0 flex h-full w-full flex-col", width, side === "right" ? "right-0 rounded-l-[28px]" : "left-0 rounded-r-[28px]")}
          >
            {title && (
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
                <h2 id={titleId} className="text-base font-semibold tracking-[-0.01em]">
                  {title}
                </h2>
                <div className="flex items-center gap-1">
                  {headerExtra}
                  <button data-close type="button" aria-label="Close panel" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-xl text-fg-2 transition-all hover:rotate-90 hover:bg-white/[0.07] hover:text-fg">
                    <X size={18} />
                  </button>
                </div>
              </div>
            )}
            <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto">
              {children}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
