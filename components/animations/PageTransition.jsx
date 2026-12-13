"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { navIndex } from "@/lib/nav";
import { whenIntroDone } from "@/lib/intro";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

let lastIndex = null;

/**
 * Directional page transition (Framer Motion) + scroll-triggered reveals (GSAP).
 * Moving "down" the navigation slides content in from the right, "up" from the left.
 */
export function PageTransition({ children }) {
  const pathname = usePathname();
  const scope = useRef(null);
  const reduce = useReducedMotion();
  const idx = navIndex(pathname);
  const dirRef = useRef(lastIndex === null ? 0 : idx === lastIndex ? 0 : idx > lastIndex ? 1 : -1);
  lastIndex = idx;

  useGSAP(
    (ctx, contextSafe) => {
      if (reduce) return;
      const all = gsap.utils.toArray("[data-reveal]", scope.current);
      const els = all.filter((el) => !el.parentElement?.closest("[data-reveal]"));
      // Sticky elements stay on screen while ScrollTrigger thinks they've scrolled away,
      // so they reveal once instead of replaying.
      const isSticky = (el) => {
        for (let n = el; n && n !== scope.current; n = n.parentElement) if (getComputedStyle(n).position === "sticky") return true;
        return false;
      };
      const replay = els.filter((el) => !isSticky(el));
      const once = els.filter(isSticky);
      gsap.set(els, { opacity: 0, y: 28 });
      const headings = gsap.utils.toArray("[data-split]", scope.current);
      gsap.set(headings, { clipPath: "inset(0 0 100% 0)", y: 18 });
      const parallax = gsap.utils.toArray("[data-parallax]", scope.current);

      // Reveal on entry from either direction; reset once the element has left the viewport,
      // so the animation plays again every time it scrolls back in.
      const show = (batch, from) =>
        gsap.fromTo(batch, { opacity: 0, y: from }, { opacity: 1, y: 0, duration: 0.85, ease: "power3.out", stagger: 0.07, overwrite: true, clearProps: "transform" });
      const hide = (batch, y) => gsap.set(batch, { opacity: 0, y, overwrite: true });

      const run = contextSafe(() => {
        headings.forEach((h) =>
          ScrollTrigger.create({
            trigger: h,
            start: "top 96%",
            end: "bottom top",
            onEnter: () => gsap.to(h, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.9, ease: "power4.out", overwrite: true }),
            onEnterBack: () => gsap.to(h, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.9, ease: "power4.out", overwrite: true }),
            onLeave: () => gsap.set(h, { clipPath: "inset(0 0 100% 0)", y: 18, overwrite: true }),
            onLeaveBack: () => gsap.set(h, { clipPath: "inset(0 0 100% 0)", y: 18, overwrite: true }),
          })
        );
        if (replay.length)
          ScrollTrigger.batch(replay, {
            start: "top 96%",
            end: "bottom top",
            interval: 0.08,
            onEnter: (batch) => show(batch, 28),
            onEnterBack: (batch) => show(batch, -28),
            onLeave: (batch) => hide(batch, -28),
            onLeaveBack: (batch) => hide(batch, 28),
          });
        if (once.length)
          ScrollTrigger.batch(once, { start: "top 96%", once: true, onEnter: (batch) => show(batch, 28) });
        parallax.forEach((el) => {
          gsap.to(el, {
            yPercent: Number(el.dataset.parallax) || -12,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          });
        });
        ScrollTrigger.refresh();
      });
      whenIntroDone().then(run);
    },
    { scope, dependencies: [pathname, reduce] }
  );

  return (
    <motion.div
      ref={scope}
      key={pathname}
      initial={reduce ? false : { opacity: 0, x: dirRef.current * 28 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      onAnimationComplete={() => {
        if (scope.current) scope.current.style.transform = "";
      }}
    >
      {children}
    </motion.div>
  );
}
