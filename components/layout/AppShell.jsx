"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LogIn } from "lucide-react";
import { AppProvider, useApp } from "@/components/providers/AppProvider";
import { UIProvider } from "@/components/providers/UIProvider";
import { Sidebar } from "@/components/navigation/Sidebar";
import { Topbar } from "@/components/navigation/Topbar";
import { MobileDrawer, MobileDock } from "@/components/navigation/MobileNav";
import { NotificationPanel } from "@/components/navigation/NotificationPanel";
import { CommandMenu } from "@/components/navigation/CommandMenu";
import { ModalHost } from "@/components/modals/ModalHost";
import { Toaster, ConfirmHost } from "@/components/ui/Feedback";
import { AmbientBackground } from "@/components/animations/AmbientBackground";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { Preloader } from "@/components/animations/Preloader";
import { LogoMark } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/format";

function SignedOutScreen() {
  const { state, dispatch } = useApp();
  return (
    <div className="grid min-h-dvh place-items-center px-6">
      <AmbientBackground />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="glass-strong relative w-full max-w-sm rounded-[28px] p-8 text-center">
        <div className="ambient -top-16 left-1/2 h-40 w-40 -translate-x-1/2" />
        <LogoMark size={52} className="relative mx-auto" />
        <h1 className="relative mt-5 text-xl font-semibold tracking-[-0.02em]">You’ve signed out</h1>
        <p className="relative mt-2 text-sm text-fg-2">This is a demo session for {state.profile.name}. Sign back in to continue exploring FluxP.</p>
        <Button variant="primary" size="lg" className="relative mt-6 w-full" onClick={() => dispatch({ type: "auth/signIn" })}>
          <LogIn size={17} /> Continue as {state.profile.name.split(" ")[0]}
        </Button>
        <p className="relative mt-4 text-[11px] text-muted">No credentials are required in demo mode.</p>
      </motion.div>
    </div>
  );
}

function Shell({ children }) {
  const { state } = useApp();
  const collapsed = state.settings.sidebarCollapsed;
  if (state.signedOut) return <SignedOutScreen />;
  return (
    <>
      <Preloader />
      <SmoothScroll />
      <AmbientBackground />
      <a href="#main" className="sr-only z-[300] rounded-lg bg-accent px-3 py-2 text-sm text-on-accent focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Sidebar />
      <div className={cn("min-h-dvh transition-[padding] duration-500 ease-[var(--ease-out)]", collapsed ? "lg:pl-[108px]" : "lg:pl-[276px]")}>
        <div className="mx-auto w-full max-w-[1600px] px-4 pb-28 sm:px-6 lg:px-6 lg:pb-10 lg:pr-6 3xl:px-10">
          <Topbar />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <footer className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-ink/[0.06] pt-6 text-[11px] text-muted sm:flex-row">
            <p>© {new Date().getFullYear()} FluxP · Demonstration product. All prices, balances and insights are simulated.</p>
            <p>Not investment advice · No real transactions are executed.</p>
          </footer>
        </div>
      </div>
      <MobileDock />
      <MobileDrawer />
      <NotificationPanel />
      <CommandMenu />
      <ModalHost />
      <ConfirmHost />
      <Toaster />
    </>
  );
}

/** The dashboard is client-rendered: it depends on the user's clock, locale and localStorage. */
export function AppShell({ children }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="fixed inset-0 bg-bg" aria-hidden />;
  return (
    <AppProvider>
      <UIProvider>
        <Shell>{children}</Shell>
      </UIProvider>
    </AppProvider>
  );
}
