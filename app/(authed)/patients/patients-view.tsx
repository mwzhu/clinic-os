"use client";

import { useMemo, useState } from "react";
import {
  Download,
  Filter,
  PlusCircle,
  Search,
  SlidersHorizontal,
  ArrowUpRight,
} from "lucide-react";
import {
  getPatientProtocols,
  getProtocolTemplate,
  patients,
  users,
} from "@/lib/mock-data";
import { fmtDate, fmtRelative } from "@/lib/format";
import { PageHeader } from "@/components/shell/page-header";
import { PatientCell } from "@/components/clinical/patient-cell";
import { ProtocolPill } from "@/components/clinical/protocol-pill";
import { BlockerChip } from "@/components/clinical/blocker-chip";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PatientsView() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "weight_loss" | "longevity" | "recovery" | "energy">("all");

  const rows = useMemo(() => {
    return patients
      .map((p) => {
        const pps = getPatientProtocols(p.id);
        const primaryPp = pps[0];
        const template = primaryPp ? getProtocolTemplate(primaryPp.templateId) : null;
        return { p, pps, primaryPp, template };
      })
      .filter(({ p, template }) => {
        if (filter !== "all" && template?.category !== filter) return false;
        if (search.trim()) {
          const hay = `${p.firstName} ${p.lastName} ${p.mrn} ${p.email}`.toLowerCase();
          if (!hay.includes(search.toLowerCase())) return false;
        }
        return true;
      });
  }, [search, filter]);

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Patients"
        description={`${patients.length} active patients across ${rows.filter((r) => r.primaryPp).length} protocols`}
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download className="size-3.5" /> Export
            </Button>
            <Button size="sm" className="gap-1.5">
              <PlusCircle className="size-3.5" /> Add Patient
            </Button>
          </>
        }
      />

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-md border border-border bg-muted/40 p-0.5 text-[12.5px]">
          {(
            [
              { v: "all", l: "All" },
              { v: "weight_loss", l: "Weight" },
              { v: "longevity", l: "Longevity" },
              { v: "recovery", l: "Recovery" },
              { v: "energy", l: "Energy" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.v}
              onClick={() => setFilter(opt.v)}
              className={cn(
                "rounded px-2.5 py-1 transition-colors",
                filter === opt.v
                  ? "bg-background font-medium text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {opt.l}
            </button>
          ))}
        </div>

        <Button variant="outline" size="sm" className="gap-1.5">
          <SlidersHorizontal className="size-3.5" /> Provider
        </Button>
        <Button variant="outline" size="sm" className="gap-1.5">
          <Filter className="size-3.5" /> Status
        </Button>

        <div className="ml-auto inline-flex items-center gap-2 rounded-md border border-border bg-background px-2.5">
          <Search className="size-3.5 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, MRN, email…"
            className="h-8 w-72 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11.5px] uppercase tracking-wider text-muted-foreground">
                <th className="h-9 pl-4 pr-3 text-left font-medium">Patient</th>
                <th className="h-9 px-3 text-left font-medium">DOB / Sex</th>
                <th className="h-9 px-3 text-left font-medium">Current protocol</th>
                <th className="h-9 px-3 text-left font-medium">Started</th>
                <th className="h-9 px-3 text-left font-medium">Provider</th>
                <th className="h-9 px-3 text-left font-medium">Allergies</th>
                <th className="h-9 px-3 text-left font-medium">Source</th>
                <th className="h-9 px-3 pr-4 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ p, primaryPp, template }) => {
                const provider = users.find((u) => u.id === p.primaryProviderId);
                return (
                  <tr
                    key={p.id}
                    className="border-b border-border last:border-0 transition-colors hover:bg-muted/40"
                  >
                    <td className="pl-4 pr-3 py-2.5 align-top">
                      <PatientCell patient={p} />
                    </td>
                    <td className="px-3 py-2.5 align-top">
                      <div className="num text-[12.5px]">
                        {fmtDate(p.dob, "MMM d, yyyy")}
                      </div>
                      <div className="text-[11.5px] text-muted-foreground capitalize">
                        {p.sex} · {p.age}y
                      </div>
                    </td>
                    <td className="px-3 py-2.5 align-top">
                      {template ? (
                        <>
                          <ProtocolPill
                            name={template.shortName}
                            category={template.category}
                            compact
                          />
                          <div className="mt-1 num text-[11px] text-muted-foreground">
                            {primaryPp?.currentDose} · Wk {primaryPp?.cycleWeek}
                          </div>
                        </>
                      ) : (
                        <span className="text-[12.5px] text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 align-top">
                      <div className="num text-[12.5px]">{fmtDate(p.startedAt, "MMM d, yyyy")}</div>
                      <div className="text-[11.5px] text-muted-foreground">
                        {fmtRelative(p.startedAt)}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 align-top">
                      <div className="text-[12.5px]">{provider?.name.replace("Dr. ", "")}</div>
                      <div className="text-[11.5px] text-muted-foreground">{provider?.title}</div>
                    </td>
                    <td className="px-3 py-2.5 align-top">
                      {p.allergies.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {p.allergies.slice(0, 2).map((a) => (
                            <span
                              key={a}
                              className="inline-flex h-5 items-center rounded bg-rose-50 px-1.5 text-[11px] font-medium text-rose-700 ring-1 ring-inset ring-rose-200"
                            >
                              {a}
                            </span>
                          ))}
                          {p.allergies.length > 2 && (
                            <span className="text-[11px] text-muted-foreground">
                              +{p.allergies.length - 2}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[12.5px] text-muted-foreground">None</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 align-top text-[12.5px] text-muted-foreground">
                      {p.source}
                    </td>
                    <td className="pr-4 pl-3 py-2.5 align-top text-right">
                      <BlockerChip blocker={primaryPp?.blockedBy ?? "none"} compact />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-[12px] text-muted-foreground">
        <div>
          Showing <span className="num font-medium text-foreground">{rows.length}</span> of{" "}
          <span className="num">{patients.length}</span> patients
        </div>
        <a href="#" className="inline-flex items-center gap-1 hover:text-foreground">
          View archived <ArrowUpRight className="size-3" />
        </a>
      </div>
    </div>
  );
}
