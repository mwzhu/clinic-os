import Link from "next/link";
import { Pill, Plus, FileText, Send, ChevronRight } from "lucide-react";
import { medicationOrders, pharmacies, getPatient, users } from "@/lib/mock-data";
import { fmtDate, fmtRelative } from "@/lib/format";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/clinical/status-badge";
import { PatientCell } from "@/components/clinical/patient-cell";
import { cn } from "@/lib/utils";

export default function OrdersPharmacyPage() {
  const buckets = {
    draft: medicationOrders.filter((o) => o.status === "draft" || o.status === "pending_signature"),
    sent: medicationOrders.filter((o) => o.status === "signed" || o.status === "sent"),
    inFlight: medicationOrders.filter((o) => o.status === "acknowledged"),
    dispensed: medicationOrders.filter((o) => o.status === "dispensed"),
  };

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Orders & pharmacy"
        description="All outbound medication orders, pharmacy packets, fax status, and dispense records."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5">
              <FileText className="size-3.5" /> Pharmacy directory
            </Button>
            <Button size="sm" className="gap-1.5">
              <Plus className="size-3.5" /> New Order
            </Button>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <BucketCard
          label="Awaiting signature"
          count={buckets.draft.length}
          tone="amber"
        />
        <BucketCard
          label="Signed / Sent"
          count={buckets.sent.length}
          tone="blue"
        />
        <BucketCard
          label="Acknowledged"
          count={buckets.inFlight.length}
          tone="emerald"
        />
        <BucketCard
          label="Dispensed (30d)"
          count={buckets.dispensed.length}
          tone="default"
        />
      </div>

      <SectionCard
        title="All orders"
        subtitle={`${medicationOrders.length} orders in the last 30 days`}
        padded={false}
      >
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-[11.5px] uppercase tracking-wider text-muted-foreground">
              <th className="h-9 pl-4 pr-3 text-left font-medium">Patient</th>
              <th className="h-9 px-3 text-left font-medium">Peptide / Dose</th>
              <th className="h-9 px-3 text-left font-medium">Pharmacy</th>
              <th className="h-9 px-3 text-left font-medium">Signed by</th>
              <th className="h-9 px-3 text-left font-medium">Created</th>
              <th className="h-9 px-3 pr-4 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {medicationOrders.map((o) => {
              const patient = getPatient(o.patientId);
              const pharmacy = pharmacies.find((p) => p.id === o.pharmacyId);
              const signer = users.find((u) => u.id === o.signedByUserId);
              return (
                <tr
                  key={o.id}
                  className="border-b border-border last:border-0 transition-colors hover:bg-muted/30"
                >
                  <td className="pl-4 pr-3 py-2.5">
                    {patient && <PatientCell patient={patient} size="sm" />}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-medium">{o.peptideName}</div>
                    <div className="num text-[11.5px] text-muted-foreground">
                      {o.dose} · {o.frequency}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-[12.5px]">{pharmacy?.name}</td>
                  <td className="px-3 py-2.5 text-[12.5px]">
                    {signer ? signer.name : <span className="text-muted-foreground">—</span>}
                  </td>
                  <td className="px-3 py-2.5 num text-[12.5px] text-muted-foreground">
                    {fmtDate(o.createdAt, "MMM d")}
                    <div className="text-[11px]">{fmtRelative(o.createdAt)}</div>
                  </td>
                  <td className="pr-4 pl-3 py-2.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <OrderStatusBadge status={o.status} />
                      {(o.status === "signed" || o.status === "draft") && (
                        <Button size="sm" variant="outline" className="h-7 gap-1.5 text-[12px]">
                          <Send className="size-3" /> {o.status === "draft" ? "Sign" : "Resend"}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </SectionCard>

      <SectionCard
        title="Pharmacy directory"
        subtitle="Verified partners with structured order packet support"
        padded={false}
        className="mt-6"
      >
        <ul className="divide-y divide-border">
          {pharmacies.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="grid size-9 place-items-center rounded-md bg-muted text-muted-foreground">
                  <Pill className="size-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium">{p.name}</span>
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
                      <span className="inline-flex h-4 items-center rounded-sm bg-emerald-50 px-1 text-[10px] font-medium uppercase text-emerald-700 ring-1 ring-inset ring-emerald-200">
                        Verified
                      </span>
                    )}
                  </div>
                  <div className="text-[11.5px] text-muted-foreground">
                    {p.city}, {p.state} · Fax {p.fax} · {p.acceptedFormats.join(", ")}
                  </div>
                </div>
              </div>
              <Link
                href="#"
                className="inline-flex items-center gap-1 text-[12px] text-muted-foreground hover:text-foreground"
              >
                Manage <ChevronRight className="size-3.5" />
              </Link>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}

function BucketCard({
  label,
  count,
  tone,
}: {
  label: string;
  count: number;
  tone: "amber" | "blue" | "emerald" | "default";
}) {
  return (
    <div className="rounded-lg border border-border bg-card px-3.5 py-3">
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "size-2 rounded-full",
            tone === "amber" && "bg-amber-500",
            tone === "blue" && "bg-blue-500",
            tone === "emerald" && "bg-emerald-500",
            tone === "default" && "bg-foreground/30"
          )}
        />
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      </div>
      <div className="num mt-1 text-[22px] font-semibold">{count}</div>
    </div>
  );
}
