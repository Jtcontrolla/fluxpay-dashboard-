"use client";

import { useEffect, useState } from "react";
import { useInView } from "./useMisc";
import { isIntroDone, whenIntroDone } from "@/lib/intro";

/** A chart mounts (and therefore animates) once the intro is done and it is on screen. */
export function useChartReady() {
  const [ref, inView] = useInView({ threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  const [intro, setIntro] = useState(isIntroDone());
  useEffect(() => {
    if (intro) return;
    let alive = true;
    whenIntroDone().then(() => alive && setTimeout(() => setIntro(true), 250));
    return () => {
      alive = false;
    };
  }, [intro]);
  return [ref, inView && intro];
}
