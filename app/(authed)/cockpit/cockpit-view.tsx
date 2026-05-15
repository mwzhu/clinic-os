"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Beaker,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  Filter,
  Package,
  PlusCircle,
  Search,
  Sparkles,
  Activity,
} from "lucide-react";
import {
  getPatient,
  getProtocolTemplate,
  patientProtocols,
  pharmacies,
  users,
  inventoryLots,
} from "@/lib/mock-data";
import { fmtDate, relativeDay } from "@/lib/format";
import { PageHeader } from "@/components/shell/page-header";
import { PatientCell } from "@/components/clinical/patient-cell";
import { ProtocolPill } from "@/components/clinical/protocol-pill";
import { BlockerChip } from "@/components/clinical/blocker-chip";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Blocker } from "@/lib/types";

const blockerOptions: { value: Blocker | "all"; label: string; icon: React.ComponentType<{ className?: string }>; count: number }[] = [
  { value: "all", label: "All", icon: CheckCircle2, count: 0 },
  { value: "labs_overdue", label: "Labs overdue", icon: Beaker, count: 0 },
  { value: "follow_up_due", label: "Follow-up due", icon: CalendarCheck, count: 0 },
  { value: "payment_due", label: "Payment due", icon: CreditCard, count: 0 },
  { value: "side_effect_flag", label: "Side-effect flag", icon: Activity, count: 0 },
  { value: "inventory_low", label: "Inventory low", icon: Package, count: 0 },
  { value: "none", label: "Ready", icon: CheckCircle2, count: 0 },
];

