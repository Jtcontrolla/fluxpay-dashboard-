"use client";

import { useApp } from "@/components/providers/AppProvider";
import { cn } from "@/lib/format";

export function Avatar({ size = 36, className }) {
  const { state } = useApp();
  const { avatar, name } = state.profile;
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-full ring-1 ring-white/15", className)}
      style={{ width: size, height: size }}
    >
      {avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatar} alt="" className="h-full w-full object-cover" />
      ) : (
        <span
          className="grid h-full w-full place-items-center font-semibold text-[#0b0b10]"
          style={{ fontSize: size * 0.36, background: "linear-gradient(135deg, var(--accent-2), var(--accent))" }}
        >
          {initials}
        </span>
      )}
    </span>
  );
}
