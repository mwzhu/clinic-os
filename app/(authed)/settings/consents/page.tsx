import { Plus, FileCheck2, Edit3 } from "lucide-react";
import { consentTemplates } from "@/lib/mock-data";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";

export default function ConsentsSettings() {
  return (
    <div className="px-6 py-6 lg:px-8 max-w-4xl">
      <PageHeader
        title="Consents"
        description="Signed consents are immutable and pinned to the version that was signed."
        actions={
          <Button size="sm" className="gap-1.5">
            <Plus className="size-3.5" /> New Consent Template
          </Button>
        }
      />

      <SectionCard padded={false}>
        <ul className="divide-y divide-border">
          {consentTemplates.map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between gap-3 px-4 py-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="grid size-9 place-items-center rounded-md bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200">
                  <FileCheck2 className="size-4" />
                </div>
                <div>
                  <div className="text-[13.5px] font-medium">{c.name}</div>
                  <div className="text-[11.5px] text-muted-foreground">
                    {c.category} · Version {c.version} · <span className="num">{c.signedCount}</span> signed
                  </div>
                </div>
              </div>
              <div className="flex gap-1.5">
                <Button variant="outline" size="sm" className="h-7 gap-1.5 text-[12px]">
                  <Edit3 className="size-3.5" /> Edit
                </Button>
                <Button variant="outline" size="sm" className="h-7 text-[12px]">
                  Preview
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
