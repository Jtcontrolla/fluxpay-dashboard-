"use client";

import { forwardRef, useRef } from "react";
import { cn } from "@/lib/format";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const variants = {
  primary:
    "text-on-accent bg-[linear-gradient(135deg,var(--accent-2),var(--accent))] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18)] hover:shadow-[0_14px_32px_-12px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.22)] hover:brightness-125",
  secondary: "text-fg bg-ink/[0.06] border border-ink/10 hover:bg-ink/[0.1] hover:border-ink/20",
  ghost: "text-fg-2 hover:text-fg hover:bg-ink/[0.06]",
  outline: "text-fg border border-ink/15 hover:border-[rgba(var(--accent-rgb),0.6)] hover:bg-[rgba(var(--accent-rgb),0.08)]",
  danger: "text-[#ffffff] bg-neg/90 hover:bg-neg shadow-[0_10px_30px_-12px_rgba(214,58,79,0.6)]",
  white: "text-[#0a0a0a] bg-[#ffffff] border border-black/10 hover:bg-[#f2f2f2]",
};
const sizes = {
  xs: "h-7 px-2.5 text-xs gap-1.5 rounded-lg",
  sm: "h-8 px-3 text-[13px] gap-1.5 rounded-[10px]",
  md: "h-10 px-4 text-sm gap-2 rounded-xl",
  lg: "h-12 px-5 text-[15px] gap-2 rounded-2xl",
  icon: "h-10 w-10 rounded-xl",
  iconSm: "h-8 w-8 rounded-[10px]",
};

export const Button = forwardRef(function Button({ variant = "secondary", size = "md", className, children, loading, disabled, ...props }, ref) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "group/btn relative inline-flex select-none items-center justify-center whitespace-nowrap font-medium transition-[background,box-shadow,transform,color,border-color,filter] duration-200 ease-[var(--ease-out)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && <span className="mr-1 h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden />}
      {children}
    </button>
  );
});

/** Subtle magnetic pull toward the cursor. Restrained by design (max ~6px). */
export function Magnetic({ children, strength = 0.22, className }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const onMove = (e) => {
    if (reduce) return;
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * strength;
    const y = (e.clientY - (r.top + r.height / 2)) * strength;
    el.style.transform = `translate3d(${Math.max(-6, Math.min(6, x))}px, ${Math.max(-6, Math.min(6, y))}px, 0)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "translate3d(0,0,0)";
  };
  return (
    <span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("inline-flex transition-transform duration-300 ease-[var(--ease-out)] will-change-transform", className)}
    >
      {children}
    </span>
  );
}

export function IconButton({ label, children, className, size = "icon", variant = "secondary", ...props }) {
  return (
    <Button aria-label={label} title={label} size={size} variant={variant} className={cn("!px-0", className)} {...props}>
      {children}
    </Button>
  );
}
