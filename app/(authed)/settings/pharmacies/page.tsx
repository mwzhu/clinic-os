import { Plus, FlaskConical, Check, ChevronRight } from "lucide-react";
import { pharmacies } from "@/lib/mock-data";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function PharmaciesSettings() {
  return (
    <div className="px-6 py-6 lg:px-8 max-w-4xl">
      <PageHeader
        title="Pharmacies"
        description="503A and 503B compounding partners. Verified = at least one round-trip fax confirmation."
        actions={
          <Button size="sm" className="gap-1.5">
            <Plus className="size-3.5" /> Add Pharmacy
          </Button>
        }
      />

      <SectionCard padded={false}>
        <ul className="divide-y divide-border">
          {pharmacies.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-muted/30"
            >
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-md bg-muted text-muted-foreground">
                  <FlaskConical className="size-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13.5px] font-medium">{p.name}</span>
                    <span
                      className={cn(
                        "inline-flex h-4 items-center rounded-sm px-1 text-[10px] font-medium ring-1 ring-inset uppercase",
                        p.type === "503b"
                          ? "bg-blue-50 text-blue-700 ring-blue-200"
                          : "bg-violet-50 text-violet-700 ring-violet-200"
                      )}
                    >
                      {p.type}
                    </span>
                    {p.isVerified && (
                      <span className="inline-flex h-4 items-center gap-0.5 rounded-sm bg-emerald-50 px-1 text-[10px] font-medium uppercase text-emerald-700 ring-1 ring-inset ring-emerald-200">
                        <Check className="size-2.5" /> Verified
                      </span>
                    )}
                  </div>
                  <div className="text-[11.5px] text-muted-foreground">
                    {p.city}, {p.state} · Fax <span className="num">{p.fax}</span>
                    {" · "}
                    Phone <span className="num">{p.phone}</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    Accepts {p.acceptedFormats.join(" · ")}
                  </div>
                </div>
              </div>
              <ChevronRight className="size-4 text-muted-foreground" />
            </li>
          ))}
        </ul>
      </SectionCard>

      <p className="mt-3 text-[12px] text-muted-foreground">
        Outbound packets are sent via Sfax (HIPAA-eligible API with BAA). Status webhooks update
        order state automatically.
      </p>
    </div>
  );
}
