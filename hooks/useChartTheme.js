"use client";

import { useMemo } from "react";
import { useApp } from "@/components/providers/AppProvider";

const INKS = {
  ink: ["#060606", "#4A4A4A"],
  graphite: ["#3A3A3A", "#7A7A7A"],
};

/** Chart colours resolved to hex for the monochrome brand palette (light surfaces, or dark "night"). */
export function useChartTheme() {
  const { state } = useApp();
  const { accent, surface } = state.settings;
  return useMemo(() => {
    const dark = surface === "night";
    const [a, b] = dark ? ["#F4F4F4", "#9A9A9A"] : INKS[accent] ?? INKS.ink;
    return {
      accent: a,
      accent2: b,
      pos: dark ? "#45D6A0" : "#12945F",
      neg: dark ? "#FF687C" : "#D63A4F",
      grid: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.07)",
      axis: dark ? "#6E6E6E" : "#8A8A8A",
      text: dark ? "#A3A3A3" : "#5A5A5A",
      series: dark ? [a, b, "#D0D0D0", "#6E6E6E", "#BDBDBD", "#585858", "#8A8A8A"] : [a, b, "#8A8A8A", "#2E2E2E", "#B0B0B0", "#666666", "#CFCFCF"],
    };
  }, [accent, surface]);
}
