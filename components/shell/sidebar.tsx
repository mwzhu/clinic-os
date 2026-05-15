"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Users,
  ClipboardList,
  Pill,
  Boxes,
  Calendar,
  BarChart3,
  ShieldCheck,
  Activity,
  ChevronDown,
  Headset,
  NotebookPen,
  BadgeCheck,
  Inbox,
  ListChecks,
  ClipboardCheck,
  UserPlus,
  Megaphone,
  Workflow,
  Star,
  CreditCard,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { clinic, users, dashboardMetrics } from "@/lib/mock-data";
import { refillRequests, sideEffectCheckIns } from "@/lib/mock-data";
import { conversations } from "@/lib/mock-comms";
import { approvalItems } from "@/lib/mock-ai";
import { reviews } from "@/lib/mock-marketing";
import { tasks } from "@/lib/mock-ops";

const me = users[0]; // current user is the owner

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: () => number;
  tone?: "default" | "alert";
};

type NavGroup = { label: string; items: NavItem[] };

const navGroups: NavGroup[] = [
  {
    label: "AI",
    items: [
      { href: "/ai/front-desk", label: "AI Front Desk", icon: Headset },
      { href: "/ai/scribe", label: "AI Scribe", icon: NotebookPen },
      {
        href: "/ai/approvals",
        label: "Approvals",
        icon: BadgeCheck,
        badge: () => approvalItems.length,
        tone: "alert",
      },
    ],
  },
  {
    label: "Communications",
    items: [
      {
        href: "/inbox",
        label: "Inbox",
        icon: Inbox,
        badge: () => conversations.filter((c) => c.unread).length,
      },
    ],
  },
  {
    label: "Clinical",
    items: [
      { href: "/cockpit", label: "Protocol Cockpit", icon: LayoutGrid },
      { href: "/patients", label: "Patients", icon: Users },
      { href: "/schedule", label: "Schedule", icon: Calendar },
      {
        href: "/tasks",
        label: "Tasks",
        icon: ListChecks,
        badge: () => tasks.filter((t) => t.status !== "done").length,
      },
      { href: "/orders", label: "Orders & Pharmacy", icon: Pill },
      { href: "/inventory", label: "Inventory", icon: Boxes },
      { href: "/gfe", label: "Good Faith Exams", icon: ClipboardCheck },
      {
        href: "/queue/refills",
        label: "Refill Queue",
        icon: ClipboardList,
        badge: () =>
          refillRequests.filter(
            (r) => r.status === "pending" || r.status === "info_needed"
          ).length,
      },
      {
        href: "/queue/side-effects",
        label: "Side-Effect Flags",
        icon: Activity,
        badge: () => sideEffectCheckIns.filter((s) => s.flaggedForReview).length,
        tone: "alert",
      },
    ],
  },
  {
    label: "Growth",
    items: [
      { href: "/leads", label: "Leads", icon: UserPlus },
      { href: "/campaigns", label: "Campaigns", icon: Megaphone },
      { href: "/automations", label: "Automations", icon: Workflow },
      {
        href: "/reviews",
        label: "Reviews",
        icon: Star,
        badge: () => reviews.filter((r) => !r.responded).length,
      },
      { href: "/revenue", label: "Revenue & POS", icon: CreditCard },
    ],
  },
  {
    label: "Business",
    items: [
      { href: "/dashboard", label: "Owner Dashboard", icon: BarChart3 },
      { href: "/admin/audit", label: "Audit Log", icon: ShieldCheck },
    ],
  },
];

const settingsNav = [
  { href: "/settings/clinic", label: "Clinic" },
  { href: "/settings/users", label: "Users & Roles" },
  { href: "/settings/agents", label: "AI Agents" },
  { href: "/settings/channels", label: "Channels" },
  { href: "/settings/protocols", label: "Protocols" },
  { href: "/settings/services", label: "Service Catalog" },
  { href: "/settings/consents", label: "Consents" },
  { href: "/settings/intake-forms", label: "Intake Forms" },
  { href: "/settings/appointment-types", label: "Appointment Types" },
  { href: "/settings/pharmacies", label: "Pharmacies" },
  { href: "/settings/programs", label: "Programs & Pricing" },
  { href: "/settings/billing", label: "Billing & Payouts" },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      {/* Brand + clinic switcher */}
      <div className="flex items-center justify-between gap-2 border-b border-sidebar-border px-4 py-3.5">
        <Logo size="sm" />
        <button className="rounded-md px-1.5 py-1 text-xs text-muted-foreground hover:bg-sidebar-accent">
          ⌘K
        </button>
      </div>

      <div className="px-3 py-3">
        <ClinicSwitcher />
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4 pt-1">
        {navGroups.map((group, gi) => (
          <div key={group.label}>
            <SectionLabel className={gi === 0 ? undefined : "mt-5"}>
              {group.label}
            </SectionLabel>
            <ul className="mt-1 space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                const badge = item.badge ? item.badge() : null;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13.5px] transition-colors",
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                          : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                      )}
                    >
                      <Icon className={cn("size-4 shrink-0", active ? "" : "opacity-70")} />
                      <span className="flex-1 truncate">{item.label}</span>
                      {badge ? (
                        <span
                          className={cn(
                            "inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10.5px] font-medium tabular-nums",
                            item.tone === "alert"
                              ? "bg-rose-100 text-rose-700"
                              : active
                                ? "bg-primary/15 text-primary"
                                : "bg-foreground/8 text-muted-foreground"
                          )}
                        >
                          {badge}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        <SectionLabel className="mt-5">Settings</SectionLabel>
        <ul className="mt-1 space-y-0.5">
          {settingsNav.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "block rounded-md px-2.5 py-1.5 text-[13px] transition-colors",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User */}
      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-2.5 rounded-md px-1.5 py-1.5 hover:bg-sidebar-accent/60">
          <Avatar className="size-8">
            <AvatarFallback className="bg-emerald-100 text-emerald-700 text-[11px] font-medium">
              {me.initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-medium leading-tight">{me.name}</div>
            <div className="truncate text-[11.5px] text-muted-foreground">{me.title}</div>
          </div>
          <ChevronDown className="size-3.5 text-muted-foreground" />
        </div>
      </div>
    </aside>
  );
}

function SectionLabel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "px-2.5 text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground/80",
        className
      )}
    >
      {children}
    </div>
  );
}

function ClinicSwitcher() {
  return (
    <button className="group flex w-full items-center gap-2.5 rounded-md border border-sidebar-border bg-background px-2.5 py-2 text-left transition-colors hover:bg-sidebar-accent/60">
      <div className="grid size-7 place-items-center rounded-md bg-gradient-to-br from-emerald-100 to-emerald-50 text-[11px] font-semibold text-emerald-700">
        V
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-medium leading-tight">{clinic.name}</div>
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <span className="truncate">
            {clinic.city}, {clinic.state}
          </span>
          <span className="text-foreground/30">•</span>
          <span className="tabular-nums">{dashboardMetrics.activePatients} active</span>
        </div>
      </div>
      <ChevronDown className="size-3.5 text-muted-foreground" />
    </button>
  );
}

export function InboxLink() {
  return (
    <Link
      href="/inbox"
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[12.5px] text-muted-foreground hover:bg-muted hover:text-foreground"
    >
      <Inbox className="size-3.5" />
      Inbox
    </Link>
  );
}
