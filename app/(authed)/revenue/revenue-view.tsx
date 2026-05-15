"use client";

import { useMemo, useState } from "react";
import {
  CreditCard,
  Receipt,
  Package,
  Gift,
  Plus,
  Minus,
  X,
  CircleCheck,
  ScanLine,
  Tag,
} from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { StatTile } from "@/components/shell/stat-tile";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { getPatient } from "@/lib/mock-data";
import {
  serviceCatalog,
  clinicPackages,
  patientPackages,
  giftCards,
  revenueStats,
} from "@/lib/mock-ops";
import { fmtCurrency, fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";

type Tab = "pos" | "packages" | "giftcards";

export function RevenueView() {
  const [tab, setTab] = useState<Tab>("pos");

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Revenue & POS"
        description="Point-of-sale checkout, prepaid packages, and gift cards — all reconciled with memberships and credits."
      />

      <div className="mb-5 grid grid-cols-2 gap-2 md:grid-cols-4">
        <StatTile
          icon={Receipt}
          tone="emerald"
          label="Today's sales"
          value={fmtCurrency(revenueStats.todaySalesCents)}
          hint={`${revenueStats.todayTransactions} transactions`}
        />
        <StatTile
          icon={Package}
          tone="violet"
          label="Package revenue"
          value={fmtCurrency(revenueStats.packageRevenueCents)}
          hint="Lifetime"
        />
        <StatTile
          icon={CreditCard}
          tone="blue"
          label="Active packages"
          value={revenueStats.activePackages}
        />
        <StatTile
          icon={Gift}
          tone="amber"
          label="Gift card liability"
          value={fmtCurrency(revenueStats.giftCardLiabilityCents)}
        />
      </div>

      {/* Tabs */}
      <div className="mb-4 inline-flex rounded-md border border-border bg-muted/40 p-0.5 text-[12.5px]">
        {(
          [
            ["pos", "POS Checkout"],
            ["packages", "Packages"],
            ["giftcards", "Gift Cards"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cn(
              "rounded px-3 py-1.5 transition-colors",
              tab === id
                ? "bg-background font-medium text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "pos" && <PosCheckout />}
      {tab === "packages" && <Packages />}
      {tab === "giftcards" && <GiftCards />}
    </div>
  );
}

// ── POS ──────────────────────────────────────────────────────

function PosCheckout() {
  const [cart, setCart] = useState<Record<string, number>>({ sv_3: 1 });
  const [memberDiscount, setMemberDiscount] = useState(true);
  const [paid, setPaid] = useState(false);

  const lines = Object.entries(cart).filter(([, q]) => q > 0);
  const subtotal = useMemo(
    () =>
      lines.reduce((s, [id, q]) => {
        const sv = serviceCatalog.find((x) => x.id === id);
        return s + (sv?.priceCents ?? 0) * q;
      }, 0),
    [lines]
  );
  const discount = memberDiscount ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal - discount;

  function add(id: string) {
    setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
    setPaid(false);
  }
  function setQty(id: string, q: number) {
    setCart((c) => ({ ...c, [id]: Math.max(0, q) }));
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      {/* Catalog */}
      <div>
        <h2 className="mb-2 text-[13px] font-semibold">Add a service</h2>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {serviceCatalog
            .filter((s) => s.category !== "Consult" || true)
            .map((s) => (
              <button
                key={s.id}
                onClick={() => add(s.id)}
                className="rounded-lg border border-border bg-card p-3 text-left transition-all hover:border-primary/40 hover:shadow-sm"
              >
                <div className="text-[12.5px] font-semibold leading-snug">{s.name}</div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">{s.category}</div>
                <div className="num mt-2 text-[14px] font-semibold text-foreground">
                  {fmtCurrency(s.priceCents)}
                </div>
              </button>
            ))}
        </div>
      </div>

      {/* Cart */}
      <div className="rounded-xl border border-border bg-card">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <ScanLine className="size-4 text-primary" />
          <span className="text-[13px] font-semibold">Current sale</span>
          <span className="ml-auto text-[11.5px] text-muted-foreground">Walk-in</span>
        </div>

        {paid ? (
          <div className="grid place-items-center px-4 py-12 text-center">
            <CircleCheck className="mb-2 size-9 text-emerald-600" />
            <div className="text-[14px] font-semibold">Payment complete</div>
            <div className="num text-[13px] text-muted-foreground">
              {fmtCurrency(total)} charged
            </div>
            <Button
              size="sm"
              variant="outline"
              className="mt-3"
              onClick={() => {
                setCart({});
                setPaid(false);
              }}
            >
              New sale
            </Button>
          </div>
        ) : (
          <>
            <div className="max-h-[280px] divide-y divide-border/60 overflow-y-auto">
              {lines.length === 0 && (
                <div className="px-4 py-10 text-center text-[12.5px] text-muted-foreground">
                  Tap a service to start a sale.
                </div>
              )}
              {lines.map(([id, q]) => {
                const sv = serviceCatalog.find((x) => x.id === id)!;
                return (
                  <div key={id} className="flex items-center gap-2 px-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] font-medium">{sv.name}</div>
                      <div className="num text-[11px] text-muted-foreground">
                        {fmtCurrency(sv.priceCents)} each
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon-xs"
                        variant="outline"
                        onClick={() => setQty(id, q - 1)}
                      >
                        <Minus className="size-3" />
                      </Button>
                      <span className="num w-5 text-center text-[12.5px] font-medium">{q}</span>
                      <Button
                        size="icon-xs"
                        variant="outline"
                        onClick={() => setQty(id, q + 1)}
                      >
                        <Plus className="size-3" />
                      </Button>
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        onClick={() => setQty(id, 0)}
                        aria-label="Remove"
                      >
                        <X className="size-3" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 border-t border-border px-4 py-3">
              <label className="flex items-center justify-between text-[12.5px]">
                <span className="flex items-center gap-1.5">
                  <Tag className="size-3.5 text-muted-foreground" />
                  Member discount (10%)
                </span>
                <Switch checked={memberDiscount} onCheckedChange={setMemberDiscount} />
              </label>
              <div className="flex justify-between text-[12.5px]">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="num">{fmtCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[12.5px] text-emerald-700">
                  <span>Member discount</span>
                  <span className="num">−{fmtCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-2 text-[14px] font-semibold">
                <span>Total</span>
                <span className="num">{fmtCurrency(total)}</span>
              </div>
              <Button
                className="mt-1 w-full gap-1.5"
                disabled={total <= 0}
                onClick={() => setPaid(true)}
              >
                <CreditCard className="size-4" /> Charge card · tap to pay
              </Button>
              <p className="text-center text-[10.5px] text-muted-foreground">
                Stripe Terminal · no PHI on the receipt
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── Packages ─────────────────────────────────────────────────

function Packages() {
  return (
    <div className="space-y-5">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-[13px] font-semibold">Package offerings</h2>
          <Button size="sm" variant="outline" className="gap-1.5">
            <Plus className="size-3.5" /> New package
          </Button>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {clinicPackages.map((p) => (
            <div key={p.id} className="rounded-lg border border-border bg-card p-3">
              <div className="text-[12.5px] font-semibold leading-snug">{p.name}</div>
              <div className="mt-0.5 text-[11px] text-muted-foreground">
                {p.creditCount} × {p.serviceName}
              </div>
              <div className="num mt-2 text-[15px] font-semibold">{fmtCurrency(p.priceCents)}</div>
              <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-[11px] text-muted-foreground">
                <span>{p.activeBuyers} active</span>
                <span>{p.expiryDays}-day expiry</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="border-b border-border px-4 py-2.5 text-[13px] font-semibold">
          Active patient packages
        </div>
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-[11.5px] uppercase tracking-wider text-muted-foreground">
              <th className="h-9 px-3 pl-4 text-left font-medium">Patient</th>
              <th className="h-9 px-3 text-left font-medium">Package</th>
              <th className="h-9 px-3 text-left font-medium">Credits remaining</th>
              <th className="h-9 px-3 pr-4 text-right font-medium">Expires</th>
            </tr>
          </thead>
          <tbody>
            {patientPackages.map((pp) => {
              const patient = getPatient(pp.patientId);
              const pct = (pp.creditsRemaining / pp.creditsTotal) * 100;
              return (
                <tr key={pp.id} className="border-b border-border last:border-0">
                  <td className="px-3 py-2.5 pl-4 font-medium">
                    {patient?.firstName} {patient?.lastName}
                  </td>
                  <td className="px-3 py-2.5 text-muted-foreground">{pp.packageName}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="num text-[12px] font-medium">
                        {pp.creditsRemaining}/{pp.creditsTotal}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 pr-4 text-right text-muted-foreground">
                    {fmtDate(pp.expiresAt, "MMM d, yyyy")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Gift cards ───────────────────────────────────────────────

function GiftCards() {
  const statusTone: Record<string, string> = {
    active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    redeemed: "bg-zinc-100 text-zinc-600 ring-zinc-200",
    expired: "bg-rose-50 text-rose-700 ring-rose-200",
  };
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <span className="text-[13px] font-semibold">Issued gift cards</span>
        <Button size="sm" variant="outline" className="gap-1.5">
          <Plus className="size-3.5" /> Issue card
        </Button>
      </div>
      <table className="w-full text-[13px]">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-[11.5px] uppercase tracking-wider text-muted-foreground">
            <th className="h-9 px-3 pl-4 text-left font-medium">Code</th>
            <th className="h-9 px-3 text-left font-medium">Purchaser</th>
            <th className="h-9 px-3 text-left font-medium">Issued</th>
            <th className="h-9 px-3 text-left font-medium">Balance</th>
            <th className="h-9 px-3 pr-4 text-right font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {giftCards.map((g) => (
            <tr key={g.id} className="border-b border-border last:border-0">
              <td className="px-3 py-2.5 pl-4">
                <span className="num font-mono text-[12px]">{g.code}</span>
              </td>
              <td className="px-3 py-2.5">{g.purchaserName}</td>
              <td className="px-3 py-2.5 text-muted-foreground">
                {fmtDate(g.issuedAt, "MMM d, yyyy")}
              </td>
              <td className="px-3 py-2.5">
                <span className="num font-medium">{fmtCurrency(g.balanceCents)}</span>
                <span className="num text-[11px] text-muted-foreground">
                  {" "}
                  / {fmtCurrency(g.initialCents)}
                </span>
              </td>
              <td className="px-3 py-2.5 pr-4 text-right">
                <span
                  className={cn(
                    "inline-flex h-5 items-center rounded-md px-1.5 text-[11px] font-medium capitalize ring-1 ring-inset",
                    statusTone[g.status]
                  )}
                >
                  {g.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
