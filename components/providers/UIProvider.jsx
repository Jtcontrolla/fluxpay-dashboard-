"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

// Global UI state: modals, toasts, command palette, panels.
const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [modal, setModal] = useState(null); // { name, props }
  const [toasts, setToasts] = useState([]);
  const [commandOpen, setCommandOpen] = useState(false);
  const [panel, setPanel] = useState(null); // 'notifications' | 'profile' | 'mobileNav' | 'quick'
  const [confirm, setConfirm] = useState(null);
  const idRef = useRef(0);

  const openModal = useCallback((name, props = {}) => setModal({ name, props, id: Date.now() }), []);
  const closeModal = useCallback(() => setModal(null), []);

  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback(
    (input) => {
      const t = typeof input === "string" ? { title: input } : input;
      const id = ++idRef.current;
      setToasts((list) => [...list.slice(-3), { id, tone: "success", duration: 3800, ...t }]);
      setTimeout(() => dismissToast(id), t.duration ?? 3800);
      return id;
    },
    [dismissToast]
  );

  const askConfirm = useCallback(
    (opts) =>
      new Promise((resolve) => {
        setConfirm({ ...opts, resolve });
      }),
    []
  );

  const value = useMemo(
    () => ({ modal, openModal, closeModal, toasts, toast, dismissToast, commandOpen, setCommandOpen, panel, setPanel, confirm, setConfirm, askConfirm }),
    [modal, openModal, closeModal, toasts, toast, dismissToast, commandOpen, panel, confirm, askConfirm]
  );
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside UIProvider");
  return ctx;
}
