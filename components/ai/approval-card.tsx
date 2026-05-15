"use client";

import {
  NotebookPen,
  Package,
  ListChecks,
  Send,
  CreditCard,
  Sparkles,
  Check,
  X,
  SquarePen,
  CircleCheck,
  Ban,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ApprovalItem, ApprovalKind } from "@/lib/types";

const kindMeta: Record<
  ApprovalKind,
  { label: string; icon: React.ComponentType<{ className?: string }>; tone: string }
> = {
  scribe_note: {
    label: "Chart note",
    icon: NotebookPen,
    tone: "bg-blue-50 text-blue-700 ring-blue-200",
  },
  inventory_deduction: {
    label: "Inventory",
    icon: Package,
    tone: "bg-amber-50 text-amber-800 ring-amber-200",
  },
  task_proposal: {
    label: "Task",
    icon: ListChecks,
    tone: "bg-violet-50 text-violet-700 ring-violet-200",
  },
  outbound_message: {
    label: "Outbound message",
    icon: Send,
    tone: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  charge_proposal: {
    label: "Charge",
    icon: CreditCard,
    tone: "bg-cyan-50 text-cyan-700 ring-cyan-200",
  },
};

export { kindMeta };

export function ApprovalCard({
  item,
  decision,
  onApprove,
  onReject,
}: {
  item: ApprovalItem;
  decision?: "approved" | "rejected";
  onApprove: () => void;
  onReject: () => void;
}) {
  const meta = kindMeta[item.kind];
  const Icon = meta.icon;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border bg-card transition-colors",
        decision === "approved"
          ? "border-emerald-200"
          : decision === "rejected"
            ? "border-border opacity-70"
            : "border-border"
      )}
    >
      <div className="flex items-start gap-3 px-4 pt-3.5">
        <span
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-md ring-1 ring-inset",
            meta.tone
          )}
        >
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-[13.5px] font-semibold">{item.title}</h3>
            <span
              className={cn(
                "rounded px-1.5 py-px text-[10px] font-medium ring-1 ring-inset",
                meta.tone
              )}
            >
              {meta.label}
            </span>
          </div>
          <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted-foreground">
            {item.detail}
          </p>
        </div>
      </div>

      {/* Payload */}
      <div className="mx-4 mt-3 grid gap-x-6 gap-y-1.5 rounded-md bg-muted/40 px-3 py-2.5 sm:grid-cols-2">
        {item.payload.map((p) => (
          <div key={p.label} className="flex justify-between gap-3 text-[12px]">
            <span className="text-muted-foreground">{p.label}</span>
            <span className="text-right font-medium">{p.value}</span>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-3 flex items-center gap-2 border-t border-border bg-muted/30 px-4 py-2.5">
        <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <Sparkles className="size-3 text-primary" />
          {item.proposedByAgentName} · {fmtDate(item.createdAt, "MMM d, h:mm a")}
        </span>
        <div className="ml-auto">
          {decision === "approved" ? (
            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-emerald-700">
              <CircleCheck className="size-3.5" /> Approved
            </span>
          ) : decision === "rejected" ? (
            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-muted-foreground">
              <Ban className="size-3.5" /> Rejected
            </span>
          ) : (
            <div className="flex items-center gap-1.5">
              <Button size="xs" variant="ghost" className="gap-1">
                <SquarePen className="size-3" /> Edit
              </Button>
              <Button size="xs" variant="outline" className="gap-1" onClick={onReject}>
                <X className="size-3" /> Reject
              </Button>
              <Button size="xs" className="gap-1" onClick={onApprove}>
                <Check className="size-3" /> Approve
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
