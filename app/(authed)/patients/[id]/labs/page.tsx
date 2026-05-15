import { notFound } from "next/navigation";
import { Plus, Beaker, Upload, ChevronRight } from "lucide-react";
import { getPatient, getPatientLabs, labResults, users } from "@/lib/mock-data";
import { fmtDate } from "@/lib/format";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { TrendLineChart } from "@/components/charts/sparkline";
import { cn } from "@/lib/utils";

export default async function PatientLabs({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const patient = getPatient(id);
  if (!patient) notFound();
  const labs = getPatientLabs(patient.id);
  const allLabs = labs.length > 0 ? labs : labResults.slice(0, 2);

  return (
    <div className="px-6 py-6 lg:px-8 max-w-5xl">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight">Labs</h2>
          <p className="text-[12.5px] text-muted-foreground">
            {allLabs.length} panel(s) on file. Manual upload + structured entry; integrations in V1.
          </p>
        </div>
        <div className="flex gap-1.5">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Upload className="size-3.5" /> Upload PDF
          </Button>
          <Button size="sm" className="gap-1.5">
            <Plus className="size-3.5" /> Order Labs
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <SectionCard title="HbA1c trend" subtitle="Quarterly cadence">
          <TrendLineChart
            data={[
              { x: "Aug '25", v: 5.9 },
              { x: "Nov '25", v: 5.6 },
              { x: "Feb '26", v: 5.4 },
              { x: "May '26", v: 5.3 },
            ]}
            xKey="x"
            yKey="v"
            yUnit="%"
            color="var(--chart-2)"
          />
        </SectionCard>
        <SectionCard title="LDL cholesterol" subtitle="Quarterly cadence">
          <TrendLineChart
            data={[
              { x: "Aug '25", v: 124 },
              { x: "Nov '25", v: 118 },
              { x: "Feb '26", v: 108 },
              { x: "May '26", v: 102 },
            ]}
            xKey="x"
            yKey="v"
            yUnit=" mg/dL"
            color="var(--chart-3)"
          />
        </SectionCard>
      </div>

      <div className="mt-5 space-y-3">
        {allLabs.map((lab) => {
          const reviewer = users.find((u) => u.id === lab.reviewedByUserId);
          return (
            <SectionCard
              key={lab.id}
              title={
                <div className="flex items-center gap-2">
                  <Beaker className="size-4 text-muted-foreground" />
                  <span>{lab.panelName}</span>
                </div>
              }
              subtitle={
                <>
                  Collected {fmtDate(lab.collectedAt, "MMM d, yyyy")} · Received{" "}
                  {fmtDate(lab.receivedAt, "MMM d")}
                  {reviewer && <> · Reviewed by {reviewer.name}</>}
                </>
              }
              action={
                <Button variant="outline" size="sm" className="h-7 gap-1.5">
                  View PDF <ChevronRight className="size-3.5" />
                </Button>
              }
              padded={false}
            >
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-y border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
                    <th className="h-8 pl-4 pr-3 text-left font-medium">Marker</th>
                    <th className="h-8 px-3 text-right font-medium">Value</th>
                    <th className="h-8 px-3 text-left font-medium">Reference</th>
                    <th className="h-8 px-3 pr-4 text-left font-medium">Flag</th>
                  </tr>
                </thead>
                <tbody>
                  {lab.results.map((r) => (
                    <tr key={r.marker} className="border-b border-border last:border-0">
                      <td className="pl-4 pr-3 py-2 text-foreground/85">{r.marker}</td>
                      <td className="px-3 py-2 text-right num font-medium">
                        {r.value} {r.unit}
                      </td>
                      <td className="px-3 py-2 num text-[12px] text-muted-foreground">
                        {r.refLow !== undefined ? `${r.refLow} – ${r.refHigh}` : "—"}
                      </td>
                      <td className="px-3 pr-4 py-2">
                        {r.flag && (
                          <span
                            className={cn(
                              "inline-flex h-5 items-center rounded-md px-1.5 text-[11px] font-medium ring-1 ring-inset uppercase",
                              r.flag === "high" &&
                                "bg-amber-50 text-amber-800 ring-amber-200",
                              r.flag === "low" && "bg-blue-50 text-blue-700 ring-blue-200",
                              r.flag === "critical" && "bg-rose-50 text-rose-700 ring-rose-200"
                            )}
                          >
                            {r.flag}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </SectionCard>
          );
        })}
      </div>
    </div>
  );
}
