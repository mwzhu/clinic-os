import { CreditCard, ExternalLink, Check } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard, StatRow } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { fmtCurrency } from "@/lib/format";

export default function BillingSettings() {
  return (
    <div className="px-6 py-6 lg:px-8 max-w-3xl">
      <PageHeader
        title="Billing & payouts"
        description="Stripe Connect Standard account. Patient payments deposit directly to your bank."
      />

      <SectionCard
        title="Stripe Connect"
        subtitle="Standard account · ID acct_1OZ8c2I3rXQS9P74"
        action={
          <Button variant="outline" size="sm" className="gap-1.5">
            Open in Stripe <ExternalLink className="size-3.5" />
          </Button>
        }
      >
        <div className="space-y-3">
          <StatRow
            label="Account status"
            value={
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <Check className="size-3.5" /> Verified
              </span>
            }
          />
          <StatRow label="Onboarded" value="Aug 28, 2025" />
          <StatRow
            label="Payout schedule"
            value="Daily, T+2 to **** 4421"
            hint="Operating account at Frost Bank"
          />
          <StatRow
            label="Platform fee"
            value="2.9% + $0.30 / transaction"
            hint="Standard Stripe rate"
          />
          <StatRow label="Current balance" value={fmtCurrency(284200)} hint="Next payout May 14" />
          <StatRow label="Lifetime processed" value={fmtCurrency(18248900)} hint="Since launch" />
        </div>
      </SectionCard>

      <SectionCard title="Patient billing settings" className="mt-5">
        <div className="space-y-3 text-[13px]">
          <ToggleRow
            label="Auto-charge card on file for refills"
            description="Charge the patient when a refill is approved, before pharmacy packet is sent."
            on
          />
          <ToggleRow
            label="Text-to-pay for past-due invoices"
            description="Send a Twilio SMS with a Stripe Payment Link when an invoice is 3 days overdue."
            on
          />
          <ToggleRow
            label="Membership pause grace period (14 days)"
            description="Pause subscription billing for up to 14 days at the patient's request."
            on={false}
          />
        </div>
      </SectionCard>

      <p className="mt-3 flex items-start gap-2 rounded-md border border-border bg-muted/30 px-3 py-2.5 text-[12px] text-muted-foreground">
        <CreditCard className="mt-0.5 size-3.5 shrink-0" />
        <span>
          Stripe operates under HIPAA's payment-processor carve-out, not a BAA. Invoice descriptors
          and metadata use only program names — never peptide names, diagnoses, or clinical data.
        </span>
      </p>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  on,
}: {
  label: string;
  description: string;
  on: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/60 pb-3 last:border-0">
      <div>
        <div className="text-[13px] font-medium">{label}</div>
        <div className="text-[12px] text-muted-foreground">{description}</div>
      </div>
      <button
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
          on ? "bg-primary" : "bg-muted"
        }`}
      >
        <span
          className={`absolute top-0.5 size-4 rounded-full bg-white shadow-sm transition-transform ${
            on ? "translate-x-4" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}