export function CockpitView() {
  const [filter, setFilter] = useState<Blocker | "all">("all");
  const [view, setView] = useState<"all" | "mine">("all");
  const [search, setSearch] = useState("");

  // Compute counts per blocker
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: patientProtocols.length };
    for (const pp of patientProtocols) {
      const key = pp.blockedBy ?? "none";
      c[key] = (c[key] ?? 0) + 1;
    }
    return c;
  }, []);

  const rows = useMemo(() => {
    return patientProtocols
      .filter((pp) => {
        if (view === "mine" && pp.patientId) {
          const patient = getPatient(pp.patientId);
          if (patient?.primaryProviderId !== users[0].id) return false;
        }
        if (filter !== "all") {
          if ((pp.blockedBy ?? "none") !== filter) return false;
        }
        if (search.trim()) {
          const p = getPatient(pp.patientId);
          const t = getProtocolTemplate(pp.templateId);
          const hay = `${p?.firstName} ${p?.lastName} ${p?.mrn} ${t?.name}`.toLowerCase();
          if (!hay.includes(search.toLowerCase())) return false;
        }
        return true;
      })
      .sort((a, b) => {
        // Blockers first, then by next refill date
        const aBlocked = (a.blockedBy ?? "none") !== "none" ? 0 : 1;
        const bBlocked = (b.blockedBy ?? "none") !== "none" ? 0 : 1;
        if (aBlocked !== bBlocked) return aBlocked - bBlocked;
        return a.nextRefillAt.localeCompare(b.nextRefillAt);
      });
  }, [filter, view, search]);

  const blockedCount = patientProtocols.filter((p) => p.blockedBy && p.blockedBy !== "none").length;

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Who needs action today?"
        description={
          <>
            <span className="num font-medium text-foreground">{blockedCount}</span> of{" "}
            <span className="num">{patientProtocols.length}</span> active protocols have a blocker. The
            list is ordered by urgency.
          </>
        }
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Filter className="size-3.5" /> Filters
            </Button>
            <Button size="sm" className="gap-1.5">
              <PlusCircle className="size-3.5" /> Start Protocol
            </Button>
          </>
        }
      />

      {/* Stats strip */}
      <div className="mb-5 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-6">
        {blockerOptions.map((opt) => {
          const Icon = opt.icon;
          const active = filter === opt.value;
          const count = counts[opt.value] ?? 0;
          return (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={cn(
                "group flex items-center gap-3 rounded-lg border bg-card px-3 py-3 text-left transition-all lift",
                active
                  ? "border-foreground/15 ring-2 ring-foreground/8"
                  : "border-border hover:border-foreground/15"
              )}
            >
              <div
                className={cn(
                  "grid size-9 place-items-center rounded-md ring-1 ring-inset",
                  opt.value === "all"
                    ? "bg-foreground/5 text-foreground ring-foreground/10"
                    : opt.value === "labs_overdue" || opt.value === "side_effect_flag"
                      ? "bg-rose-50 text-rose-700 ring-rose-200"
                      : opt.value === "follow_up_due" || opt.value === "payment_due"
                        ? "bg-amber-50 text-amber-800 ring-amber-200"
                        : opt.value === "inventory_low"
                          ? "bg-blue-50 text-blue-700 ring-blue-200"
                          : "bg-emerald-50 text-emerald-700 ring-emerald-200"
                )}
              >
                <Icon className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  {opt.label}
                </div>
                <div className="num text-[19px] font-semibold leading-tight">{count}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* AI quick-action hint */}
      <div className="mb-5 flex items-center gap-3 rounded-lg border border-primary/20 bg-primary/5 px-3.5 py-2.5 text-[13px]">
        <Sparkles className="size-4 text-primary" />
        <div className="flex-1 text-foreground/90">
          <span className="font-medium">3 patients</span> have stale labs + an open refill request.
          Send a one-tap lab order to all of them.
        </div>
        <Button size="sm" variant="outline" className="h-7 gap-1.5 bg-background">
          Review batch <ArrowUpRight className="size-3.5" />
        </Button>
      </div>

      {/* Controls */}
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-md border border-border bg-muted/40 p-0.5 text-[12.5px]">
          <button
            onClick={() => setView("all")}
            className={cn(
              "rounded px-2.5 py-1 transition-colors",
              view === "all"
                ? "bg-background font-medium text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            All patients
          </button>
          <button
            onClick={() => setView("mine")}
            className={cn(
              "rounded px-2.5 py-1 transition-colors",
              view === "mine"
                ? "bg-background font-medium text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            My patients
          </button>
        </div>
        <div className="ml-auto inline-flex items-center gap-2 rounded-md border border-border bg-background px-2.5">
          <Search className="size-3.5 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient, MRN, protocol…"
            className="h-8 w-64 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11.5px] uppercase tracking-wider text-muted-foreground">
                <Th>Patient</Th>
                <Th>Protocol</Th>
                <Th>Cycle</Th>
                <Th>Next dose</Th>
                <Th>Next refill</Th>
                <Th>Labs</Th>
                <Th>Last check-in</Th>
                <Th>Payment</Th>
                <Th>Lot / Pharmacy</Th>
                <Th className="text-right pr-4">Status</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((pp) => {
                const patient = getPatient(pp.patientId)!;
                const template = getProtocolTemplate(pp.templateId)!;
                const pharmacy = pharmacies.find((p) => p.id === pp.pharmacyId);
                const lot = inventoryLots.find((l) => {
                  const product = template.name.includes("Semaglutide")
                    ? "ip_1"
                    : template.name.includes("Tirzepatide")
                      ? "ip_2"
                      : template.name.includes("Sermorelin")
                        ? "ip_3"
                        : template.name.includes("BPC")
                          ? "ip_4"
                          : template.name.includes("NAD")
                            ? "ip_6"
                            : "ip_7";
                  return l.productId === product;
                });
                const labDue = pp.nextLabDueAt ? relativeDay(pp.nextLabDueAt) : null;
                const labOverdue = labDue?.includes("ago");
                return (
                  <tr
                    key={pp.id}
                    className={cn(
                      "border-b border-border last:border-0 transition-colors hover:bg-muted/40",
                      pp.blockedBy && pp.blockedBy !== "none" && "bg-rose-50/0"
                    )}
                  >
                    <Td>
                      <PatientCell patient={patient} />
                    </Td>
                    <Td>
                      <ProtocolPill name={template.shortName} category={template.category} compact />
                      <div className="mt-1 num text-[11.5px] text-muted-foreground">
                        {pp.currentDose}
                      </div>
                    </Td>
                    <Td>
                      <div className="num text-[12.5px] font-medium">
                        Wk {pp.cycleWeek}
                        <span className="text-muted-foreground"> / {pp.totalWeeks}</span>
                      </div>
                      <div className="mt-1 h-1 w-20 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary/80"
                          style={{ width: `${(pp.cycleWeek / pp.totalWeeks) * 100}%` }}
                        />
                      </div>
                    </Td>
                    <Td>
                      <div className="num text-[12.5px]">{relativeDay(pp.nextDoseAt)}</div>
                      <div className="num text-[10.5px] text-muted-foreground">
                        {fmtDate(pp.nextDoseAt, "MMM d")}
                      </div>
                    </Td>
                    <Td>
                      <div className="num text-[12.5px]">{relativeDay(pp.nextRefillAt)}</div>
                      <div className="num text-[10.5px] text-muted-foreground">
                        {fmtDate(pp.nextRefillAt, "MMM d")}
                      </div>
                    </Td>
                    <Td>
                      <div
                        className={cn(
                          "num text-[12.5px]",
                          labOverdue && "font-medium text-rose-700"
                        )}
                      >
                        {labDue ?? "—"}
                      </div>
                      {pp.lastLabAt && (
                        <div className="num text-[10.5px] text-muted-foreground">
                          Last {fmtDate(pp.lastLabAt, "MMM d")}
                        </div>
                      )}
                    </Td>
                    <Td>
                      <div className="num text-[12.5px]">
                        {pp.lastFollowUpAt ? relativeDay(pp.lastFollowUpAt) : "—"}
                      </div>
                      <div className="text-[10.5px] text-muted-foreground">
                        Adherence{" "}
                        <span
                          className={cn(
                            "num font-medium",
                            pp.adherencePct >= 95
                              ? "text-emerald-700"
                              : pp.adherencePct >= 85
                                ? "text-amber-700"
                                : "text-rose-700"
                          )}
                        >
                          {pp.adherencePct}%
                        </span>
                      </div>
                    </Td>
                    <Td>
                      {pp.blockedBy === "payment_due" ? (
                        <span className="num text-[12.5px] font-medium text-amber-800">
                          $499 due
                        </span>
                      ) : (
                        <span className="text-[12.5px] text-emerald-700">Current</span>
                      )}
                    </Td>
                    <Td>
                      <div className="text-[11.5px] text-foreground/85">{pharmacy?.name}</div>
                      <div className="num text-[10.5px] text-muted-foreground">
                        {lot?.lotNumber ?? "—"}
                      </div>
                    </Td>
                    <Td className="text-right pr-4">
                      <BlockerChip blocker={pp.blockedBy ?? "none"} compact />
                    </Td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={10} className="p-12 text-center text-muted-foreground">
                    No protocols match the current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-[12px] text-muted-foreground">
        <div>
          Showing <span className="num font-medium text-foreground">{rows.length}</span> of{" "}
          <span className="num">{patientProtocols.length}</span> active protocols
        </div>
        <Link href="/patients" className="inline-flex items-center gap-1 hover:text-foreground">
          See all patients <ArrowUpRight className="size-3" />
        </Link>
      </div>
    </div>
  );
}

function Th({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <th className={cn("h-9 px-3 text-left font-medium first:pl-4", className)}>{children}</th>
  );
}

function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={cn("px-3 py-2.5 first:pl-4 align-top", className)}>{children}</td>;
}
