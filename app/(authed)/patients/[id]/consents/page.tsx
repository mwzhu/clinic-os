import { notFound } from "next/navigation";
import { FileCheck2, Plus, Download } from "lucide-react";
import { consentTemplates, getPatient } from "@/lib/mock-data";
import { fmtDate } from "@/lib/format";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";

const signedConsents = (patientId: string) => [
  {
    id: "cs_1",
    patientId,
    templateId: "c_1",
    signedAt: "2025-09-08T11:30:00Z",
    version: 3,
    signatureUrl: "#",
    witnessed: false,
  },
  {
    id: "cs_2",
    patientId,
    templateId: "c_2",
    signedAt: "2025-09-08T11:32:00Z",
    version: 2,
    signatureUrl: "#",
    witnessed: false,
  },
];

export default async function PatientConsents({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const patient = getPatient(id);
  if (!patient) notFound();
  const signed = signedConsents(patient.id);

  return (
    <div className="px-6 py-6 lg:px-8 max-w-5xl">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight">Consents</h2>
          <p className="text-[12.5px] text-muted-foreground">
            Signed consents are immutable and pinned to the version that was signed.
          </p>
        </div>
        <Button size="sm" className="gap-1.5">
          <Plus className="size-3.5" /> Send Consent
        </Button>
      </div>

      <SectionCard title="Signed consents" subtitle={`${signed.length} on file`} padded={false}>
        <ul className="divide-y divide-border">
          {signed.map((s) => {
            const template = consentTemplates.find((c) => c.id === s.templateId);
            return (
              <li
                key={s.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <div className="grid size-9 place-items-center rounded-md bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200">
                    <FileCheck2 className="size-4" />
                  </div>
                  <div>
                    <div className="text-[13px] font-medium">{template?.name}</div>
                    <div className="text-[11.5px] text-muted-foreground">
                      Version {s.version} · Signed {fmtDate(s.signedAt, "MMM d, yyyy 'at' h:mm a")}
                    </div>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="h-7 gap-1.5">
                  <Download className="size-3.5" /> Signed PDF
                </Button>
              </li>
            );
          })}
        </ul>
      </SectionCard>

      <div className="mt-5">
        <h3 className="mb-2 text-[13px] font-semibold">Available templates</h3>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {consentTemplates.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between gap-3 rounded-md border border-border bg-card px-3 py-2.5"
            >
              <div>
                <div className="text-[13px] font-medium">{c.name}</div>
                <div className="text-[11.5px] text-muted-foreground">
                  {c.category} · v{c.version} · {c.signedCount} signed
                </div>
              </div>
              <Button variant="outline" size="sm" className="h-7 text-[12px]">
                Send
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
