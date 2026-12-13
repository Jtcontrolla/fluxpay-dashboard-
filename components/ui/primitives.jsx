"use client";

import { useId, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, ArrowDownRight, ChevronLeft, ChevronRight, Check, Info, Search, X, ChevronDown, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { cn, formatPct } from "@/lib/format";

/* ------------------------------ Badges ------------------------------ */
const toneCls = {
  pos: "text-pos bg-pos/10 border-pos/20",
  neg: "text-neg bg-neg/10 border-neg/20",
  warn: "text-warn bg-warn/10 border-warn/20",
  accent: "text-accent bg-[rgba(var(--accent-rgb),0.1)] border-[rgba(var(--accent-rgb),0.25)]",
  flat: "text-fg-2 bg-white/[0.05] border-white/10",
};

export function Badge({ tone = "flat", children, className, dot }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium", toneCls[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export function ChangePill({ value, className, size = "sm", showIcon = true }) {
  const tone = value > 0 ? "pos" : value < 0 ? "neg" : "flat";
  const Icon = value >= 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={cn("tnum inline-flex items-center gap-0.5 rounded-full border font-medium", toneCls[tone], size === "sm" ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-1 text-xs", className)}>
      {showIcon && <Icon size={size === "sm" ? 12 : 14} strokeWidth={2.2} />}
      {formatPct(value)}
    </span>
  );
}

export function Delta({ value, children, className }) {
  return <span className={cn("tnum", value > 0 ? "text-pos" : value < 0 ? "text-neg" : "text-fg-2", className)}>{children}</span>;
}

export const STATUS_TONE = { Completed: "pos", Pending: "warn", Failed: "neg" };
export function StatusPill({ status }) {
  return (
    <Badge tone={STATUS_TONE[status] ?? "flat"} dot>
      {status}
    </Badge>
  );
}

export function DemoTag({ className, children = "Demo data" }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-muted", className)}>
      {children}
    </span>
  );
}

/* --------------------------- Asset logo tile --------------------------- */
export function AssetLogo({ asset, size = 36, className }) {
  const s = asset?.symbol ?? "?";
  const tint = asset?.tint ?? "#B98AFF";
  return (
    <span
      aria-hidden
      className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-xl border border-white/10 font-semibold tracking-tight text-white", className)}
      style={{
        width: size,
        height: size,
        fontSize: size * (s.length > 3 ? 0.27 : 0.32),
        background: `radial-gradient(120% 120% at 20% 10%, ${tint}55, transparent 60%), linear-gradient(160deg, #22232d, #121318)`,
      }}
    >
      {s.slice(0, 4)}
    </span>
  );
}

/* ------------------------------ Switch ------------------------------ */
export function Switch({ checked, onChange, label, description, id: idProp, disabled }) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <div className="flex items-center justify-between gap-4">
      {(label || description) && (
        <label htmlFor={id} className="min-w-0 cursor-pointer">
          {label && <span className="block text-sm text-fg">{label}</span>}
          {description && <span className="mt-0.5 block text-xs text-muted">{description}</span>}
        </label>
      )}
      <button
        id={id}
        role="switch"
        type="button"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-300",
          checked ? "border-transparent bg-[linear-gradient(135deg,var(--accent-2),var(--accent))]" : "border-white/10 bg-white/[0.08]",
          disabled && "opacity-50"
        )}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 600, damping: 35 }}
          className={cn("absolute top-[3px] h-4 w-4 rounded-full shadow-md", checked ? "right-[3px] bg-[#0b0b10]" : "left-[3px] bg-white")}
        />
      </button>
    </div>
  );
}

export function Checkbox({ checked, onChange, label, className }) {
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-2.5 text-sm text-fg-2 hover:text-fg", className)}>
      <span className="relative">
        <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="grid h-[18px] w-[18px] place-items-center rounded-md border border-white/20 bg-white/[0.04] transition-colors peer-checked:border-transparent peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent/60">
          <AnimatePresence>
            {checked && (
              <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.15 }}>
                <Check size={12} strokeWidth={3} className="text-[#0b0b10]" />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </span>
      {label}
    </label>
  );
}

