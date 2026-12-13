"use client";

import { useEffect, useState } from "react";
import { useReplayInView } from "./useMisc";
import { isIntroDone, whenIntroDone } from "@/lib/intro";

/** A chart mounts (and therefore animates) when it is on screen after the intro; it unmounts once fully off screen, so it animates again on every return. */
export function useChartReady() {
  const [ref, inView] = useReplayInView(0.15);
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
