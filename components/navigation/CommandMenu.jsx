"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, CornerDownLeft, Zap, ArrowRight } from "lucide-react";
import { useUI } from "@/components/providers/UIProvider";
import { useActions } from "@/hooks/useActions";
import { useHotkey } from "@/hooks/useMisc";
import { searchAll } from "@/lib/search";
import { AssetLogo, Kbd, ChangePill } from "@/components/ui/primitives";
import { assetChange } from "@/lib/series";
import { cn } from "@/lib/format";

/** Global command palette (Ctrl/Cmd + K). */
export function CommandMenu() {
  const { commandOpen, setCommandOpen } = useUI();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const run = useActions();
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useHotkey("mod+k", useCallback(() => setCommandOpen((o) => !o), [setCommandOpen]));

  const results = useMemo(() => searchAll(q, { limit: 6 }), [q]);
  const groups = [
    { name: "Assets", items: results.assets.map((a) => ({ id: "a" + a.symbol, a, go: () => router.push(`/investments/${a.symbol}`) })) },
    { name: "Navigate", items: results.pages.map((p) => ({ id: "p" + p.href, p, go: () => router.push(p.href) })) },
    { name: "Actions", items: results.actions.map((x) => ({ id: "x" + x.id, x, go: () => run(x.id) })) },
  ].filter((g) => g.items.length);
  const flat = groups.flatMap((g) => g.items);

  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    if (commandOpen) {
      setQ("");
      window.__lenis?.stop();
      setTimeout(() => inputRef.current?.focus(), 30);
      return () => window.__lenis?.start();
    }
  }, [commandOpen]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (item) => {
    setCommandOpen(false);
    setTimeout(item.go, 80);
  };

  const onKey = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % Math.max(flat.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + flat.length) % Math.max(flat.length, 1));
    } else if (e.key === "Enter" && flat[active]) {
      e.preventDefault();
      choose(flat[active]);
    } else if (e.key === "Escape") setCommandOpen(false);
  };

  if (typeof document === "undefined") return null;
  let idx = -1;
  return createPortal(
    <AnimatePresence>
      {commandOpen && (
        <div className="fixed inset-0 z-[95] flex items-start justify-center px-3 pt-[10vh]">
          <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCommandOpen(false)} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong relative w-full max-w-xl overflow-hidden rounded-[24px]"
          >
            <div className="ambient -left-16 -top-20 h-48 w-48 opacity-40" />
            <div className="relative flex items-center gap-3 border-b border-white/[0.07] px-5">
              <Search size={18} className="text-accent" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onKey}
                placeholder="Search assets, pages and actions…"
                aria-label="Command search"
                aria-controls="cmd-list"
                aria-activedescendant={flat[active] ? `cmd-${flat[active].id}` : undefined}
                className="h-14 flex-1 bg-transparent text-[15px] text-fg outline-none placeholder:text-muted"
              />
              <Kbd>Esc</Kbd>
            </div>
            <div ref={listRef} id="cmd-list" role="listbox" data-lenis-prevent className="relative max-h-[55vh] overflow-y-auto p-2">
              {flat.length === 0 && <p className="px-3 py-10 text-center text-sm text-muted">No results for “{q}”. Try “NVDA”, “report” or “settings”.</p>}
              {groups.map((g) => (
                <div key={g.name} className="mb-1">
                  <p className="px-3 pb-1 pt-2 text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">{g.name}</p>
                  {g.items.map((item) => {
                    idx += 1;
                    const i = idx;
                    const on = i === active;
                    return (
                      <button
                        key={item.id}
                        id={`cmd-${item.id}`}
                        data-idx={i}
                        role="option"
                        aria-selected={on}
                        type="button"
                        onMouseMove={() => setActive(i)}
                        onClick={() => choose(item)}
                        className={cn("relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors", on ? "text-fg" : "text-fg-2")}
                      >
                        {on && <motion.span layoutId="cmd-active" className="absolute inset-0 rounded-xl bg-white/[0.07]" transition={{ type: "spring", stiffness: 600, damping: 40 }} />}
                        {item.a && (
                          <>
                            <AssetLogo asset={item.a} size={30} className="relative" />
                            <span className="relative min-w-0 flex-1 truncate">
                              <span className="font-medium text-fg">{item.a.symbol}</span>
                              <span className="text-muted"> · {item.a.name}</span>
                            </span>
                            <ChangePill value={assetChange(item.a).pct} className="relative" />
                          </>
                        )}
                        {item.p && (
                          <>
                            <span className="relative grid h-[30px] w-[30px] place-items-center rounded-lg border border-white/10 bg-white/[0.04]">
                              <item.p.icon size={15} />
                            </span>
                            <span className="relative flex-1">{item.p.label}</span>
                            <ArrowRight size={14} className="relative text-muted" />
                          </>
                        )}
                        {item.x && (
                          <>
                            <span className="relative grid h-[30px] w-[30px] place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-accent">
                              <Zap size={15} />
                            </span>
                            <span className="relative flex-1">{item.x.label}</span>
                            <span className="relative text-[11px] text-muted">{item.x.hint}</span>
                          </>
                        )}
                        {on && <CornerDownLeft size={13} className="relative text-muted" />}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="relative flex items-center gap-4 border-t border-white/[0.07] px-5 py-2.5 text-[11px] text-muted">
              <span className="flex items-center gap-1">
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd> navigate
              </span>
              <span className="flex items-center gap-1">
                <Kbd>↵</Kbd> open
              </span>
              <span className="ml-auto">Prices are demonstration data</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
