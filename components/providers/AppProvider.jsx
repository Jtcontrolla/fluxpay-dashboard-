"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";
import { INITIAL_CASH, INITIAL_HOLDINGS, INITIAL_WATCHLIST, ASSET_MAP } from "@/data/assets";
import { generateTransactions } from "@/data/transactions";
import { initialNotifications } from "@/data/notifications";
import { computePositions, computeSummary, allocationByCategory, portfolioDaily, portfolioIntraday } from "@/lib/portfolio";
import { formatMoney } from "@/lib/format";

const STORAGE_KEY = "fluxp:v1";

// Settings saved before the monochrome rebrand used colour accents and dark surfaces.
const ACCENT_IDS = ["ink", "graphite"];
const SURFACE_IDS = ["studio", "paper", "night"];
function migrateTheme(s = {}) {
  return {
    accent: ACCENT_IDS.includes(s.accent) ? s.accent : "ink",
    surface: SURFACE_IDS.includes(s.surface) ? s.surface : "studio",
  };
}

const DEFAULT_SETTINGS = {
  currency: "USD",
  locale: "en-US",
  accent: "ink",
  surface: "studio",
  glow: "normal",
  hideBalances: false,
  reduceMotion: false,
  sidebarCollapsed: false,
  twoFactor: false,
  notify: { email: true, market: true, portfolio: true, transactions: true, weekly: false, push: true },
  privacy: { analytics: false, personalised: true, publicProfile: false },
};

function createInitialState() {
  return {
    profile: {
      name: "Alex Morgan",
      email: "alex.morgan@fluxp.demo",
      phone: "+1 (415) 555-0134",
      location: "San Francisco, CA",
      bio: "Long-term investor focused on technology and diversified income.",
      avatar: null,
      memberSince: "2022-03-14",
    },
    plan: "Private Wealth",
    cash: INITIAL_CASH,
    holdings: INITIAL_HOLDINGS,
    userTx: [],
    watchlist: INITIAL_WATCHLIST,
    settings: DEFAULT_SETTINGS,
    notifications: initialNotifications(),
    reports: [
      { id: "r-seed-1", name: "Monthly performance summary", type: "Performance", period: "1M", format: "CSV", createdAt: Date.now() - 6 * 864e5 },
      { id: "r-seed-2", name: "Holdings statement", type: "Holdings", period: "ALL", format: "CSV", createdAt: Date.now() - 21 * 864e5 },
    ],
    sessions: [
      { id: "s1", device: "Chrome · Windows", location: "Lagos, NG", lastActive: Date.now(), current: true },
      { id: "s2", device: "Safari · iPhone 15", location: "London, UK", lastActive: Date.now() - 5 * 3600e3 },
      { id: "s3", device: "Firefox · macOS", location: "Berlin, DE", lastActive: Date.now() - 3 * 864e5 },
    ],
    signedOut: false,
  };
}

let txCounter = 1;
function makeRef() {
  txCounter += 1;
  return `FXP-SIM${Date.now().toString(36).slice(-4).toUpperCase()}${txCounter}`;
}

