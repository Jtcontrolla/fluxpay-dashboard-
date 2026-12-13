import {
  LayoutDashboard,
  PieChart,
  Compass,
  Globe2,
  Star,
  BarChart3,
  ArrowLeftRight,
  Sparkles,
  FileText,
  Settings,
  LifeBuoy,
} from "lucide-react";

export const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, section: "main" },
  { href: "/portfolio", label: "Portfolio", icon: PieChart, section: "main" },
  { href: "/investments", label: "Investments", icon: Compass, section: "main" },
  { href: "/markets", label: "Markets", icon: Globe2, section: "main" },
  { href: "/watchlist", label: "Watchlist", icon: Star, section: "main" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, section: "main" },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight, section: "main" },
  { href: "/ai-insights", label: "AI Insights", icon: Sparkles, section: "main", badge: "Demo" },
  { href: "/reports", label: "Reports", icon: FileText, section: "main" },
  { href: "/settings", label: "Settings", icon: Settings, section: "secondary" },
  { href: "/help", label: "Help & Support", icon: LifeBuoy, section: "secondary" },
];

export const MOBILE_TABS = ["/", "/portfolio", "/markets", "/transactions"];

export function navIndex(pathname) {
  if (pathname === "/") return 0;
  const i = NAV_ITEMS.findIndex((n) => n.href !== "/" && pathname.startsWith(n.href));
  return i === -1 ? 0 : i;
}

export function isActive(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

export const PAGE_TITLES = Object.fromEntries(NAV_ITEMS.map((n) => [n.href, n.label]));
