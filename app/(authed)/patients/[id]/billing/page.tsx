import { notFound } from "next/navigation";
import { CreditCard, Plus, ExternalLink } from "lucide-react";
import { getPatient, getPatientInvoices, invoices, programs } from "@/lib/mock-data";
import { fmtCurrency, fmtDate } from "@/lib/format";
import { SectionCard, StatRow } from "@/components/ui/section-card";
import { InvoiceStatusBadge } from "@/components/clinical/status-badge";
import { Button } from "@/components/ui/button";

export default async function PatientBilling({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const patient = getPatient(id);
  if (!patient) notFound();
  const patientInvoices = getPatientInvoices(patient.id);
  const list = patientInvoices.length > 0 ? patientInvoices : invoices.slice(0, 4);

  return (
    <div className="px-6 py-6 lg:px-8 max-w-5xl">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight">Billing</h2>
          <p className="text-[12.5px] text-muted-foreground">
            Cash-pay subscriptions, invoices, and payment methods · Powered by Stripe Connect
          </p>
        </div>
        <div className="flex gap-1.5">
          <Button variant="outline" size="sm" className="gap-1.5">
            Send payment link
          </Button>
          <Button size="sm" className="gap-1.5">
            <Plus className="size-3.5" /> Create invoice
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SectionCard title="Lifetime value" padded={false}>
          <div className="px-4 pb-4 pt-1">
            <div className="num text-[26px] font-semibold tracking-tight">{fmtCurrency(498800)}</div>
            <div className="text-[12px] text-muted-foreground">Across 10 invoices since Sep 2025</div>
          </div>
        </SectionCard>
        <SectionCard title="Active subscription" padded={false}>
          <div className="px-4 pb-4 pt-1">
            <div className="text-[13px] font-semibold">
              {programs.find((p) => p.id === "pr_1")?.name}
            </div>
            <div className="num text-[13px] text-muted-foreground">
              {fmtCurrency(49900)} / month · Renews May 27
            </div>
          </div>
        </SectionCard>
        <SectionCard title="Card on file" padded={false}>
          <div className="px-4 pb-4 pt-1">
            <div className="flex items-center gap-2">
              <div className="grid h-7 w-12 place-items-center rounded-md bg-muted text-[10px] font-semibold">
                VISA
              </div>
              <span className="num text-[13px]">•••• 4242</span>
            </div>
            <div className="mt-1 text-[12px] text-muted-foreground">Default · Exp 06/27</div>
          </div>
        </SectionCard>
      </div>

      <div className="mt-5">
        <SectionCard title="Invoices" padded={false}>
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11.5px] uppercase tracking-wider text-muted-foreground">
                <th className="h-9 pl-4 pr-3 text-left font-medium">Invoice</th>
                <th className="h-9 px-3 text-left font-medium">Program</th>
                <th className="h-9 px-3 text-right font-medium">Amount</th>
                <th className="h-9 px-3 text-left font-medium">Issued</th>
                <th className="h-9 px-3 text-left font-medium">Due / Paid</th>
                <th className="h-9 px-3 pr-4 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {list.map((inv) => (
                <tr
                  key={inv.id}
                  className="border-b border-border last:border-0 hover:bg-muted/30"
                >
                  <td className="pl-4 pr-3 py-2.5 num font-mono text-[12px] text-foreground/80">
                    {inv.id.toUpperCase()}
                  </td>
                  <td className="px-3 py-2.5">{inv.programName}</td>
                  <td className="px-3 py-2.5 text-right num font-medium">
                    {fmtCurrency(inv.amount)}
                  </td>
                  <td className="px-3 py-2.5 num text-[12px] text-muted-foreground">
                    {fmtDate(inv.issuedAt, "MMM d, yyyy")}
                  </td>
                  <td className="px-3 py-2.5 num text-[12px]">
                    {inv.paidAt ? (
                      <span className="text-emerald-700">
                        Paid {fmtDate(inv.paidAt, "MMM d")}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">
                        Due {fmtDate(inv.dueAt, "MMM d")}
                      </span>
                    )}
                  </td>
                  <td className="px-3 pr-4 py-2.5 text-right">
                    <InvoiceStatusBadge status={inv.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </SectionCard>
      </div>

      <p className="mt-3 text-[11px] text-muted-foreground">
        <CreditCard className="-mt-0.5 inline size-3" /> Stripe operates under the HIPAA payment-processor carve-out.
        No PHI (peptide names, diagnoses) is sent in invoice line items — only generic program names.
      </p>
    </div>
  );
}
