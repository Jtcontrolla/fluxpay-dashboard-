"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Counts up with GSAP. It counts from zero every time the element scrolls into view
 * (and resets once it has fully left the viewport), and from the previous value to
 * the new one when the value changes while visible. Text is written directly to the
 * DOM so the tween never triggers React re-renders.
 */
export function AnimatedNumber({ value, format, duration = 1.2, className, delay = 0 }) {
  const ref = useRef(null);
  const current = useRef({ v: 0 });
  const started = useRef(false);
  const visible = useRef(false);
  const tween = useRef(null);
  const target = useRef(value);
  target.current = value;
  const reduce = useReducedMotion();
  const fmtRef = useRef(format);
  fmtRef.current = format;

  const write = () => {
    if (ref.current) ref.current.textContent = fmtRef.current(current.current.v);
  };

  // Count from zero on every entry; reset when fully off screen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      current.current.v = target.current;
      started.current = true;
      write();
      return;
    }
    write();
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.2) {
          if (visible.current) return;
          visible.current = true;
          tween.current?.kill();
          current.current.v = 0;
          tween.current = gsap.to(current.current, { v: target.current, duration, delay: started.current ? 0 : delay, ease: "power3.out", onUpdate: write });
          started.current = true;
        } else if (!e.isIntersecting) {
          visible.current = false;
          tween.current?.kill();
          current.current.v = 0;
          write();
        }
      },
      { threshold: [0, 0.2] }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      tween.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, duration, delay]);

  // Value changed while visible: tween from the current number to the new one.
  useEffect(() => {
    if (reduce) {
      current.current.v = value;
      write();
      return;
    }
    if (!visible.current || !started.current) return;
    tween.current?.kill();
    tween.current = gsap.to(current.current, { v: value, duration: 0.7, ease: "power3.out", onUpdate: write });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // Re-render formatting immediately when the formatter changes (currency / hide toggle)
  useEffect(() => {
    if (ref.current && started.current) ref.current.textContent = format(current.current.v);
  }, [format]);

  return <span ref={ref} className={className} aria-label={format(value)} />;
}