/* ------------------------- Segmented control ------------------------- */
export function Segmented({ options, value, onChange, size = "sm", className, layoutId, ariaLabel }) {
  const auto = useId();
  const lid = layoutId ?? `seg-${auto}`;
  return (
    <div role="tablist" aria-label={ariaLabel} className={cn("relative inline-flex items-center gap-0.5 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1", className)}>
      {options.map((o) => {
        const opt = typeof o === "string" ? { id: o, label: o } : o;
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            role="tab"
            aria-selected={active}
            type="button"
            onClick={() => onChange(opt.id)}
            className={cn(
              "relative z-0 inline-flex items-center gap-1.5 whitespace-nowrap rounded-[9px] font-medium transition-colors duration-200",
              size === "sm" ? "h-7 px-2.5 text-xs" : "h-9 px-3.5 text-[13px]",
              active ? "text-fg" : "text-muted hover:text-fg-2"
            )}
          >
            {active && (
              <motion.span
                layoutId={lid}
                className="absolute inset-0 -z-10 rounded-[9px] border border-white/10 bg-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            )}
            {opt.icon && <opt.icon size={13} />}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------ Tooltip ------------------------------ */
export function Tooltip({ content, children, side = "top", className }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span
      className={cn("relative inline-flex", className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <span aria-describedby={open ? id : undefined} className="inline-flex">
        {children}
      </span>
      <AnimatePresence>
        {open && (
          <motion.span
            id={id}
            role="tooltip"
            initial={{ opacity: 0, y: side === "top" ? 4 : -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: side === "top" ? 4 : -4, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className={cn(
              "glass-strong pointer-events-none absolute left-1/2 z-50 w-max max-w-[240px] -translate-x-1/2 rounded-xl px-3 py-2 text-left text-xs leading-relaxed text-fg-2",
              side === "top" ? "bottom-full mb-2" : "top-full mt-2"
            )}
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

export function InfoTip({ content, label = "More information" }) {
  return (
    <Tooltip content={content}>
      <button type="button" aria-label={label} className="grid h-5 w-5 place-items-center rounded-full text-muted transition-colors hover:text-fg">
        <Info size={13} />
      </button>
    </Tooltip>
  );
}

/* ------------------------------ Inputs ------------------------------ */
export function Input({ label, hint, error, className, inputClassName, icon: Icon, suffix, id: idProp, ...props }) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-fg-2">
          {label}
        </label>
      )}
      <div
        className={cn(
          "group flex h-11 items-center gap-2 rounded-xl border bg-white/[0.03] px-3 transition-[border-color,box-shadow,background] duration-200 focus-within:bg-white/[0.05] focus-within:shadow-[0_0_0_4px_rgba(var(--accent-rgb),0.12)]",
          error ? "border-neg/60" : "border-white/10 focus-within:border-[rgba(var(--accent-rgb),0.6)]"
        )}
      >
        {Icon && <Icon size={16} className="shrink-0 text-muted transition-colors group-focus-within:text-accent" />}
        <input id={id} aria-invalid={!!error} className={cn("tnum h-full w-full min-w-0 bg-transparent text-sm text-fg outline-none placeholder:text-muted", inputClassName)} {...props} />
        {suffix}
      </div>
      {error ? <p className="text-xs text-neg">{error}</p> : hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = "Search…", className }) {
  return (
    <div className={cn("group flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 transition-[border-color,box-shadow] duration-200 focus-within:border-[rgba(var(--accent-rgb),0.55)] focus-within:shadow-[0_0_0_4px_rgba(var(--accent-rgb),0.1)]", className)}>
      <Search size={15} className="shrink-0 text-muted transition-colors group-focus-within:text-accent" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-full w-full min-w-0 bg-transparent text-sm text-fg outline-none placeholder:text-muted"
      />
      <AnimatePresence>
        {value && (
          <motion.button
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            type="button"
            aria-label="Clear search"
            onClick={() => onChange("")}
            className="grid h-5 w-5 place-items-center rounded-full bg-white/10 text-fg-2 hover:text-fg"
          >
            <X size={11} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Select({ label, value, onChange, options, className, id: idProp, size = "md" }) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-fg-2">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "w-full cursor-pointer appearance-none rounded-xl border border-white/10 bg-white/[0.03] pl-3 pr-9 text-sm text-fg outline-none transition-[border-color,box-shadow] hover:border-white/20 focus:border-[rgba(var(--accent-rgb),0.6)] focus:shadow-[0_0_0_4px_rgba(var(--accent-rgb),0.12)]",
            size === "sm" ? "h-9" : "h-11"
          )}
        >
          {options.map((o) => {
            const opt = typeof o === "string" ? { value: o, label: o } : o;
            return (
              <option key={opt.value} value={opt.value} className="bg-[#15161c]">
                {opt.label}
              </option>
            );
          })}
        </select>
        <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
      </div>
    </div>
  );
}

/* ---------------------------- Pagination ---------------------------- */
export function Pagination({ page, pages, onChange, total, pageSize }) {
  const start = total ? (page - 1) * pageSize + 1 : 0;
  const end = Math.min(page * pageSize, total);
  const nums = [];
  for (let i = Math.max(1, page - 1); i <= Math.min(pages, page + 1); i++) nums.push(i);
  return (
    <nav aria-label="Pagination" className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="tnum text-xs text-muted">
        Showing <span className="text-fg-2">{start}–{end}</span> of <span className="text-fg-2">{total}</span>
      </p>
      <div className="flex items-center gap-1">
        <PageBtn disabled={page === 1} onClick={() => onChange(page - 1)} label="Previous page">
          <ChevronLeft size={15} />
        </PageBtn>
        {nums[0] > 1 && <PageBtn onClick={() => onChange(1)}>1</PageBtn>}
        {nums[0] > 2 && <span className="px-1 text-muted">…</span>}
        {nums.map((n) => (
          <PageBtn key={n} active={n === page} onClick={() => onChange(n)}>
            {n}
          </PageBtn>
        ))}
        {nums[nums.length - 1] < pages - 1 && <span className="px-1 text-muted">…</span>}
        {nums[nums.length - 1] < pages && <PageBtn onClick={() => onChange(pages)}>{pages}</PageBtn>}
        <PageBtn disabled={page === pages} onClick={() => onChange(page + 1)} label="Next page">
          <ChevronRight size={15} />
        </PageBtn>
      </div>
    </nav>
  );
}
function PageBtn({ children, active, disabled, onClick, label }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={active ? "page" : undefined}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "tnum grid h-8 min-w-8 place-items-center rounded-lg px-2 text-xs font-medium transition-all duration-200 active:scale-95 disabled:opacity-30",
        active ? "bg-white/[0.1] text-fg shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]" : "text-fg-2 hover:bg-white/[0.06] hover:text-fg"
      )}
    >
      {children}
    </button>
  );
}

/* --------------------------- Sort header --------------------------- */
export function SortHeader({ label, sortKey, sort, onSort, align = "left", className }) {
  const active = sort?.key === sortKey;
  const Icon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <th scope="col" aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"} className={cn("px-3 py-3 font-medium", align === "right" && "text-right", className)}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn("inline-flex items-center gap-1 transition-colors hover:text-fg", active ? "text-fg" : "text-muted", align === "right" && "flex-row-reverse")}
      >
        {label}
        <Icon size={12} className={active ? "text-accent" : "opacity-50"} />
      </button>
    </th>
  );
}

/* ------------------------- Misc presentational ------------------------- */
export function Skeleton({ className }) {
  return <div className={cn("skeleton", className)} />;
}

export function EmptyState({ icon: Icon = Search, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="relative mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04]">
        <div className="ambient left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2" />
        <Icon size={22} className="relative text-fg-2" />
      </div>
      <p className="text-sm font-medium text-fg">{title}</p>
      {description && <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Progress({ value, className, tone = "accent", label }) {
  const bar = tone === "pos" ? "bg-pos" : tone === "neg" ? "bg-neg" : tone === "warn" ? "bg-warn" : "bg-[linear-gradient(90deg,var(--accent),var(--accent-2))]";
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} className={cn("h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]", className)}>
      <motion.div
        className={cn("h-full rounded-full", bar)}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: Math.max(0, Math.min(1, value / 100)) }}
        viewport={{ once: false }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: "left" }}
      />
    </div>
  );
}

export function Stat({ label, value, sub, tip, className }) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex items-center gap-1 text-xs text-muted">
        {label}
        {tip && <InfoTip content={tip} />}
      </div>
      <div className="tnum mt-1 truncate text-[15px] font-medium text-fg">{value}</div>
      {sub && <div className="mt-0.5 text-xs">{sub}</div>}
    </div>
  );
}

export function Kbd({ children }) {
  return <kbd className="rounded-md border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-sans text-[10px] font-medium text-fg-2">{children}</kbd>;
}

export function CopyButton({ text, className }) {
  const [done, setDone] = useState(false);
  const t = useRef();
  return (
    <button
      type="button"
      aria-label="Copy to clipboard"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch {}
        setDone(true);
        clearTimeout(t.current);
        t.current = setTimeout(() => setDone(false), 1400);
      }}
      className={cn("inline-flex h-7 items-center gap-1 rounded-lg px-2 text-xs text-fg-2 transition-colors hover:bg-white/[0.06] hover:text-fg", className)}
    >
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.span key="ok" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-1 text-pos">
            <Check size={13} /> Copied
          </motion.span>
        ) : (
          <motion.span key="copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            Copy
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
