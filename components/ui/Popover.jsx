"use client";

import { useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useClickOutside } from "@/hooks/useMisc";
import { cn } from "@/lib/format";

/** Anchored dropdown panel with click-outside + Escape handling. */
export function Popover({ open, onClose, trigger, children, align = "right", className, width = "w-72" }) {
  const ref = useRef(null);
  const close = useCallback(() => onClose(), [onClose]);
  useClickOutside(ref, close, open);
  useEffect(() => {
    if (!open) return;
    const on = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", on);
    return () => document.removeEventListener("keydown", on);
  }, [open, close]);
  return (
    <div ref={ref} className="relative">
      {trigger}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -6, scale: 0.98, filter: "blur(2px)" }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: align === "right" ? "top right" : "top left" }}
            className={cn("glass-strong absolute top-full z-50 mt-2 overflow-hidden rounded-2xl", align === "right" ? "right-0" : "left-0", width, className)}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MenuItem({ icon: Icon, children, onClick, hint, danger, as: Tag = "button", ...props }) {
  return (
    <Tag
      type={Tag === "button" ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] transition-colors",
        danger ? "text-neg hover:bg-neg/10" : "text-fg-2 hover:bg-white/[0.06] hover:text-fg"
      )}
      {...props}
    >
      {Icon && <Icon size={16} className="shrink-0 transition-transform duration-200 group-hover:scale-110" />}
      <span className="flex-1">{children}</span>
      {hint && <span className="text-[10.5px] text-muted">{hint}</span>}
    </Tag>
  );
}
