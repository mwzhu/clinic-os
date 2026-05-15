import { Building2, Globe, Phone, MapPin } from "lucide-react";
import { clinic } from "@/lib/mock-data";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard, StatRow } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";

export default function ClinicSettings() {
  return (
    <div className="px-6 py-6 lg:px-8 max-w-3xl">
      <PageHeader
        title="Clinic"
        description="Identity, locations, hours, and patient-facing brand."
        actions={<Button size="sm">Save changes</Button>}
      />

      <SectionCard
        title="Identity"
        subtitle="Shown to patients and partner pharmacies"
      >
        <Field label="Clinic name" defaultValue={clinic.name} />
        <Field label="Address" defaultValue={`${clinic.address}, ${clinic.city}, ${clinic.state}`} />
        <Field label="Phone" defaultValue="(512) 555-1000" />
        <Field label="Patient-facing URL" defaultValue="portal.vitalhw.com" />
        <Field label="Timezone" defaultValue="America/Chicago (Central)" />
      </SectionCard>

      <SectionCard title="Hours" className="mt-5" padded={false}>
        <table className="w-full text-[13px]">
          <tbody>
            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(
              (d) => (
                <tr key={d} className="border-b border-border last:border-0">
                  <td className="pl-4 pr-3 py-2 text-muted-foreground">{d}</td>
                  <td className="px-3 py-2 num">
                    {d === "Sunday" ? "Closed" : d === "Saturday" ? "9:00 AM – 1:00 PM" : "8:00 AM – 6:00 PM"}
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </SectionCard>

      <SectionCard title="HIPAA & compliance" className="mt-5" padded={false}>
        <div className="px-4 pb-3">
          <StatRow label="BAAs signed" value="9 of 9 vendors" hint="AWS, WorkOS, Sfax, Twilio, SES, Sentry, PostHog, Inngest" />
          <StatRow label="Risk analysis" value="Completed 2026-03-12" hint="Annual" />
          <StatRow label="Workforce training" value="6 of 6 staff" hint="2026-02-04" />
          <StatRow label="SOC 2 Type I" value="In progress" hint="Target: Q3 2026 (Vanta)" />
        </div>
      </SectionCard>
    </div>
  );
}

function Field({ label, defaultValue }: { label: string; defaultValue: string }) {
  return (
    <div className="flex items-baseline gap-4 border-b border-border/60 py-3 last:border-0">
      <label className="w-44 shrink-0 text-[12.5px] text-muted-foreground">{label}</label>
      <input
        defaultValue={defaultValue}
        className="flex-1 rounded-md border border-border bg-background px-2.5 py-1.5 text-[13px] outline-none focus:ring-2 focus:ring-primary/30"
      />
    </div>
  );
}
