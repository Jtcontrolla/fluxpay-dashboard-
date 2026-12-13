"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/format";

/**
 * A card with a subtle 3D flip revealing supporting information.
 * Used selectively (metric cards, investment cards, insights) — not everywhere.
 */
export function FlipCard({ front, back, className, label = "details", reveal = true }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div data-reveal={reveal ? "" : undefined} className={cn("flip-scene", className)}>
      <div className={cn("flip-inner", flipped && "is-flipped")}>
        <div className="flip-face h-full" inert={flipped || undefined}>
          {front({ flip: () => setFlipped(true) })}
        </div>
        <div className="flip-face flip-back" inert={!flipped || undefined}>
          {back({ unflip: () => setFlipped(false) })}
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        {flipped ? `Showing ${label}` : ""}
      </span>
    </div>
  );
}

export function FlipBackButton({ onClick }) {
  return (
    <button type="button" onClick={onClick} aria-label="Flip back" className="grid h-7 w-7 place-items-center rounded-lg text-fg-2 transition-all hover:-rotate-90 hover:bg-white/[0.07] hover:text-fg">
      <RotateCcw size={14} />
    </button>
  );
}