function reducer(state, action) {
  switch (action.type) {
    case "hydrate":
      return { ...state, ...action.payload, settings: { ...DEFAULT_SETTINGS, ...action.payload.settings, ...migrateTheme(action.payload.settings), notify: { ...DEFAULT_SETTINGS.notify, ...action.payload.settings?.notify }, privacy: { ...DEFAULT_SETTINGS.privacy, ...action.payload.settings?.privacy } } };
    case "settings":
      return { ...state, settings: { ...state.settings, ...action.payload } };
    case "profile":
      return { ...state, profile: { ...state.profile, ...action.payload } };
    case "watch/add":
      return state.watchlist.includes(action.symbol) ? state : { ...state, watchlist: [...state.watchlist, action.symbol] };
    case "watch/remove":
      return { ...state, watchlist: state.watchlist.filter((s) => s !== action.symbol) };
    case "watch/reorder":
      return { ...state, watchlist: action.list };
    case "cash/deposit": {
      const tx = { id: makeRef(), date: Date.now(), type: "Deposit", amount: action.amount, status: "Completed", method: action.method, fee: 0, simulated: true, userCreated: true };
      return { ...state, cash: state.cash + action.amount, userTx: [tx, ...state.userTx] };
    }
    case "cash/withdraw": {
      const tx = { id: makeRef(), date: Date.now(), type: "Withdrawal", amount: -action.amount, status: "Pending", method: action.method, fee: 0, simulated: true, userCreated: true };
      return { ...state, cash: state.cash - action.amount, userTx: [tx, ...state.userTx] };
    }
    case "trade/buy": {
      const { symbol, qty } = action;
      const asset = ASSET_MAP[symbol];
      const cost = qty * asset.price;
      const fee = +(cost * 0.001).toFixed(2);
      const prev = state.holdings[symbol] ?? { qty: 0, avgCost: 0 };
      const newQty = prev.qty + qty;
      const avgCost = (prev.qty * prev.avgCost + cost) / newQty;
      const tx = { id: makeRef(), date: Date.now(), type: "Buy", symbol, qty, price: asset.price, amount: -cost, status: "Completed", fee, simulated: true, userCreated: true };
      return { ...state, cash: state.cash - cost - fee, holdings: { ...state.holdings, [symbol]: { qty: newQty, avgCost } }, userTx: [tx, ...state.userTx] };
    }
    case "trade/sell": {
      const { symbol, qty } = action;
      const asset = ASSET_MAP[symbol];
      const prev = state.holdings[symbol];
      if (!prev) return state;
      const proceeds = qty * asset.price;
      const fee = +(proceeds * 0.001).toFixed(2);
      const newQty = +(prev.qty - qty).toFixed(8);
      const holdings = { ...state.holdings };
      if (newQty <= 0) delete holdings[symbol];
      else holdings[symbol] = { ...prev, qty: newQty };
      const tx = { id: makeRef(), date: Date.now(), type: "Sell", symbol, qty, price: asset.price, amount: proceeds, realized: qty * (asset.price - prev.avgCost), status: "Completed", fee, simulated: true, userCreated: true };
      return { ...state, cash: state.cash + proceeds - fee, holdings, userTx: [tx, ...state.userTx] };
    }
    case "notif/read":
      return { ...state, notifications: state.notifications.map((n) => (n.id === action.id ? { ...n, read: true } : n)) };
    case "notif/readAll":
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) };
    case "notif/remove":
      return { ...state, notifications: state.notifications.filter((n) => n.id !== action.id) };
    case "notif/add":
      return { ...state, notifications: [{ id: "n" + Date.now(), ts: Date.now(), read: false, ...action.payload }, ...state.notifications].slice(0, 30) };
    case "report/add":
      return { ...state, reports: [action.report, ...state.reports] };
    case "report/remove":
      return { ...state, reports: state.reports.filter((r) => r.id !== action.id) };
    case "session/revoke":
      return { ...state, sessions: state.sessions.filter((s) => s.id !== action.id) };
    case "session/revokeOthers":
      return { ...state, sessions: state.sessions.filter((s) => s.current) };
    case "auth/signOut":
      return { ...state, signedOut: true };
    case "auth/signIn":
      return { ...state, signedOut: false };
    case "reset":
      return createInitialState();
    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // The provider only mounts client-side (see ClientGate), so localStorage is safe here.
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    const base = createInitialState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return reducer(base, { type: "hydrate", payload: JSON.parse(raw) });
    } catch {}
    return base;
  });

  // Persist (debounced)
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const { notifications, ...rest } = state;
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...rest, notifications }));
      } catch {}
    }, 250);
    return () => clearTimeout(t);
  }, [state]);

  // Apply theme preferences to <html>
  useEffect(() => {
    const el = document.documentElement;
    el.dataset.accent = state.settings.accent;
    el.dataset.surface = state.settings.surface;
    el.dataset.glow = state.settings.glow;
    el.classList.toggle("reduce-motion", !!state.settings.reduceMotion);
    el.lang = state.settings.locale.split("-")[0];
  }, [state.settings.accent, state.settings.surface, state.settings.glow, state.settings.reduceMotion, state.settings.locale]);

  const baseTx = useMemo(() => generateTransactions(), []);
  const transactions = useMemo(() => [...state.userTx, ...baseTx], [state.userTx, baseTx]);
  const positions = useMemo(() => computePositions(state.holdings), [state.holdings]);
  const summary = useMemo(() => computeSummary(positions, state.cash, transactions), [positions, state.cash, transactions]);
  const allocation = useMemo(() => allocationByCategory(positions, state.cash), [positions, state.cash]);
  const history = useMemo(() => ({ daily: portfolioDaily(state.holdings, state.cash), intraday: portfolioIntraday(state.holdings, state.cash) }), [state.holdings, state.cash]);

  const value = useMemo(
    () => ({ state, dispatch, transactions, positions, summary, allocation, history }),
    [state, transactions, positions, summary, allocation, history]
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

export function useSettings() {
  const { state, dispatch } = useApp();
  const set = useCallback((payload) => dispatch({ type: "settings", payload }), [dispatch]);
  return [state.settings, set];
}

/** Currency-aware money formatter that respects the "hide balances" preference. */
export function useMoney() {
  const { state } = useApp();
  const { currency, locale, hideBalances } = state.settings;
  return useCallback(
    (v, opts = {}) => formatMoney(v, { currency, locale, hide: opts.reveal ? false : hideBalances && !opts.public, ...opts }),
    [currency, locale, hideBalances]
  );
}
