"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Counts from the previous value to the new one with GSAP. The first count starts
 * when the element scrolls into view. Text is written directly to the DOM so the
 * tween never triggers React re-renders.
 */
export function AnimatedNumber({ value, format, duration = 1.2, className, delay = 0 }) {
  const ref = useRef(null);
  const current = useRef({ v: 0 });
  const started = useRef(false);
  const reduce = useReducedMotion();
  const fmtRef = useRef(format);
  fmtRef.current = format;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const write = () => (el.textContent = fmtRef.current(current.current.v));
    if (reduce) {
      current.current.v = value;
      write();
      return;
    }
    let tween;
    const run = () => {
      tween = gsap.to(current.current, { v: value, duration: started.current ? 0.7 : duration, delay: started.current ? 0 : delay, ease: "power3.out", onUpdate: write });
      started.current = true;
    };
    if (started.current) {
      run();
      return () => tween?.kill();
    }
    write();
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      tween?.kill();
    };
  }, [value, duration, delay, reduce]);

  // Re-render formatting immediately when the formatter changes (currency / hide toggle)
  useEffect(() => {
    if (ref.current && started.current) ref.current.textContent = format(current.current.v);
  }, [format]);

  return <span ref={ref} className={className} aria-label={format(value)} />;
}
