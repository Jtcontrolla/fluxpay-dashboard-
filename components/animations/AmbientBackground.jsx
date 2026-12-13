"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 37) % 100,
  top: 55 + ((i * 53) % 45),
  size: 1 + (i % 3),
  delay: (i * 1.7) % 12,
  dur: 14 + (i % 5) * 3,
}));

/**
 * Atmospheric lighting: slow drifting light fields, a few particles and grain.
 * Lighting shifts subtly with scroll position (GSAP ScrollTrigger, scrubbed).
 */
export function AmbientBackground() {
  const root = useRef(null);
  const reduce = useReducedMotion();

  useGSAP(
    () => {
      if (reduce) return;
      gsap.to("[data-bg='a']", {
        yPercent: 35,
        xPercent: -10,
        opacity: 0.55,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1.2 },
      });
      gsap.to("[data-bg='b']", {
        yPercent: -30,
        xPercent: 12,
        opacity: 0.9,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1.6 },
      });
    },
    { scope: root, dependencies: [reduce] }
  );

  return (
    <div ref={root} data-intro="bg" aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_-10%,#15131d_0%,var(--bg)_55%)]" />
      <div data-bg="a" className="absolute -left-[10%] -top-[20%] h-[70vh] w-[70vh]">
        <div
          className="h-full w-full rounded-full blur-[110px] [animation:drift-a_28s_ease-in-out_infinite]"
          style={{ background: "radial-gradient(circle, rgba(var(--accent-rgb),0.28), transparent 65%)", opacity: "var(--glow-strength)" }}
        />
      </div>
      <div data-bg="b" className="absolute -right-[12%] top-[30%] h-[80vh] w-[80vh] opacity-70">
        <div
          className="h-full w-full rounded-full blur-[120px] [animation:drift-b_34s_ease-in-out_infinite]"
          style={{ background: "radial-gradient(circle, rgba(var(--accent-2-rgb),0.2), transparent 65%)", opacity: "var(--glow-strength)" }}
        />
      </div>
      <div className="absolute bottom-[-30%] left-[25%] h-[60vh] w-[60vh] rounded-full bg-[radial-gradient(circle,rgba(124,156,255,0.08),transparent_65%)] blur-[100px]" />
      {!reduce &&
        PARTICLES.map((p, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-white/60"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: p.size,
              height: p.size,
              animation: `float-p ${p.dur}s linear ${p.delay}s infinite`,
              opacity: 0,
            }}
          />
        ))}
      <div className="grain absolute inset-0" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_60%,rgba(0,0,0,0.35))]" />
    </div>
  );
}
