"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, PieChart, ArrowLeftRight, Sparkles, ShieldCheck, Trash2, CheckCheck, BellOff } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { useUI } from "@/components/providers/UIProvider";
import { Drawer } from "@/components/ui/Modal";
import { Segmented, EmptyState } from "@/components/ui/primitives";
import { cn, timeAgo } from "@/lib/format";

const KIND = {
  market: { icon: TrendingUp, cls: "text-pos bg-pos/10" },
  portfolio: { icon: PieChart, cls: "text-accent bg-[rgba(var(--accent-rgb),0.12)]" },
  transaction: { icon: ArrowLeftRight, cls: "text-warn bg-warn/10" },
  insight: { icon: Sparkles, cls: "text-accent-2 bg-[rgba(var(--accent-2-rgb),0.12)]" },
  security: { icon: ShieldCheck, cls: "text-fg-2 bg-white/[0.07]" },
};

export function NotificationPanel() {
  const { panel, setPanel } = useUI();
  const { state, dispatch } = useApp();
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const list = state.notifications.filter((n) => (filter === "unread" ? !n.read : true));
  const unread = state.notifications.filter((n) => !n.read).length;
  return (
    <Drawer
      open={panel === "notifications"}
      onClose={() => setPanel(null)}
      title="Notifications"
      headerExtra={
        unread > 0 && (
          <button type="button" onClick={() => dispatch({ type: "notif/readAll" })} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs text-fg-2 hover:bg-white/[0.06] hover:text-fg">
            <CheckCheck size={14} /> Mark all read
          </button>
        )
      }
    >
      <div className="p-4">
        <Segmented
          value={filter}
          onChange={setFilter}
          layoutId="notif-filter"
          ariaLabel="Filter notifications"
          options={[
            { id: "all", label: `All (${state.notifications.length})` },
            { id: "unread", label: `Unread (${unread})` },
          ]}
        />
        <ul className="mt-4 space-y-2">
          <AnimatePresence initial={false}>
            {list.map((n, i) => {
              const k = KIND[n.kind] ?? KIND.portfolio;
              return (
                <motion.li
                  key={n.id}
                  layout
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0, transition: { delay: i * 0.04 } }}
                  exit={{ opacity: 0, x: 60, height: 0, marginTop: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="group relative"
                >
                  <button
                    type="button"
                    onClick={() => {
                      dispatch({ type: "notif/read", id: n.id });
                      setPanel(null);
                      if (n.href) router.push(n.href);
                    }}
                    className={cn("flex w-full gap-3 rounded-2xl border p-3.5 pr-10 text-left transition-colors", n.read ? "border-transparent bg-white/[0.02] hover:bg-white/[0.05]" : "border-white/[0.08] bg-white/[0.05] hover:bg-white/[0.08]")}
                  >
                    <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", k.cls)}>
                      <k.icon size={16} />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-[13px] font-medium text-fg">{n.title}</span>
                        {!n.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-fg-2">{n.body}</span>
                      <span className="mt-1 block text-[11px] text-muted">{timeAgo(n.ts)}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label="Delete notification"
                    onClick={() => dispatch({ type: "notif/remove", id: n.id })}
                    className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-lg text-muted opacity-0 transition-all hover:bg-neg/10 hover:text-neg focus:opacity-100 group-hover:opacity-100"
                  >
                    <Trash2 size={14} />
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        {list.length === 0 && <EmptyState icon={BellOff} title="You're all caught up" description="New alerts about your portfolio and markets will appear here." />}
      </div>
    </Drawer>
  );
}
