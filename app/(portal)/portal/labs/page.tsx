import { Beaker, Download, TrendingDown } from "lucide-react";
import { TrendLineChart } from "@/components/charts/sparkline";
import { getPatientLabs, patients } from "@/lib/mock-data";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function PortalLabs() {
  const me = patients[0];
  const labs = getPatientLabs(me.id);

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-5 lg:px-8 lg:py-8">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight">My labs</h1>
        <p className="mt-0.5 text-[13.5px] text-muted-foreground">
          We track key markers over time so your provider can fine-tune your protocol.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[14px] font-semibold">HbA1c — your trend</div>
            <div className="text-[12px] text-muted-foreground">Down from 5.9% → 5.3% in 9 months</div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700">
            <TrendingDown className="size-3" /> Improving
          </span>
        </div>
        <TrendLineChart
          data={[
            { x: "Aug", v: 5.9 },
            { x: "Nov", v: 5.6 },
            { x: "Feb", v: 5.4 },
            { x: "May", v: 5.3 },
          ]}
          xKey="x"
          yKey="v"
          yUnit="%"
          color="var(--chart-1)"
          height={180}
        />
      </div>

      {labs.map((l) => (
        <div key={l.id} className="rounded-2xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <div className="flex items-center gap-2">
              <Beaker className="size-4 text-muted-foreground" />
              <span className="text-[14px] font-semibold">{l.panelName}</span>
            </div>
            <button className="inline-flex items-center gap-1 text-[12px] text-muted-foreground hover:text-foreground">
              <Download className="size-3.5" /> PDF
            </button>
          </div>
          <div className="px-5 pb-4 pt-1 text-[11.5px] text-muted-foreground">
            Collected {fmtDate(l.collectedAt, "MMM d, yyyy")} · Results received{" "}
            {fmtDate(l.receivedAt, "MMM d")}
          </div>
          <ul className="divide-y divide-border">
            {l.results.map((r) => (
              <li
                key={r.marker}
                className="flex items-center justify-between gap-3 px-5 py-2.5 text-[13px]"
              >
                <span className="text-foreground/85">{r.marker}</span>
                <div className="flex items-center gap-2">
                  <span className="num font-semibold">
                    {r.value} {r.unit}
                  </span>
                  {r.flag && (
                    <span
                      className={cn(
                        "inline-flex h-5 items-center rounded-md px-1.5 text-[11px] font-medium ring-1 ring-inset uppercase",
                        r.flag === "high"
                          ? "bg-amber-50 text-amber-800 ring-amber-200"
                          : r.flag === "low"
                            ? "bg-blue-50 text-blue-700 ring-blue-200"
                            : "bg-rose-50 text-rose-700 ring-rose-200"
                      )}
                    >
                      {r.flag}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
