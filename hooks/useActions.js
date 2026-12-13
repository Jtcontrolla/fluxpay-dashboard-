"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";
import { useUI } from "@/components/providers/UIProvider";

/** Central dispatcher for quick actions (command menu, FAB, top bar, cards). */
export function useActions() {
  const router = useRouter();
  const { state, dispatch } = useApp();
  const { openModal, toast } = useUI();
  return useCallback(
    (id, payload) => {
      switch (id) {
        case "addFunds":
          return openModal("addFunds");
        case "withdraw":
          return openModal("withdraw");
        case "invest":
          return openModal("trade", { symbol: payload?.symbol ?? "VOO", side: payload?.side ?? "buy" });
        case "explore":
          return router.push("/investments");
        case "portfolio":
          return router.push("/portfolio");
        case "report":
          return openModal("report", payload);
        case "toggleBalances": {
          const next = !state.settings.hideBalances;
          dispatch({ type: "settings", payload: { hideBalances: next } });
          return toast({ title: next ? "Balances hidden" : "Balances visible", tone: "info", duration: 2200 });
        }
        default:
          return undefined;
      }
    },
    [router, openModal, toast, dispatch, state.settings.hideBalances]
  );
}
