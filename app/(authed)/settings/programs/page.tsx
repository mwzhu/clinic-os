import { Plus, Package, ChevronRight } from "lucide-react";
import { programs } from "@/lib/mock-data";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard, StatRow } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { fmtCurrency } from "@/lib/format";

export default function ProgramsSettings() {
  const totalMrr = programs.reduce((s, p) => s + p.mrr, 0);
  const totalActive = programs.reduce((s, p) => s + p.activeSubscriptions, 0);

  return (
    <div className="px-6 py-6 lg:px-8 max-w-4xl">
      <PageHeader
        title="Programs & pricing"
        description="Bundled programs sold as Stripe Products. Generic descriptors only — never PHI in invoices."
        actions={
          <Button size="sm" className="gap-1.5">
            <Plus className="size-3.5" /> New Program
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-lg border border-border bg-card px-3.5 py-3">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">MRR</div>
          <div className="num text-[20px] font-semibold">{fmtCurrency(totalMrr)}</div>
        </div>
        <div className="rounded-lg border border-border bg-card px-3.5 py-3">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Active subs
          </div>
          <div className="num text-[20px] font-semibold">{totalActive}</div>
        </div>
        <div className="rounded-lg border border-border bg-card px-3.5 py-3">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Programs</div>
          <div className="num text-[20px] font-semibold">{programs.length}</div>
        </div>
        <div className="rounded-lg border border-border bg-card px-3.5 py-3">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Avg subscription
          </div>
          <div className="num text-[20px] font-semibold">
            {fmtCurrency(totalMrr / totalActive)}
          </div>
        </div>
      </div>

      <SectionCard padded={false}>
        <ul className="divide-y divide-border">
          {programs.map((p) => (
            <li key={p.id} className="px-4 py-3.5 hover:bg-muted/30">
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-1 items-start gap-3">
                  <div className="mt-0.5 grid size-9 place-items-center rounded-md bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200">
                    <Package className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium">{p.name}</div>
                    <div className="text-[11.5px] text-muted-foreground">{p.description}</div>
                    <div className="mt-2 flex gap-4 text-[12px]">
                      <span className="text-muted-foreground">
                        Price <span className="num font-medium text-foreground">
                          {fmtCurrency(p.basePriceCents)} / {p.cadence === "monthly" ? "mo" : p.cadence}
                        </span>
                      </span>
                      <span className="text-muted-foreground">
                        Active <span className="num font-medium text-foreground">{p.activeSubscriptions}</span>
                      </span>
                      <span className="text-muted-foreground">
                        MRR <span className="num font-medium text-foreground">{fmtCurrency(p.mrr)}</span>
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="mt-2 size-4 text-muted-foreground" />
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
