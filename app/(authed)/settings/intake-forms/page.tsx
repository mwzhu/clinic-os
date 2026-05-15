import { Plus, FileText, Edit3 } from "lucide-react";
import { intakeForms } from "@/lib/mock-data";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";

export default function IntakeFormsSettings() {
  return (
    <div className="px-6 py-6 lg:px-8 max-w-4xl">
      <PageHeader
        title="Intake forms"
        description="Form templates for intake, follow-up, and side-effect check-ins. Drag-and-drop builder (V1)."
        actions={
          <Button size="sm" className="gap-1.5">
            <Plus className="size-3.5" /> New Form
          </Button>
        }
      />

      <SectionCard padded={false}>
        <ul className="divide-y divide-border">
          {intakeForms.map((f) => (
            <li key={f.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="grid size-9 place-items-center rounded-md bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200">
                  <FileText className="size-4" />
                </div>
                <div>
                  <div className="text-[13.5px] font-medium">{f.name}</div>
                  <div className="text-[11.5px] text-muted-foreground">
                    Version {f.version} · <span className="num">{f.fieldCount}</span> fields ·{" "}
                    <span className="num">{f.responseCount}</span> responses
                  </div>
                </div>
              </div>
              <div className="flex gap-1.5">
                <Button variant="outline" size="sm" className="h-7 gap-1.5 text-[12px]">
                  <Edit3 className="size-3.5" /> Edit
                </Button>
                <Button variant="outline" size="sm" className="h-7 text-[12px]">
                  Send
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
