import { notFound } from "next/navigation";
import { Pill, Plus, History, Pause, FileText } from "lucide-react";
import {
  getPatient,
  getPatientProtocols,
  getProtocolTemplate,
  pharmacies,
} from "@/lib/mock-data";
import { fmtDate, fmtRelative, relativeDay } from "@/lib/format";
import { SectionCard, StatRow } from "@/components/ui/section-card";
import { ProtocolPill } from "@/components/clinical/protocol-pill";
import { ProtocolStatusBadge } from "@/components/clinical/status-badge";
import { BlockerChip } from "@/components/clinical/blocker-chip";
import { Button } from "@/components/ui/button";

export default async function PatientProtocols({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const patient = getPatient(id);
  if (!patient) notFound();
  const pps = getPatientProtocols(patient.id);

  return (
    <div className="px-6 py-6 lg:px-8 max-w-5xl">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight">Protocols</h2>
          <p className="text-[12.5px] text-muted-foreground">
            {pps.length} protocol(s) on this patient
          </p>
        </div>
        <Button size="sm" className="gap-1.5">
          <Plus className="size-3.5" /> Start Protocol
        </Button>
      </div>

      <div className="space-y-4">
        {pps.map((pp) => {
          const t = getProtocolTemplate(pp.templateId)!;
          const pharmacy = pharmacies.find((p) => p.id === pp.pharmacyId);
          return (
            <SectionCard
              key={pp.id}
              title={
                <div className="flex items-center gap-2">
                  <ProtocolPill name={t.name} category={t.category} />
                  <span className="text-[12px] text-muted-foreground">v{t.version}</span>
                  <ProtocolStatusBadge status={pp.status} />
                </div>
              }
              subtitle={
                <>
                  Started {fmtDate(pp.startedAt, "MMM d, yyyy")} · Week {pp.cycleWeek} of{" "}
                  {pp.totalWeeks} · Pharmacy {pharmacy?.name}
                </>
              }
              action={<BlockerChip blocker={pp.blockedBy ?? "none"} compact />}
            >
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <StatRow label="Current dose" value={pp.currentDose} />
                  <StatRow label="Route" value={t.defaultRoute} />
                  <StatRow label="Frequency" value={t.defaultFrequency} />
                  <StatRow
                    label="Adherence"
                    value={`${pp.adherencePct}%`}
                    hint={`${pp.totalInjections} doses`}
                  />
                </div>
                <div>
                  <StatRow
                    label="Next dose"
                    value={relativeDay(pp.nextDoseAt)}
                    hint={fmtDate(pp.nextDoseAt, "MMM d, h:mm a")}
                  />
                  <StatRow
                    label="Next refill"
                    value={relativeDay(pp.nextRefillAt)}
                    hint={fmtDate(pp.nextRefillAt, "MMM d")}
                  />
                  <StatRow
                    label="Labs due"
                    value={pp.nextLabDueAt ? relativeDay(pp.nextLabDueAt) : "—"}
                    hint={pp.lastLabAt ? `Last ${fmtDate(pp.lastLabAt, "MMM d")}` : undefined}
                  />
                  <StatRow
                    label="Next follow-up"
                    value={relativeDay(pp.nextFollowUpAt)}
                    hint={fmtDate(pp.nextFollowUpAt, "MMM d")}
                  />
                </div>
              </div>

              <div className="mt-4 border-t border-border pt-3">
                <div className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Monitoring required
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {t.monitoringQuestions.map((q) => (
                    <span
                      key={q}
                      className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[11.5px] text-foreground/85"
                    >
                      {q}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3 text-[12px]">
                <Button variant="outline" size="sm" className="h-7 gap-1.5">
                  <FileText className="size-3.5" /> Print protocol summary
                </Button>
                <Button variant="outline" size="sm" className="h-7 gap-1.5">
                  <History className="size-3.5" /> Protocol history
                </Button>
                <Button variant="outline" size="sm" className="h-7 gap-1.5 text-muted-foreground">
                  <Pause className="size-3.5" /> Pause
                </Button>
              </div>
            </SectionCard>
          );
        })}
        {pps.length === 0 && (
          <div className="rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center">
            <Pill className="mx-auto mb-2 size-6 text-muted-foreground" />
            <p className="text-[13.5px] font-medium">No protocols yet</p>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Start a protocol to begin clinical tracking.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
