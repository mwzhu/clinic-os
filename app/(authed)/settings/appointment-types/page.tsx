import { Plus } from "lucide-react";
import { appointmentTypes } from "@/lib/mock-data";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function AppointmentTypesSettings() {
  return (
    <div className="px-6 py-6 lg:px-8 max-w-3xl">
      <PageHeader
        title="Appointment types"
        description="Configure visit types, durations, colors, and online-booking availability."
        actions={
          <Button size="sm" className="gap-1.5">
            <Plus className="size-3.5" /> New Type
          </Button>
        }
      />

      <SectionCard padded={false}>
        <ul className="divide-y divide-border">
          {appointmentTypes.map((t) => (
            <li
              key={t.id}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "size-3 rounded-full",
                    {
                      emerald: "bg-emerald-500",
                      blue: "bg-blue-500",
                      violet: "bg-violet-500",
                      amber: "bg-amber-500",
                      cyan: "bg-cyan-500",
                      rose: "bg-rose-500",
                    }[t.color] ?? "bg-zinc-400"
                  )}
                />
                <div>
                  <div className="text-[13.5px] font-medium">{t.name}</div>
                  <div className="num text-[11.5px] text-muted-foreground">
                    {t.durationMinutes} min ·{" "}
                    {t.onlineBookable ? "Online bookable" : "Internal only"}
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm" className="h-7 text-[12px]">
                Edit
              </Button>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
