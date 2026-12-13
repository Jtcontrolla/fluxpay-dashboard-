"use client";

import Link from "next/link";
import { Compass } from "lucide-react";
import { Card } from "@/components/ui/Card";

export default function NotFound() {
  return (
    <Card className="mx-auto mt-16 max-w-md p-10 text-center">
      <div className="ambient left-1/2 top-0 h-40 w-40 -translate-x-1/2" />
      <Compass size={36} className="relative mx-auto text-accent" />
      <p className="tnum relative mt-4 text-5xl font-semibold tracking-[-0.04em] text-gradient">404</p>
      <h1 className="relative mt-2 text-lg font-medium">This page drifted off the chart</h1>
      <p className="relative mt-2 text-sm text-fg-2">The page you’re looking for doesn’t exist in FluxP.</p>
      <Link href="/" className="relative mt-6 inline-flex h-10 items-center rounded-xl bg-[linear-gradient(135deg,var(--accent-2),var(--accent))] px-5 text-sm font-medium text-[#0b0b10]">
        Back to dashboard
      </Link>
    </Card>
  );
}
