import { Plus, DoorOpen, ClipboardCheck } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { serviceCatalog } from "@/lib/mock-ops";
import { fmtCurrency } from "@/lib/format";

export default function ServicesSettings() {
  return (
    <div className="max-w-4xl px-6 py-6 lg:px-8">
      <PageHeader
        title="Service Catalog"
        description="The single definition of what the clinic sells — powers booking durations, POS charges, packages, and the AI Front Desk's quotes."
        actions={
          <Button size="sm" className="gap-1.5">
            <Plus className="size-3.5" /> New service
          </Button>
        }
      />

      <SectionCard padded={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11.5px] uppercase tracking-wider text-muted-foreground">
                <th className="h-9 px-3 pl-4 text-left font-medium">Service</th>
                <th className="h-9 px-3 text-left font-medium">Category</th>
                <th className="h-9 px-3 text-left font-medium">Duration</th>
                <th className="h-9 px-3 text-left font-medium">Price</th>
                <th className="h-9 px-3 text-left font-medium">Requirements</th>
                <th className="h-9 px-3 pr-4 text-left font-medium">Linked protocol</th>
              </tr>
            </thead>
            <tbody>
              {serviceCatalog.map((s) => (
                <tr key={s.id} className="border-b border-border last:border-0">
                  <td className="px-3 py-2.5 pl-4 font-medium">{s.name}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">{s.category}</td>
                  <td className="num px-3 py-2.5">{s.durationMinutes} min</td>
                  <td className="num px-3 py-2.5 font-medium">{fmtCurrency(s.priceCents)}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-wrap gap-1">
                      {s.requiresRoom && (
                        <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-px text-[10.5px] font-medium text-blue-700 ring-1 ring-inset ring-blue-200">
                          <DoorOpen className="size-2.5" /> Room
                        </span>
                      )}
                      {s.requiresGfe && (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-px text-[10.5px] font-medium text-amber-800 ring-1 ring-inset ring-amber-200">
                          <ClipboardCheck className="size-2.5" /> GFE
                        </span>
                      )}
                      {!s.requiresRoom && !s.requiresGfe && (
                        <span className="text-[12px] text-muted-foreground">—</span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 pr-4 text-muted-foreground">
                    {s.linkedProtocol ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
