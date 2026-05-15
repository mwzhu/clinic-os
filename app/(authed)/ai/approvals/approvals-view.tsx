"use client";

import { useMemo, useState } from "react";
import { ShieldCheck, BadgeCheck } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { ApprovalCard } from "@/components/ai/approval-card";
import { approvalItems } from "@/lib/mock-ai";
import { cn } from "@/lib/utils";
import type { ApprovalKind } from "@/lib/types";

type Decision = "approved" | "rejected";

const filters: { value: ApprovalKind | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "scribe_note", label: "Chart notes" },
  { value: "inventory_deduction", label: "Inventory" },
  { value: "task_proposal", label: "Tasks" },
  { value: "outbound_message", label: "Messages" },
  { value: "charge_proposal", label: "Charges" },
];

export function ApprovalsView() {
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [filter, setFilter] = useState<ApprovalKind | "all">("all");

  const pending = approvalItems.filter((i) => !decisions[i.id]).length;

  const list = useMemo(
    () =>
      approvalItems.filter((i) => (filter === "all" ? true : i.kind === filter)),
    [filter]
  );

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Approvals"
        description="AI agents prepare actions — humans decide. Anything that touches a chart, inventory, money, or an outbound message waits here for one-click sign-off."
      />

      {/* Doctrine banner */}
      <div className="mb-5 flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
        <div className="text-[12.5px] leading-relaxed text-foreground/90">
          <span className="font-semibold">AI doctrine.</span> Agents may draft, summarize, and
          prepare structured actions — they never approve refills, change dosing, sign orders, or
          move money on their own. Every item below is a proposal a person confirms.
        </div>
      </div>

      {/* Filter chips */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 text-[13px] font-medium">
          <BadgeCheck className="size-4 text-primary" />
          <span className="num">{pending}</span> pending
        </div>
        <div className="ml-2 flex flex-wrap gap-1">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                "h-7 rounded-md px-2.5 text-[12px] font-medium transition-colors",
                filter === f.value
                  ? "bg-foreground text-background"
                  : "bg-muted/60 text-muted-foreground hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cards */}
      <div className="grid gap-3 lg:grid-cols-2">
        {list.map((item) => (
          <ApprovalCard
            key={item.id}
            item={item}
            decision={decisions[item.id]}
            onApprove={() => setDecisions((d) => ({ ...d, [item.id]: "approved" }))}
            onReject={() => setDecisions((d) => ({ ...d, [item.id]: "rejected" }))}
          />
        ))}
      </div>

      {list.length === 0 && (
        <div className="rounded-lg border border-dashed border-border py-16 text-center">
          <BadgeCheck className="mx-auto mb-2 size-7 text-muted-foreground/60" />
          <p className="text-[13.5px] font-medium">Nothing to review</p>
          <p className="text-[12.5px] text-muted-foreground">
            No {filters.find((f) => f.value === filter)?.label.toLowerCase()} approvals in the queue.
          </p>
        </div>
      )}
    </div>
  );
}
