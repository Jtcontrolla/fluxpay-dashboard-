"use client";

import { useRouter } from "next/navigation";
import { PieChart } from "lucide-react";
import { useApp, useMoney } from "@/components/providers/AppProvider";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DonutChart } from "@/components/charts/DonutChart";

export function AllocationCard() {
  const { allocation, summary } = useApp();
  const money = useMoney();
  const router = useRouter();
  return (
    <Card className="flex h-full flex-col p-5 sm:p-6">
      <CardHeader
        title="Asset allocation"
        subtitle={`${allocation.length} categories · derived from holdings`}
        icon={PieChart}
        action={
          <Button size="sm" variant="ghost" onClick={() => router.push("/portfolio")}>
            Details
          </Button>
        }
      />
      <div className="mt-6 flex flex-1 items-center">
        <DonutChart data={allocation} money={money} total={summary.total} centerLabel="Portfolio" className="w-full" onSelect={() => router.push("/portfolio")} />
      </div>
    </Card>
  );
}
