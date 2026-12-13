"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { LogoMark } from "@/components/ui/Logo";
import { markIntroDone } from "@/lib/intro";

gsap.registerPlugin(useGSAP);

/**
 * Short cinematic intro (~1.6s on first visit per session, ~0.5s afterwards):
 * brand mark draws → wordmark rises → light blooms → shell assembles.
 */
export function Preloader() {
  const root = useRef(null);
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      const reduce =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduce-motion");
      const seen = sessionStorage.getItem("fluxp:intro") === "1";
      sessionStorage.setItem("fluxp:intro", "1");

      const shell = {
        sidebar: document.querySelectorAll("[data-intro='sidebar']"),
        topbar: document.querySelectorAll("[data-intro='topbar']"),
        bg: document.querySelectorAll("[data-intro='bg']"),
        dock: document.querySelectorAll("[data-intro='dock']"),
      };

      const finish = () => {
        markIntroDone();
        setDone(true);
      };

      if (reduce) {
        gsap.to(root.current, { opacity: 0, duration: 0.2, onComplete: finish });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: finish });

      if (!seen) {
        tl.to("[data-logo-path]", { strokeDashoffset: 0, duration: 0.75, stagger: 0.12, ease: "power2.inOut" })
          .from("[data-logo-dot]", { scale: 0, transformOrigin: "center", duration: 0.4, ease: "back.out(2)" }, "-=0.25")
          .from("[data-pl-char]", { yPercent: 110, opacity: 0, duration: 0.55, stagger: 0.04 }, "-=0.45")
          .from("[data-pl-tag]", { opacity: 0, y: 8, duration: 0.4 }, "-=0.3")
          .to("[data-pl-bar]", { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, "-=0.55")
          .to("[data-pl-glow]", { scale: 1.6, opacity: 0.9, duration: 0.8 }, "-=0.9");
      } else {
        tl.set("[data-logo-path]", { strokeDashoffset: 0 }).to("[data-pl-bar]", { scaleX: 1, duration: 0.3 });
      }

      tl.addLabel("exit")
        .to("[data-pl-inner]", { scale: 1.06, opacity: 0, filter: "blur(6px)", duration: 0.5, ease: "power2.in" }, "exit")
        .to(root.current, { opacity: 0, duration: 0.55, ease: "power2.inOut" }, "exit+=0.15")
        .from(shell.bg, { opacity: 0, duration: 1.1 }, "exit")
        .from(shell.sidebar, { x: -36, opacity: 0, duration: 0.8 }, "exit+=0.25")
        .from(shell.topbar, { y: -18, opacity: 0, duration: 0.7 }, "exit+=0.35")
        .from(shell.dock, { y: 40, opacity: 0, duration: 0.7 }, "exit+=0.4")
        .add(() => markIntroDone(), "exit+=0.35");
    },
    { scope: root }
  );

  if (done) return null;
  return (
    <div ref={root} className="fixed inset-0 z-[200] grid place-items-center bg-bg" role="status" aria-label="Loading FluxP">
      <div data-pl-glow className="ambient left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 opacity-40" />
      <div data-pl-inner className="relative flex flex-col items-center">
        <LogoMark size={64} animated />
        <div className="mt-5 flex overflow-hidden text-2xl font-semibold tracking-[-0.04em]">
          {"FluxP".split("").map((c, i) => (
            <span key={i} data-pl-char className={i === 4 ? "inline-block text-accent" : "inline-block text-fg"}>
              {c}
            </span>
          ))}
        </div>
        <p data-pl-tag className="mt-2 text-xs tracking-[0.18em] text-muted">
          WEALTH, IN PERSPECTIVE
        </p>
        <div className="mt-6 h-px w-40 overflow-hidden bg-white/10">
          <div data-pl-bar className="h-full w-full origin-left scale-x-0 bg-[linear-gradient(90deg,var(--accent),var(--accent-2))]" />
        </div>
      </div>
    </div>
  );
}
