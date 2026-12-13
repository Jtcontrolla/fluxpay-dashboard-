"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Search,
  Menu,
  Plus,
  Wallet,
  ArrowUpRight,
  Compass,
  PieChart,
  FileText,
  User,
  Settings,
  Shield,
  LogOut,
  Eye,
  EyeOff,
  Command,
  CornerDownLeft,
} from "lucide-react";
import { useApp, useSettings } from "@/components/providers/AppProvider";
import { useUI } from "@/components/providers/UIProvider";
import { useActions } from "@/hooks/useActions";
import { Popover, MenuItem } from "@/components/ui/Popover";
import { Avatar } from "@/components/ui/Avatar";
import { AssetLogo, Kbd } from "@/components/ui/primitives";
import { LogoMark } from "@/components/ui/Logo";
import { searchAll } from "@/lib/search";
import { greeting, usMarketStatus } from "@/lib/market";
import { cn, formatDate } from "@/lib/format";
import { useClickOutside } from "@/hooks/useMisc";

function MarketStatus() {
  const [status, setStatus] = useState(() => usMarketStatus());
  useEffect(() => {
    const t = setInterval(() => setStatus(usMarketStatus()), 30000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-2.5 pr-3 xl:flex" title={status.detail}>
      <span className={cn("pulse-dot h-1.5 w-1.5 rounded-full", status.open ? "bg-pos text-pos" : status.pre ? "bg-warn text-warn" : "bg-muted text-muted")} />
      <span className="text-xs text-fg-2">{status.label}</span>
    </div>
  );
}

function ExpandingSearch() {
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const ref = useRef(null);
  const inputRef = useRef(null);
  const router = useRouter();
  const run = useActions();
  const { setCommandOpen } = useUI();
  const results = useMemo(() => searchAll(q, { limit: 4 }), [q]);
  useClickOutside(ref, () => setFocused(false), focused);

  const flat = [
    ...results.assets.map((a) => ({ kind: "asset", key: a.symbol, go: () => router.push(`/investments/${a.symbol}`), a })),
    ...results.pages.map((p) => ({ kind: "page", key: p.href, go: () => router.push(p.href), p })),
    ...results.actions.map((x) => ({ kind: "action", key: x.id, go: () => run(x.id), x })),
  ];
  const [active, setActive] = useState(0);
  useEffect(() => setActive(0), [q]);

  const choose = (item) => {
    item.go();
    setQ("");
    setFocused(false);
    inputRef.current?.blur();
  };

  return (
    <div ref={ref} className="relative hidden md:block">
      <motion.div
        animate={{ width: focused ? 380 : 240 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "flex h-10 items-center gap-2 rounded-full border bg-white/[0.035] px-3.5 transition-[border-color,box-shadow,background] duration-300",
          focused ? "border-[rgba(var(--accent-rgb),0.5)] bg-white/[0.06] shadow-[0_0_0_4px_rgba(var(--accent-rgb),0.1)]" : "border-white/10 hover:border-white/20"
        )}
      >
        <Search size={15} className={cn("shrink-0 transition-colors", focused ? "text-accent" : "text-muted")} />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setFocused(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, flat.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter" && flat[active]) choose(flat[active]);
            else if (e.key === "Escape") {
              setFocused(false);
              inputRef.current?.blur();
            }
          }}
          placeholder="Search assets, pages, actions…"
          aria-label="Search"
          className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-fg outline-none placeholder:text-muted"
        />
        <button type="button" onClick={() => setCommandOpen(true)} className="hidden shrink-0 items-center gap-0.5 lg:flex" aria-label="Open command menu">
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </button>
      </motion.div>
      <AnimatePresence>
        {focused && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong absolute left-0 top-full z-50 mt-2 w-[380px] overflow-hidden rounded-2xl p-2"
            role="listbox"
          >
            {flat.length === 0 && <p className="px-3 py-6 text-center text-sm text-muted">No results for “{q}”</p>}
            {results.assets.length > 0 && <p className="px-3 pb-1 pt-2 text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">Assets</p>}
            {flat.map((item, i) => {
              const header =
                item.kind === "page" && i === results.assets.length ? "Pages" : item.kind === "action" && i === results.assets.length + results.pages.length ? "Actions" : null;
              return (
                <div key={item.kind + item.key}>
                  {header && <p className="px-3 pb-1 pt-3 text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">{header}</p>}
                  <button
                    type="button"
                    role="option"
                    aria-selected={i === active}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(item)}
                    className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[13px] transition-colors", i === active ? "bg-white/[0.07] text-fg" : "text-fg-2")}
                  >
                    {item.kind === "asset" && (
                      <>
                        <AssetLogo asset={item.a} size={28} />
                        <span className="flex-1 truncate">
                          <span className="font-medium text-fg">{item.a.symbol}</span> <span className="text-muted">· {item.a.name}</span>
                        </span>
                      </>
                    )}
                    {item.kind === "page" && (
                      <>
                        <item.p.icon size={16} className="text-muted" />
                        <span className="flex-1">{item.p.label}</span>
                      </>
                    )}
                    {item.kind === "action" && (
                      <>
                        <Command size={15} className="text-muted" />
                        <span className="flex-1">{item.x.label}</span>
                        <span className="text-[10.5px] text-muted">{item.x.hint}</span>
                      </>
                    )}
                    {i === active && <CornerDownLeft size={13} className="text-muted" />}
                  </button>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function QuickActionMenu({ align = "right", compact = false }) {
  const [open, setOpen] = useState(false);
  const run = useActions();
  const go = (id) => {
    setOpen(false);
    run(id);
  };
  return (
    <Popover
      open={open}
      onClose={() => setOpen(false)}
      align={align}
      width="w-64"
      trigger={
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="menu"
          className={cn(
            "group inline-flex h-10 items-center gap-2 rounded-full bg-[linear-gradient(135deg,var(--accent-2),var(--accent))] font-medium text-[#0b0b10] shadow-[0_10px_30px_-10px_rgba(var(--accent-rgb),0.8)] transition-transform active:scale-95",
            compact ? "w-10 justify-center" : "pl-3 pr-4 text-[13px]"
          )}
        >
          <Plus size={17} className={cn("transition-transform duration-300", open && "rotate-45")} />
          {!compact && <span className="hidden sm:inline">Quick action</span>}
          {compact && <span className="sr-only">Quick actions</span>}
        </button>
      }
    >
      <div role="menu" className="p-1.5">
        <p className="px-3 pb-1 pt-2 text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">Simulated actions</p>
        <MenuItem icon={Wallet} hint="Demo" onClick={() => go("addFunds")}>
          Add funds
        </MenuItem>
        <MenuItem icon={ArrowUpRight} hint="Demo" onClick={() => go("withdraw")}>
          Withdraw funds
        </MenuItem>
        <MenuItem icon={Compass} onClick={() => go("explore")}>
          Explore investments
        </MenuItem>
        <MenuItem icon={PieChart} onClick={() => go("portfolio")}>
          View portfolio
        </MenuItem>
        <MenuItem icon={FileText} onClick={() => go("report")}>
          Generate report
        </MenuItem>
      </div>
    </Popover>
  );
}

function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const { state, dispatch } = useApp();
  const [settings, set] = useSettings();
  const { askConfirm, toast } = useUI();
  const router = useRouter();
  const nav = (href) => {
    setOpen(false);
    router.push(href);
  };
  return (
    <Popover
      open={open}
      onClose={() => setOpen(false)}
      width="w-72"
      trigger={
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" aria-label="Account menu" className="flex items-center gap-2 rounded-full p-0.5 transition-transform hover:scale-[1.03]">
          <Avatar size={38} />
        </button>
      }
    >
      <div className="relative border-b border-white/[0.07] p-4">
        <div className="ambient -right-10 -top-10 h-28 w-28 opacity-50" />
        <div className="relative flex items-center gap-3">
          <Avatar size={44} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-fg">{state.profile.name}</p>
            <p className="truncate text-xs text-muted">{state.profile.email}</p>
            <p className="mt-1 inline-flex rounded-full border border-[rgba(var(--accent-rgb),0.3)] bg-[rgba(var(--accent-rgb),0.1)] px-2 py-px text-[10.5px] font-medium text-accent">{state.plan}</p>
          </div>
        </div>
      </div>
      <div role="menu" className="p-1.5">
        <MenuItem icon={User} onClick={() => nav("/settings?tab=profile")}>
          Profile
        </MenuItem>
        <MenuItem icon={Shield} onClick={() => nav("/settings?tab=security")}>
          Security
        </MenuItem>
        <MenuItem icon={Settings} onClick={() => nav("/settings?tab=preferences")}>
          Preferences
        </MenuItem>
        <MenuItem icon={settings.hideBalances ? Eye : EyeOff} onClick={() => set({ hideBalances: !settings.hideBalances })} hint={settings.hideBalances ? "Hidden" : "Visible"}>
          {settings.hideBalances ? "Show balances" : "Hide balances"}
        </MenuItem>
        <div className="my-1 h-px bg-white/[0.06]" />
        <MenuItem
          icon={LogOut}
          danger
          onClick={async () => {
            setOpen(false);
            const ok = await askConfirm({ title: "Sign out of FluxP?", description: "Your demo preferences stay saved on this device.", confirmLabel: "Sign out" });
            if (ok) {
              dispatch({ type: "auth/signOut" });
              toast({ title: "Signed out", tone: "info" });
            }
          }}
        >
          Sign out
        </MenuItem>
      </div>
    </Popover>
  );
}

export function Topbar() {
  const { state } = useApp();
  const { setPanel, setCommandOpen } = useUI();
  const unread = state.notifications.filter((n) => !n.read).length;
  const now = new Date();
  const first = state.profile.name.split(" ")[0];
  return (
    <header data-intro="topbar" className="sticky top-0 z-30 -mx-4 mb-4 px-4 pb-3 pt-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 lg:pt-4">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-full bg-[color-mix(in_srgb,var(--bg)_78%,transparent)] backdrop-blur-xl [mask-image:linear-gradient(180deg,#000_75%,transparent)] lg:-inset-x-4" />
      <div className="relative flex items-center gap-3">
        <button type="button" onClick={() => setPanel("mobileNav")} aria-label="Open navigation" className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-fg-2 lg:hidden">
          <Menu size={18} />
        </button>
        <Link href="/" className="flex items-center lg:hidden" aria-label="FluxP home">
          <LogoMark size={30} />
        </Link>
        <div className="hidden min-w-0 sm:block">
          <p className="truncate text-[15px] font-medium tracking-[-0.01em] text-fg">
            {greeting(now)}, {first}.
          </p>
          <p className="text-xs text-muted">{formatDate(now, state.settings.locale, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <ExpandingSearch />
          <button type="button" onClick={() => setCommandOpen(true)} aria-label="Search" className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-fg-2 md:hidden">
            <Search size={17} />
          </button>
          <MarketStatus />
          <div className="hidden sm:block">
            <QuickActionMenu />
          </div>
          <button
            type="button"
            onClick={() => setPanel("notifications")}
            aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
            className="group relative grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-fg-2 transition-colors hover:border-white/20 hover:text-fg"
          >
            <Bell size={17} className="origin-top transition-transform group-hover:[animation:bell_0.6s_ease]" />
            <AnimatePresence>
              {unread > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="tnum absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-[#0b0b10] ring-2 ring-bg"
                >
                  {unread}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <ProfileMenu />
        </div>
      </div>
      <style>{`@keyframes bell{0%,100%{transform:rotate(0)}25%{transform:rotate(14deg)}50%{transform:rotate(-10deg)}75%{transform:rotate(6deg)}}`}</style>
    </header>
  );
}
