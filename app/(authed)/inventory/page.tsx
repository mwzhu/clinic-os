import Link from "next/link";
import {
  Boxes,
  Package,
  AlertTriangle,
  TrendingDown,
  Plus,
  ArrowUpRight,
  Calendar,
} from "lucide-react";
import { inventoryLots, inventoryProducts, pharmacies } from "@/lib/mock-data";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { fmtDate, daysUntil } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function InventoryPage() {
  const lowStock = inventoryProducts.filter((p) => p.currentQuantity <= p.lowStockThreshold);
  const expiring = inventoryLots
    .filter((l) => daysUntil(l.expirationDate) <= 60 && daysUntil(l.expirationDate) >= 0)
    .sort((a, b) => a.expirationDate.localeCompare(b.expirationDate));

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Inventory"
        description="Vials in/out with lot-level traceability — every vial tied to a patient and a date."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Calendar className="size-3.5" /> Expiring view
            </Button>
            <Button size="sm" className="gap-1.5">
              <Plus className="size-3.5" /> Receive shipment
            </Button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
        <KpiCard
          label="Products"
          value={inventoryProducts.length}
          hint={`${inventoryLots.length} active lots`}
          icon={Boxes}
          tone="default"
        />
        <KpiCard
          label="Low stock"
          value={lowStock.length}
          hint="Reorder threshold reached"
          icon={TrendingDown}
          tone="amber"
        />
        <KpiCard
          label="Expiring ≤60 days"
          value={expiring.length}
          hint={`${expiring.reduce((s, l) => s + l.currentQuantity, 0)} units at risk`}
          icon={AlertTriangle}
          tone="rose"
        />
      </div>

      {/* Products */}
      <SectionCard title="Products" subtitle="Current on-hand by SKU" padded={false}>
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-[11.5px] uppercase tracking-wider text-muted-foreground">
              <th className="h-9 pl-4 pr-3 text-left font-medium">Product</th>
              <th className="h-9 px-3 text-left font-medium">Pharmacy source</th>
              <th className="h-9 px-3 text-right font-medium">On hand</th>
              <th className="h-9 px-3 text-right font-medium">Expiring 60d</th>
              <th className="h-9 px-3 text-right font-medium">Low-stock at</th>
              <th className="h-9 px-3 pr-4 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {inventoryProducts.map((p) => {
              const ph = pharmacies.find((x) => x.id === p.pharmacyId);
              const low = p.currentQuantity <= p.lowStockThreshold;
              return (
                <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                  <td className="pl-4 pr-3 py-2.5">
                    <div className="font-medium">{p.name}</div>
                    <div className="text-[11px] text-muted-foreground">{p.formulation}</div>
                  </td>
                  <td className="px-3 py-2.5 text-[12.5px]">
                    {ph?.name}
                    <div className="text-[11px] text-muted-foreground">{ph?.type.toUpperCase()}</div>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <span className="num text-[14px] font-semibold">{p.currentQuantity}</span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    {p.expiringWithin60Days > 0 ? (
                      <span className="num font-medium text-rose-700">
                        {p.expiringWithin60Days}
                      </span>
                    ) : (
                      <span className="num text-muted-foreground">0</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 num text-right text-[12px] text-muted-foreground">
                    {p.lowStockThreshold}
                  </td>
                  <td className="pr-4 pl-3 py-2.5 text-right">
                    {low ? (
                      <span className="inline-flex h-5 items-center rounded-md bg-amber-50 px-1.5 text-[11px] font-medium text-amber-800 ring-1 ring-inset ring-amber-200">
                        Reorder
                      </span>
                    ) : (
                      <span className="inline-flex h-5 items-center rounded-md bg-emerald-50 px-1.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                        Stocked
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </SectionCard>

      {/* Lots */}
      <SectionCard
        title="Lots — full traceability"
        subtitle="Each lot is tied to a receive event and traced to every patient who received a dose"
        padded={false}
        className="mt-6"
      >
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-[11.5px] uppercase tracking-wider text-muted-foreground">
              <th className="h-9 pl-4 pr-3 text-left font-medium">Lot #</th>
              <th className="h-9 px-3 text-left font-medium">Product</th>
              <th className="h-9 px-3 text-left font-medium">Expires</th>
              <th className="h-9 px-3 text-left font-medium">Location</th>
              <th className="h-9 px-3 text-right font-medium">Received / Current</th>
              <th className="h-9 px-3 text-right font-medium">Patients</th>
              <th className="h-9 pl-3 pr-4 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {inventoryLots.map((l) => {
              const product = inventoryProducts.find((p) => p.id === l.productId);
              const days = daysUntil(l.expirationDate);
              const isExpiring = days <= 60;
              return (
                <tr key={l.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                  <td className="pl-4 pr-3 py-2.5 num font-mono text-[12px] font-medium">
                    {l.lotNumber}
                  </td>
                  <td className="px-3 py-2.5">{product?.name}</td>
                  <td className="px-3 py-2.5 text-[12.5px]">
                    <span className={cn("num", isExpiring && "font-medium text-rose-700")}>
                      {fmtDate(l.expirationDate, "MMM d, yyyy")}
                    </span>
                    <div className="num text-[11px] text-muted-foreground">in {days}d</div>
                  </td>
                  <td className="px-3 py-2.5 text-[12.5px] text-muted-foreground">{l.location}</td>
                  <td className="px-3 py-2.5 text-right">
                    <span className="num text-[13px] font-semibold">{l.currentQuantity}</span>
                    <span className="num text-[11px] text-muted-foreground"> / {l.receivedQuantity}</span>
                  </td>
                  <td className="px-3 py-2.5 num text-right text-[12.5px]">{l.patientsServed}</td>
                  <td className="pl-3 pr-4 py-2.5 text-right">
                    {isExpiring ? (
                      <span className="inline-flex h-5 items-center rounded-md bg-rose-50 px-1.5 text-[11px] font-medium text-rose-700 ring-1 ring-inset ring-rose-200">
                        Expiring
                      </span>
                    ) : l.currentQuantity < l.receivedQuantity * 0.25 ? (
                      <span className="inline-flex h-5 items-center rounded-md bg-amber-50 px-1.5 text-[11px] font-medium text-amber-800 ring-1 ring-inset ring-amber-200">
                        Low
                      </span>
                    ) : (
                      <span className="inline-flex h-5 items-center rounded-md bg-emerald-50 px-1.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                        Active
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </SectionCard>

      <div className="mt-3 text-[12px] text-muted-foreground">
        Need a recall list? Filter by lot number and export all patients who received doses from that lot.{" "}
        <Link href="#" className="text-foreground hover:underline">
          Run recall query
        </Link>
        <ArrowUpRight className="-mt-0.5 ml-0.5 inline size-3" />
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: "default" | "amber" | "rose";
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-3.5 py-3">
      <div
        className={cn(
          "grid size-10 place-items-center rounded-md ring-1 ring-inset",
          tone === "default" && "bg-foreground/5 text-foreground ring-foreground/10",
          tone === "amber" && "bg-amber-50 text-amber-800 ring-amber-200",
          tone === "rose" && "bg-rose-50 text-rose-700 ring-rose-200"
        )}
      >
        <Icon className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="num text-[20px] font-semibold leading-tight">{value}</div>
        {hint && <div className="text-[11px] text-muted-foreground">{hint}</div>}
      </div>
    </div>
  );
}
