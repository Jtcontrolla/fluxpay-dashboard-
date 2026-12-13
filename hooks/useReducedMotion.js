"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/providers/AppProvider";

/** True when the OS asks for reduced motion OR the user enabled it in Settings. */
export function useReducedMotion() {
  const { state } = useApp();
  const [os, setOs] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setOs(mq.matches);
    const on = (e) => setOs(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return os || !!state.settings.reduceMotion;
}
