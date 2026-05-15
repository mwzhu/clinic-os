import { CreditCard, Download, ExternalLink, Receipt } from "lucide-react";
import { invoices, patients, programs } from "@/lib/mock-data";
import { fmtCurrency, fmtDate } from "@/lib/format";
import { InvoiceStatusBadge } from "@/components/clinical/status-badge";
import { Button } from "@/components/ui/button";

export default function PortalBilling() {
  const me = patients[0];
  const myInvoices = invoices.filter((i) => i.patientId === me.id);
  const list = myInvoices.length > 0 ? myInvoices : invoices.slice(0, 3);
  const open = list.find((i) => i.status !== "paid");
  const program = programs.find((p) => p.id === "pr_1");

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-5 lg:px-8 lg:py-8">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight">Billing</h1>
        <p className="mt-0.5 text-[13.5px] text-muted-foreground">
          Your subscription, invoices, and payment method
        </p>
      </div>

      {/* Open invoice */}
      {open && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-amber-800">
            Amount due
          </div>
          <div className="num mt-1 text-[32px] font-semibold tracking-tight text-amber-900">
            {fmtCurrency(open.amount)}
          </div>
          <div className="text-[12.5px] text-amber-800">
            {open.programName} · Due {fmtDate(open.dueAt, "MMM d, yyyy")}
          </div>
          <Button size="lg" className="mt-4 w-full gap-2">
            <CreditCard className="size-4" /> Pay with Visa •••• 4242
          </Button>
        </div>
      )}

      {/* Subscription */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="text-[14px] font-semibold">Active program</div>
        {program && (
          <>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-[15px]">{program.name}</span>
              <span className="num text-[15px] font-semibold">
                {fmtCurrency(program.basePriceCents)}/mo
              </span>
            </div>
            <p className="mt-1 text-[12.5px] text-muted-foreground">{program.description}</p>
          </>
        )}
        <div className="mt-3 flex gap-2">
          <Button variant="outline" size="sm" className="flex-1 text-[12.5px]">
            Manage subscription
          </Button>
          <Button variant="outline" size="sm" className="flex-1 text-[12.5px]">
            Pause for vacation
          </Button>
        </div>
      </div>

      {/* Payment method */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="text-[14px] font-semibold">Payment method</div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-8 w-14 place-items-center rounded-md bg-muted text-[11px] font-semibold">
              VISA
            </div>
            <div>
              <div className="num text-[13.5px] font-medium">•••• 4242</div>
              <div className="text-[11.5px] text-muted-foreground">Default · Expires 06/27</div>
            </div>
          </div>
          <Button variant="outline" size="sm" className="text-[12px]">
            Update
          </Button>
        </div>
      </div>

      {/* Invoice history */}
      <div className="rounded-2xl border border-border bg-card">
        <div className="border-b border-border px-5 py-3 text-[14px] font-semibold">
          Invoice history
        </div>
        <ul className="divide-y divide-border">
          {list.map((inv) => (
            <li
              key={inv.id}
              className="flex items-center justify-between gap-3 px-5 py-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="grid size-9 place-items-center rounded-md bg-muted text-muted-foreground">
                  <Receipt className="size-4" />
                </div>
                <div>
                  <div className="num text-[13px] font-medium">{fmtCurrency(inv.amount)}</div>
                  <div className="text-[11.5px] text-muted-foreground">
                    {fmtDate(inv.issuedAt, "MMM d, yyyy")} · {inv.programName}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <InvoiceStatusBadge status={inv.status} />
                <button className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted">
                  <Download className="size-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
