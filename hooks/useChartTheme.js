"use client";

import { useMemo } from "react";
import { useApp } from "@/components/providers/AppProvider";

const ACCENTS = {
  violet: ["#B98AFF", "#E7A2DC"],
  rose: ["#F29BC4", "#FFC1A8"],
  aurora: ["#6FD8D0", "#9AB8FF"],
  ember: ["#FFAD6B", "#FF8AA0"],
};

/** Chart colours resolved to hex (SVG presentation attributes can't use CSS vars reliably). */
export function useChartTheme() {
  const { state } = useApp();
  const accent = state.settings.accent;
  return useMemo(() => {
    const [a, b] = ACCENTS[accent] ?? ACCENTS.violet;
    return {
      accent: a,
      accent2: b,
      pos: "#45D6A0",
      neg: "#FF687C",
      grid: "rgba(255,255,255,0.06)",
      axis: "#686A78",
      text: "#A0A1AE",
      series: [a, b, "#7C9CFF", "#45D6A0", "#F2C46D", "#FF9F7A", "#8A8B99"],
    };
  }, [accent]);
}
