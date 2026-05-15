import { notFound } from "next/navigation";
import { Plus, Pill, FileText, Send } from "lucide-react";
import {
  getPatient,
  getPatientOrders,
  medicationOrders,
  pharmacies,
  users,
} from "@/lib/mock-data";
import { fmtDate, fmtRelative } from "@/lib/format";
import { SectionCard } from "@/components/ui/section-card";
import { OrderStatusBadge } from "@/components/clinical/status-badge";
import { Button } from "@/components/ui/button";

export default async function PatientOrders({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const patient = getPatient(id);
  if (!patient) notFound();
  const orders = getPatientOrders(patient.id);
  // Pad with some related orders for visual richness if few
  const allRelated = orders.length > 0 ? orders : medicationOrders.slice(0, 3);

  return (
    <div className="px-6 py-6 lg:px-8 max-w-5xl">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight">Orders</h2>
          <p className="text-[12.5px] text-muted-foreground">
            All medication orders, pharmacy packets, and dispense records
          </p>
        </div>
        <Button size="sm" className="gap-1.5">
          <Plus className="size-3.5" /> New Order
        </Button>
      </div>

      <div className="space-y-3">
        {allRelated.map((o) => {
          const pharmacy = pharmacies.find((p) => p.id === o.pharmacyId);
          const signer = users.find((u) => u.id === o.signedByUserId);
          return (
            <SectionCard
              key={o.id}
              title={
                <div className="flex items-center gap-2">
                  <Pill className="size-4 text-muted-foreground" />
                  <span>
                    {o.peptideName} · {o.dose}
                  </span>
                  <OrderStatusBadge status={o.status} />
                </div>
              }
              subtitle={
                <>
                  {o.frequency} · {o.quantity} · Pharmacy {pharmacy?.name} · Created{" "}
                  {fmtRelative(o.createdAt)}
                </>
              }
              action={
                <div className="flex gap-1.5">
                  {o.status === "draft" && (
                    <Button size="sm" className="h-7 gap-1.5">
                      <FileText className="size-3.5" /> Sign
                    </Button>
                  )}
                  {o.status === "signed" && (
                    <Button size="sm" className="h-7 gap-1.5">
                      <Send className="size-3.5" /> Send to pharmacy
                    </Button>
                  )}
                  <Button variant="outline" size="sm" className="h-7">
                    View packet
                  </Button>
                </div>
              }
              padded={false}
            >
              <div className="grid grid-cols-2 gap-3 px-4 pb-3 text-[12.5px] md:grid-cols-4">
                <Field label="Concentration" value={o.concentration} />
                <Field label="Route" value={o.route} />
                <Field label="Cycle length" value={`${o.cycleLengthDays} days`} />
                <Field label="Refills" value={`${o.refills}`} />
              </div>
              <div className="border-t border-border px-4 py-3 text-[12.5px]">
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Rationale
                </div>
                <div className="mt-0.5 text-foreground/90">{o.rationale}</div>
                {o.doseChangeReason && (
                  <>
                    <div className="mt-2 text-[11px] uppercase tracking-wider text-muted-foreground">
                      Dose change reason (required)
                    </div>
                    <div className="mt-0.5 text-foreground/90">{o.doseChangeReason}</div>
                  </>
                )}
              </div>
              <div className="grid grid-cols-1 divide-y border-t border-border text-[12px] text-muted-foreground md:grid-cols-3 md:divide-x md:divide-y-0">
                <TimelineCell
                  label="Signed"
                  by={signer?.name}
                  ts={o.signedAt ? fmtDate(o.signedAt, "MMM d, h:mm a") : "—"}
                />
                <TimelineCell label="Sent" ts={o.sentAt ? fmtDate(o.sentAt, "MMM d, h:mm a") : "—"} />
                <TimelineCell
                  label={o.status === "dispensed" ? "Dispensed" : "Acknowledged"}
                  ts={
                    o.dispensedAt
                      ? fmtDate(o.dispensedAt, "MMM d, h:mm a")
                      : o.acknowledgedAt
                        ? fmtDate(o.acknowledgedAt, "MMM d, h:mm a")
                        : "—"
                  }
                  extra={o.lotNumbers.length > 0 ? `Lot ${o.lotNumbers.join(", ")}` : undefined}
                />
              </div>
            </SectionCard>
          );
        })}
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-medium text-foreground">{value}</div>
    </div>
  );
}

function TimelineCell({
  label,
  by,
  ts,
  extra,
}: {
  label: string;
  by?: string;
  ts: string;
  extra?: string;
}) {
  return (
    <div className="px-4 py-2.5">
      <div className="text-[11px] uppercase tracking-wider">{label}</div>
      <div className="num text-[12.5px] font-medium text-foreground">{ts}</div>
      {by && <div className="text-[11px] text-muted-foreground">{by}</div>}
      {extra && <div className="text-[11px] text-muted-foreground">{extra}</div>}
    </div>
  );
}
