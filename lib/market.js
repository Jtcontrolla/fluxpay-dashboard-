// Real clock-based U.S. market session status (NYSE regular hours, weekdays,
// holidays not modelled). This reflects the time of day only — not live data.

export function usMarketStatus(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).formatToParts(now);
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const wd = get("weekday");
  const h = Number(get("hour")) % 24;
  const m = Number(get("minute"));
  const mins = h * 60 + m;
  const weekend = wd === "Sat" || wd === "Sun";
  if (weekend) return { open: false, label: "Markets closed", detail: "Weekend · opens Monday 9:30 ET" };
  if (mins >= 570 && mins < 960) return { open: true, label: "Markets open", detail: `Closes 16:00 ET · ${Math.floor((960 - mins) / 60)}h ${(960 - mins) % 60}m left` };
  if (mins >= 240 && mins < 570) return { open: false, pre: true, label: "Pre-market", detail: "Regular session opens 9:30 ET" };
  if (mins >= 960 && mins < 1200) return { open: false, pre: true, label: "After hours", detail: "Regular session closed at 16:00 ET" };
  return { open: false, label: "Markets closed", detail: "Opens 9:30 ET" };
}

export function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 5) return "Good evening";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
