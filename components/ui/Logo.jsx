import { cn } from "@/lib/format";

export function LogoMark({ size = 32, className, animated = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <defs>
        <linearGradient id="fx-g" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--accent-2)" />
          <stop offset="1" stopColor="var(--accent)" />
        </linearGradient>
        <radialGradient id="fx-bg" cx="0.3" cy="0.2" r="1">
          <stop stopColor="#2a2633" />
          <stop offset="1" stopColor="#111217" />
        </radialGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="url(#fx-bg)" stroke="rgba(255,255,255,0.12)" />
      <path data-logo-path d="M10 23.5V13a4.5 4.5 0 0 1 4.5-4.5H23" stroke="url(#fx-g)" strokeWidth="2.6" strokeLinecap="round" pathLength="1" className={cn(animated && "[stroke-dasharray:1] [stroke-dashoffset:1]")} />
      <path data-logo-path d="M10 16.5h7.2c2.2 0 3.6 1.1 4.6 3.1" stroke="url(#fx-g)" strokeWidth="2.6" strokeLinecap="round" pathLength="1" className={cn(animated && "[stroke-dasharray:1] [stroke-dashoffset:1]")} />
      <circle data-logo-dot cx="22.6" cy="23" r="1.9" fill="var(--accent-2)" />
    </svg>
  );
}

export function Wordmark({ className }) {
  return (
    <span className={cn("text-[17px] font-semibold tracking-[-0.03em] text-fg", className)}>
      Flux<span className="text-accent">P</span>
    </span>
  );
}
