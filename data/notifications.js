export function initialNotifications() {
  const now = Date.now();
  const h = 3600 * 1000;
  return [
    { id: "n1", kind: "market", title: "NVDA moved +3.1% today", body: "A watchlist asset crossed your 3% movement alert (demo).", ts: now - 0.4 * h, read: false, href: "/investments/NVDA" },
    { id: "n2", kind: "portfolio", title: "Portfolio reached a new high", body: "Your demo portfolio closed at its highest value in the last 90 days.", ts: now - 3 * h, read: false, href: "/portfolio" },
    { id: "n3", kind: "transaction", title: "Deposit pending", body: "A simulated bank transfer is being processed.", ts: now - 7 * h, read: false, href: "/transactions" },
    { id: "n4", kind: "insight", title: "New portfolio insight", body: "Technology concentration is above 50% of invested capital.", ts: now - 26 * h, read: true, href: "/ai-insights" },
    { id: "n5", kind: "security", title: "New sign-in detected", body: "Chrome on Windows · Lagos, NG. If this wasn't you, review sessions.", ts: now - 50 * h, read: true, href: "/settings?tab=security" },
  ];
}
