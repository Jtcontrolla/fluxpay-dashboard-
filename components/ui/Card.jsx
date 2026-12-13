"use client";

import { cn } from "@/lib/format";

export function Card({ as: Tag = "section", className, children, hover = true, glow = false, strong = false, reveal = true, ...props }) {
  return (
    <Tag
      data-reveal={reveal ? "" : undefined}
      className={cn(
        "card overflow-hidden",
        strong ? "glass-strong" : "glass",
        hover && "card-hover",
        glow && "glow-border",
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({ title, subtitle, icon: Icon, action, className }) {
  return (
    <div className={cn("flex items-start justify-between gap-3", className)}>
      <div className="flex min-w-0 items-center gap-3">
        {Icon && (
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-fg-2">
            <Icon size={16} strokeWidth={1.8} />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-medium tracking-[-0.01em] text-fg">{title}</h2>
          {subtitle && <p className="mt-0.5 truncate text-xs text-muted">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <header data-reveal className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-2 text-xs font-medium tracking-wide text-accent/90">{eyebrow}</p>}
        <h1 data-split className="text-[28px] font-semibold leading-[1.1] tracking-[-0.03em] text-fg md:text-[34px]">
          {title}
        </h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fg-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
