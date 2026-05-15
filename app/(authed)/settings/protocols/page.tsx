import { Plus, MoreHorizontal, ChevronRight, FlaskConical } from "lucide-react";
import { pharmacies, protocolTemplates } from "@/lib/mock-data";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard, StatRow } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { ProtocolPill } from "@/components/clinical/protocol-pill";

export default function ProtocolsSettings() {
  return (
    <div className="px-6 py-6 lg:px-8 max-w-5xl">
      <PageHeader
        title="Protocols"
        description="Reusable protocol templates with eligibility rules, dosing, titration, refill gates, and monitoring."
        actions={
          <Button size="sm" className="gap-1.5">
            <Plus className="size-3.5" /> New Protocol Template
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3">
        {protocolTemplates.map((t) => {
          const pharmacy = pharmacies.find((p) => p.id === t.pharmacyId);
          return (
            <SectionCard
              key={t.id}
              padded={false}
              title={
                <div className="flex items-center gap-2">
                  <ProtocolPill name={t.name} category={t.category} />
                  <span className="text-[12px] text-muted-foreground">
                    v{t.version} · {t.patientCount} patients
                  </span>
                </div>
              }
              subtitle={t.description}
              action={
                <div className="flex gap-1.5">
                  <Button variant="outline" size="sm" className="h-7 text-[12px]">
                    Edit
                  </Button>
                  <button className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
                    <MoreHorizontal className="size-4" />
                  </button>
                </div>
              }
            >
              <div className="grid grid-cols-1 divide-y border-t border-border md:grid-cols-2 md:divide-x md:divide-y-0">
                <div className="px-4 py-3">
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    Default dosing
                  </div>
                  <StatRow label="Dose" value={t.defaultDose} />
                  <StatRow label="Route" value={t.defaultRoute} />
                  <StatRow label="Frequency" value={t.defaultFrequency} />
                  <StatRow label="Cycle length" value={`${t.cycleLengthDays} days`} />
                  <StatRow
                    label="Follow-up cadence"
                    value={`Every ${t.followUpCadenceDays} days`}
                  />
                </div>
                <div className="px-4 py-3">
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    Required labs
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {t.requiredLabs.map((l) => (
                      <span
                        key={l}
                        className="inline-flex h-5 items-center rounded bg-muted px-1.5 text-[11px] font-medium"
                      >
                        {l}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 text-[11px] uppercase tracking-wider text-muted-foreground">
                    Contraindications
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {t.contraindications.map((c) => (
                      <span
                        key={c}
                        className="inline-flex h-5 items-center rounded bg-rose-50 px-1.5 text-[11px] font-medium text-rose-700 ring-1 ring-inset ring-rose-200"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/20 px-4 py-2.5 text-[12px]">
                <div className="inline-flex items-center gap-1.5">
                  <FlaskConical className="size-3.5 text-muted-foreground" />
                  Pharmacy <span className="font-medium text-foreground">{pharmacy?.name}</span>
                  <span className="text-muted-foreground">· {t.consentTemplateIds.length} consents</span>
                  <span className="text-muted-foreground">
                    · {t.monitoringQuestions.length} monitoring questions
                  </span>
                  <span className="text-muted-foreground">
                    · {t.requiredIntakeQuestions} intake fields
                  </span>
                </div>
                <a href="#" className="inline-flex items-center gap-0.5 hover:text-foreground">
                  Configure gates <ChevronRight className="size-3.5" />
                </a>
              </div>
            </SectionCard>
          );
        })}
      </div>
    </div>
  );
}
