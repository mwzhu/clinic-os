"use client";

import { useMemo, useState } from "react";
import {
  Check,
  ChevronRight,
  ClipboardList,
  Filter,
  Search,
  X,
} from "lucide-react";
import {
  getPatient,
  getProtocolTemplate,
  patientProtocols,
  refillRequests,
} from "@/lib/mock-data";
import { fmtRelative } from "@/lib/format";
import { PageHeader } from "@/components/shell/page-header";
import { PatientCell } from "@/components/clinical/patient-cell";
import { ProtocolPill } from "@/components/clinical/protocol-pill";
import { RefillStatusBadge } from "@/components/clinical/status-badge";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { cn } from "@/lib/utils";
import type { RefillStatus } from "@/lib/types";

const tabs: { value: "all" | RefillStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending review" },
  { value: "info_needed", label: "Info needed" },
  { value: "approved", label: "Approved" },
];

export function RefillQueueView() {
  const [filter, setFilter] = useState<"all" | RefillStatus>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(refillRequests[0]?.id ?? null);

  const filtered = useMemo(() => {
    return refillRequests
      .filter((r) => (filter === "all" ? true : r.status === filter))
      .filter((r) => {
        if (!search.trim()) return true;
        const p = getPatient(r.patientId);
        return `${p?.firstName} ${p?.lastName} ${p?.mrn}`
          .toLowerCase()
          .includes(search.toLowerCase());
      });
  }, [filter, search]);

  const selectedRefill = useMemo(
    () => refillRequests.find((r) => r.id === selected) ?? filtered[0],
    [selected, filtered]
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: refillRequests.length };
    for (const r of refillRequests) c[r.status] = (c[r.status] ?? 0) + 1;
    return c;
  }, []);

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Refill queue"
        description="Refill requests evaluated against protocol-defined gates. One-click approval triggers a pharmacy order."
      />

      {/* Tabs */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-md border border-border bg-muted/40 p-0.5 text-[12.5px]">
          {tabs.map((t) => (
            <button
              key={t.value}
              onClick={() => setFilter(t.value)}
              className={cn(
                "rounded px-2.5 py-1 transition-colors",
                filter === t.value
                  ? "bg-background font-medium text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t.label}
              <span className="num ml-1.5 text-[11px] text-muted-foreground">
                {counts[t.value] ?? 0}
              </span>
            </button>
          ))}
        </div>

        <Button variant="outline" size="sm" className="gap-1.5">
          <Filter className="size-3.5" /> Provider
        </Button>

        <div className="ml-auto inline-flex items-center gap-2 rounded-md border border-border bg-background px-2.5">
          <Search className="size-3.5 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient or MRN…"
            className="h-8 w-64 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_400px]">
        {/* List */}
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <ul className="divide-y divide-border">
            {filtered.length === 0 && (
              <li className="grid place-items-center px-4 py-12 text-center text-muted-foreground">
                <ClipboardList className="mb-2 size-6" />
                <p className="text-[13.5px] font-medium">Inbox zero</p>
                <p className="text-[12.5px]">No refill requests match this filter.</p>
              </li>
            )}
            {filtered.map((r) => {
              const p = getPatient(r.patientId)!;
              const pp = patientProtocols.find((pp) => pp.id === r.patientProtocolId);
              const t = pp ? getProtocolTemplate(pp.templateId) : null;
              const isSelected = r.id === selectedRefill?.id;
              const passedCount = Object.values(r.gates).filter((g) => g.passed).length;
              return (
                <li
                  key={r.id}
                  onClick={() => setSelected(r.id)}
                  className={cn(
                    "cursor-pointer px-3 py-3 transition-colors",
                    isSelected ? "bg-accent" : "hover:bg-muted/40"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <PatientCell patient={p} link={false} size="sm" />
                        <RefillStatusBadge status={r.status} />
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-muted-foreground">
                        {t && (
                          <ProtocolPill name={t.shortName} category={t.category} compact />
                        )}
                        <span>· Requested via {r.requestedVia}</span>
                        <span>· {fmtRelative(r.requestedAt)}</span>
                      </div>
                      <div className="mt-2 flex items-center gap-1.5">
                        <span className="text-[11px] text-muted-foreground">Gates</span>
                        <div className="flex gap-0.5">
                          {Object.values(r.gates).map((g, i) => (
                            <span
                              key={i}
                              className={cn(
                                "size-2 rounded-full",
                                g.passed ? "bg-emerald-500" : "bg-rose-500"
                              )}
                            />
                          ))}
                        </div>
                        <span className="num text-[11px] text-muted-foreground">
                          {passedCount}/6 passing
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Detail */}
        {selectedRefill && (
          <RefillDetail refillId={selectedRefill.id} />
        )}
      </div>
    </div>
  );
}

function RefillDetail({ refillId }: { refillId: string }) {
  const r = refillRequests.find((x) => x.id === refillId)!;
  const patient = getPatient(r.patientId)!;
  const pp = patientProtocols.find((p) => p.id === r.patientProtocolId);
  const template = pp ? getProtocolTemplate(pp.templateId) : null;
  const passedCount = Object.values(r.gates).filter((g) => g.passed).length;
  const ready = passedCount === 6;

  const gateLabels: Record<keyof typeof r.gates, string> = {
    labsCurrent: "Labs current",
    followUpCurrent: "Follow-up current",
    sideEffectCheckIn: "Side-effect check-in",
    paymentCurrent: "Payment current",
    inventoryAvailable: "Inventory available",
    providerReview: "Provider review",
  };

  return (
    <div className="space-y-3">
      <SectionCard padded={false}>
        <div className="flex items-start justify-between gap-3 px-4 py-3.5">
          <PatientCell patient={patient} />
          <RefillStatusBadge status={r.status} />
        </div>
        <div className="border-t border-border px-4 py-3 text-[12.5px]">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Protocol</span>
            <span>{template?.name}</span>
          </div>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-muted-foreground">Dose</span>
            <span className="num font-medium">{pp?.currentDose}</span>
          </div>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-muted-foreground">Cycle</span>
            <span className="num">
              Wk {pp?.cycleWeek} / {pp?.totalWeeks}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-muted-foreground">Requested</span>
            <span>{fmtRelative(r.requestedAt)}</span>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Refill gates" subtitle={`${passedCount} of 6 passing`} padded={false}>
        <ul className="divide-y divide-border">
          {Object.entries(r.gates).map(([key, gate]) => (
            <li key={key} className="flex items-start gap-3 px-4 py-2.5">
              <div
                className={cn(
                  "mt-0.5 grid size-5 place-items-center rounded-full text-white shrink-0",
                  gate.passed ? "bg-emerald-500" : "bg-rose-500"
                )}
              >
                {gate.passed ? <Check className="size-3" /> : <X className="size-3" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] font-medium">
                  {gateLabels[key as keyof typeof r.gates]}
                </div>
                <div className="text-[11.5px] leading-snug text-muted-foreground">
                  {gate.detail}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>

      <div className="flex flex-col gap-2">
        <Button size="lg" className="gap-1.5" disabled={!ready && r.status !== "pending"}>
          <Check className="size-4" /> Approve & queue pharmacy order
        </Button>
        <Button variant="outline" size="lg" className="gap-1.5">
          Request more info from patient
        </Button>
        <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
          Deny with reason…
        </Button>
      </div>

      {r.decisionReason && (
        <div className="rounded-md border border-border bg-muted/30 px-3 py-2.5 text-[12px]">
          <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Decision note
          </div>
          <div className="mt-0.5">{r.decisionReason}</div>
        </div>
      )}
    </div>
  );
}
