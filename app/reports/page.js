"use client";

import { FileText, Download, Trash2, Plus, FileBarChart, FileSpreadsheet, PieChart, ArrowLeftRight, FolderOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/components/providers/AppProvider";
import { useUI } from "@/components/providers/UIProvider";
import { PageHeader, Card, CardHeader } from "@/components/ui/Card";
import { Button, Magnetic } from "@/components/ui/Button";
import { Badge, EmptyState, DemoTag } from "@/components/ui/primitives";
import { REPORT_TYPES, buildReportCSV, downloadText } from "@/lib/reports";
import { formatDateTime } from "@/lib/format";

const ICONS = { Performance: FileBarChart, Holdings: FileSpreadsheet, Transactions: ArrowLeftRight, Allocation: PieChart };

export default function ReportsPage() {
  const app = useApp();
  const { openModal, toast, askConfirm } = useUI();
  const download = (r) => {
    const csv = buildReportCSV({ type: r.type, period: r.period }, app);
    downloadText(`fluxp-${r.type.toLowerCase()}-${r.period.toLowerCase()}.csv`, csv);
    toast({ title: "Report downloaded", description: `${r.name} · CSV` });
  };
  const remove = async (r) => {
    const ok = await askConfirm({ title: "Delete this report?", description: `“${r.name}” will be removed from your list. You can generate it again at any time.`, confirmLabel: "Delete", tone: "danger" });
    if (ok) {
      app.dispatch({ type: "report/remove", id: r.id });
      toast({ title: "Report deleted", tone: "info" });
    }
  };
  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        eyebrow="Reports"
        title="Statements, on demand."
        description="Generate CSV exports from your demo portfolio. Files are built in your browser — nothing is uploaded."
        actions={
          <Magnetic>
            <Button variant="primary" onClick={() => openModal("report")}>
              <Plus size={16} /> New report
            </Button>
          </Magnetic>
        }
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {REPORT_TYPES.map((r) => {
          const Icon = ICONS[r.id];
          return (
            <button key={r.id} type="button" data-reveal onClick={() => openModal("report", { type: r.id })} className="glass card card-hover glow-border group relative overflow-hidden p-5 text-left">
              <div className="ambient -right-12 -top-12 h-32 w-32 opacity-0 transition-opacity duration-500 group-hover:opacity-40" />
              <span className="relative grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-accent transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105">
                <Icon size={18} />
              </span>
              <p className="relative mt-4 text-sm font-medium text-fg">{r.label}</p>
              <p className="relative mt-1 text-xs leading-relaxed text-muted">{r.description}</p>
            </button>
          );
        })}
      </div>
      <Card className="p-5 sm:p-6">
        <CardHeader title="Generated reports" subtitle={`${app.state.reports.length} saved in this browser`} icon={FileText} action={<DemoTag>Demo data</DemoTag>} />
        {app.state.reports.length === 0 ? (
          <EmptyState icon={FolderOpen} title="No reports yet" description="Generate your first report to see it here." action={<Button size="sm" variant="secondary" onClick={() => openModal("report")}>Generate report</Button>} />
        ) : (
          <ul className="mt-4 divide-y divide-white/[0.05]">
            <AnimatePresence initial={false}>
              {app.state.reports.map((r) => {
                const Icon = ICONS[r.type] ?? FileText;
                return (
                  <motion.li key={r.id} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} className="flex flex-wrap items-center gap-3 py-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/[0.05] text-fg-2">
                      <Icon size={17} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-fg">{r.name}</p>
                      <p className="text-xs text-muted">{formatDateTime(r.createdAt, app.state.settings.locale)}</p>
                    </div>
                    <Badge>{r.period}</Badge>
                    <Badge tone="accent">{r.format}</Badge>
                    <div className="flex gap-1">
                      <Button size="sm" variant="secondary" onClick={() => download(r)}>
                        <Download size={14} /> Download
                      </Button>
                      <Button size="iconSm" variant="ghost" aria-label={`Delete ${r.name}`} onClick={() => remove(r)}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </Card>
    </div>
  );
}
