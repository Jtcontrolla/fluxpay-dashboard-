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
      gsap.set(els, { opacity: 0, y: 28 });
      const headings = gsap.utils.toArray("[data-split]", scope.current);
      gsap.set(headings, { clipPath: "inset(0 0 100% 0)", y: 18 });
      const parallax = gsap.utils.toArray("[data-parallax]", scope.current);

      const run = contextSafe(() => {
        gsap.to(headings, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.9, ease: "power4.out", stagger: 0.08 });
        ScrollTrigger.batch(els, {
          start: "top 94%",
          once: true,
          interval: 0.08,
          onEnter: (batch) =>
            gsap.to(batch, { opacity: 1, y: 0, duration: 0.85, ease: "power3.out", stagger: 0.07, overwrite: true, clearProps: "transform" }),
        });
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
