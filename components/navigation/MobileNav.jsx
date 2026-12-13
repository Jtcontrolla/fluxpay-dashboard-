"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { LayoutDashboard, PieChart, Globe2, ArrowLeftRight, Grid2x2 } from "lucide-react";
import { useUI } from "@/components/providers/UIProvider";
import { Drawer } from "@/components/ui/Modal";
import { NavList, SidebarFooter } from "./Sidebar";
import { LogoMark, Wordmark } from "@/components/ui/Logo";
import { QuickActionMenu } from "./Topbar";
import { isActive } from "@/lib/nav";
import { cn } from "@/lib/format";

export function MobileDrawer() {
  const { panel, setPanel } = useUI();
  const close = () => setPanel(null);
  return (
    <Drawer open={panel === "mobileNav"} onClose={close} side="left" width="max-w-[300px]" label="Navigation">
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center gap-2.5 px-5">
          <LogoMark size={30} />
          <Wordmark />
        </div>
        <div className="flex-1 px-3 pb-3">
          <NavList onNavigate={close} layoutId="nav-active-mobile" />
        </div>
        <div className="p-3">
          <SidebarFooter onNavigate={close} />
        </div>
      </div>
    </Drawer>
  );
}

const DOCK = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/portfolio", label: "Portfolio", icon: PieChart },
  null,
  { href: "/markets", label: "Markets", icon: Globe2 },
  { href: "/transactions", label: "Activity", icon: ArrowLeftRight },
];

/** Compact bottom navigation for phones & small tablets. */
export function MobileDock() {
  const pathname = usePathname();
  const { setPanel } = useUI();
  return (
    <nav data-intro="dock" aria-label="Mobile" className="fixed inset-x-3 bottom-3 z-40 lg:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="glass-strong mx-auto flex max-w-md items-center justify-between rounded-[22px] px-2 py-1.5">
        {DOCK.map((item, i) => {
          if (!item)
            return (
              <div key="fab" className="-mt-7">
                <QuickActionMenu compact align="right" />
              </div>
            );
          const active = isActive(pathname, item.href);
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn("relative flex w-14 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium transition-colors", active ? "text-fg" : "text-muted")}>
              {active && <motion.span layoutId="dock-active" className="absolute inset-0 rounded-xl bg-white/[0.07]" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              <item.icon size={18} className={cn("relative", active && "text-accent")} />
              <span className="relative">{item.label}</span>
            </Link>
          );
        })}
        <button type="button" onClick={() => setPanel("mobileNav")} className="flex w-14 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium text-muted sm:hidden" aria-label="More navigation">
          <Grid2x2 size={18} />
          More
        </button>
      </div>
    </nav>
  );
}
