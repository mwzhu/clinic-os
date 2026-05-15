import Link from "next/link";
import { Activity, ChevronRight, CheckCircle2 } from "lucide-react";
import {
  getPatient,
  getProtocolTemplate,
  patientProtocols,
  sideEffectCheckIns,
} from "@/lib/mock-data";
import { fmtDate, fmtRelative } from "@/lib/format";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { PatientCell } from "@/components/clinical/patient-cell";
import { ProtocolPill } from "@/components/clinical/protocol-pill";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function SideEffectsQueue() {
  const flagged = sideEffectCheckIns.filter((c) => c.flaggedForReview);
  const recent = sideEffectCheckIns.filter((c) => !c.flaggedForReview).slice(0, 6);

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Side-effect flags"
        description={`${flagged.length} flagged check-in${flagged.length === 1 ? "" : "s"} need provider review.`}
      />

      {flagged.length > 0 && (
        <SectionCard
          title="Flagged for review"
          subtitle="Provider action required"
          padded={false}
          className="mb-6"
        >
          <ul className="divide-y divide-border">
            {flagged.map((c) => {
              const patient = getPatient(c.patientId)!;
              const pp = patientProtocols.find((p) => p.id === c.patientProtocolId);
              const t = pp ? getProtocolTemplate(pp.templateId) : null;
              return (
                <li key={c.id} className="px-4 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-1 items-start gap-3">
                      <div
                        className={cn(
                          "mt-0.5 grid size-9 place-items-center rounded-md ring-1 ring-inset",
                          c.severity === "severe"
                            ? "bg-rose-50 text-rose-700 ring-rose-200"
                            : c.severity === "moderate"
                              ? "bg-amber-50 text-amber-800 ring-amber-200"
                              : "bg-blue-50 text-blue-700 ring-blue-200"
                        )}
                      >
                        <Activity className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <PatientCell patient={patient} size="sm" />
                          {t && (
                            <ProtocolPill name={t.shortName} category={t.category} compact />
                          )}
                          <span
                            className={cn(
                              "inline-flex h-5 items-center rounded-md px-1.5 text-[10.5px] font-medium uppercase ring-1 ring-inset",
                              c.severity === "severe"
                                ? "bg-rose-50 text-rose-700 ring-rose-200"
                                : c.severity === "moderate"
                                  ? "bg-amber-50 text-amber-800 ring-amber-200"
                                  : "bg-blue-50 text-blue-700 ring-blue-200"
                            )}
                          >
                            {c.severity}
                          </span>
                          <span className="text-[11.5px] text-muted-foreground">
                            · {fmtRelative(c.submittedAt)}
                          </span>
                        </div>
                        <div className="mt-2 grid gap-1 text-[12.5px] sm:grid-cols-2">
                          {c.responses.map((r, i) => (
                            <div key={i} className="flex items-baseline gap-2 min-w-0">
                              <span className="shrink-0 text-muted-foreground">{r.question}</span>
                              <span className="truncate font-medium">{r.answer}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Button size="sm" className="h-7 gap-1.5">
                        Message patient
                      </Button>
                      <Button variant="outline" size="sm" className="h-7 gap-1.5">
                        <Link href={`/patients/${patient.id}`} className="inline-flex items-center gap-1">
                          Open chart <ChevronRight className="size-3.5" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-muted-foreground">
                        Acknowledge
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </SectionCard>
      )}

      <SectionCard
        title="Recent check-ins"
        subtitle="No-flag check-ins — informational"
        padded={false}
      >
        <ul className="divide-y divide-border">
          {recent.map((c) => {
            const patient = getPatient(c.patientId)!;
            const pp = patientProtocols.find((p) => p.id === c.patientProtocolId);
            const t = pp ? getProtocolTemplate(pp.templateId) : null;
            return (
              <li
                key={c.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex flex-1 items-center gap-3">
                  <div className="grid size-8 place-items-center rounded-md bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200">
                    <CheckCircle2 className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <PatientCell patient={patient} size="sm" />
                      {t && <ProtocolPill name={t.shortName} category={t.category} compact />}
                    </div>
                    <div className="text-[11.5px] text-muted-foreground">
                      {c.severity === "none" ? "No symptoms reported" : `Severity: ${c.severity}`} ·{" "}
                      {fmtDate(c.submittedAt, "MMM d, h:mm a")}
                    </div>
                  </div>
                </div>
                <Link
                  href={`/patients/${patient.id}`}
                  className="text-[12px] text-muted-foreground hover:text-foreground"
                >
                  View
                </Link>
              </li>
            );
          })}
        </ul>
      </SectionCard>
    </div>
  );
}
