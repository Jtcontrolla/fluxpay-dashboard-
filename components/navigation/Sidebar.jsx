"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { PanelLeftClose, PanelLeftOpen, LogOut, Settings } from "lucide-react";
import { NAV_ITEMS, isActive } from "@/lib/nav";
import { useApp, useSettings } from "@/components/providers/AppProvider";
import { useUI } from "@/components/providers/UIProvider";
import { LogoMark, Wordmark } from "@/components/ui/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/format";

export function NavList({ collapsed = false, onNavigate, layoutId = "nav-active" }) {
  const pathname = usePathname();
  const main = NAV_ITEMS.filter((n) => n.section === "main");
  const secondary = NAV_ITEMS.filter((n) => n.section === "secondary");
  const renderItem = (item) => {
    const active = isActive(pathname, item.href);
    const Icon = item.icon;
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={onNavigate}
          aria-current={active ? "page" : undefined}
          title={collapsed ? item.label : undefined}
          className={cn(
            "group relative flex h-10 items-center gap-3 rounded-xl px-3 text-[13.5px] font-medium outline-none transition-colors duration-200",
            active ? "text-fg" : "text-fg-2 hover:text-fg",
            collapsed && "justify-center px-0"
          )}
        >
          {active && (
            <motion.span
              layoutId={layoutId}
              className="absolute inset-0 rounded-xl border border-white/10 bg-[linear-gradient(90deg,rgba(var(--accent-rgb),0.2),rgba(255,255,255,0.04))] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
            >
              <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-accent shadow-[0_0_12px_rgba(var(--accent-rgb),0.9)]" />
            </motion.span>
          )}
          <span className="absolute inset-0 rounded-xl bg-white/[0.04] opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
          <Icon
            size={17}
            strokeWidth={1.8}
            className={cn("relative shrink-0 transition-transform duration-300 ease-[var(--ease-out)] group-hover:-translate-y-px group-hover:scale-110", active && "text-accent")}
          />
          {!collapsed && <span className="relative truncate">{item.label}</span>}
          {!collapsed && item.badge && (
            <span className="relative ml-auto rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-px text-[9.5px] uppercase tracking-wider text-muted">{item.badge}</span>
          )}
        </Link>
      </li>
    );
  };
  return (
    <nav aria-label="Primary" className="flex flex-col gap-6">
      <ul className="flex flex-col gap-1">{main.map(renderItem)}</ul>
      <div>
        {!collapsed && <p className="mb-2 px-3 text-[10.5px] font-medium uppercase tracking-[0.14em] text-muted">General</p>}
        <ul className="flex flex-col gap-1">{secondary.map(renderItem)}</ul>
      </div>
    </nav>
  );
}

export function SidebarFooter({ collapsed, onNavigate }) {
  const { state } = useApp();
  const { askConfirm, toast } = useUI();
  const { dispatch } = useApp();
  const signOut = async () => {
    const ok = await askConfirm({ title: "Sign out of FluxP?", description: "Your demo preferences stay saved on this device.", confirmLabel: "Sign out" });
    if (ok) {
      dispatch({ type: "auth/signOut" });
      toast({ title: "Signed out", tone: "info" });
    }
  };
  return (
    <div className={cn("rounded-2xl border border-white/[0.08] bg-white/[0.03] p-2.5", collapsed && "p-1.5")}>
      <div className={cn("flex items-center gap-2.5", collapsed && "flex-col")}>
        <Link href="/settings" onClick={onNavigate} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl p-1 transition-colors hover:bg-white/[0.04]" title="Profile settings">
          <Avatar size={34} />
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-medium text-fg">{state.profile.name}</span>
              <span className="block truncate text-[11px] text-accent/90">{state.plan}</span>
            </span>
          )}
        </Link>
        <div className={cn("flex gap-0.5", collapsed ? "flex-col" : "")}>
          <Link href="/settings" onClick={onNavigate} aria-label="Settings" className="grid h-8 w-8 place-items-center rounded-lg text-fg-2 transition-all hover:rotate-45 hover:bg-white/[0.06] hover:text-fg">
            <Settings size={15} />
          </Link>
          <button type="button" onClick={signOut} aria-label="Sign out" className="grid h-8 w-8 place-items-center rounded-lg text-fg-2 transition-colors hover:bg-neg/10 hover:text-neg">
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  const [settings, set] = useSettings();
  const collapsed = settings.sidebarCollapsed;
  return (
    <motion.aside
      data-intro="sidebar"
      initial={false}
      animate={{ width: collapsed ? 84 : 252 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="glass fixed inset-y-3 left-3 z-40 hidden flex-col rounded-[26px] lg:flex"
    >
      <div className={cn("flex h-[68px] items-center gap-2.5 px-5", collapsed && "justify-center px-0")}>
        <Link href="/" className="flex items-center gap-2.5 rounded-xl" aria-label="FluxP home">
          <LogoMark size={30} />
          {!collapsed && <Wordmark />}
        </Link>
      </div>
      <div data-lenis-prevent className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        <NavList collapsed={collapsed} />
      </div>
      <div className="space-y-2 p-3">
        <SidebarFooter collapsed={collapsed} />
        <button
          type="button"
          onClick={() => set({ sidebarCollapsed: !collapsed })}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn("flex h-9 w-full items-center gap-2 rounded-xl px-3 text-xs text-muted transition-colors hover:bg-white/[0.05] hover:text-fg", collapsed && "justify-center px-0")}
        >
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          {!collapsed && "Collapse"}
        </button>
      </div>
    </motion.aside>
  );
}
