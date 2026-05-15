"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  Users,
  Pill,
  FileCheck2,
  FileText,
  Calendar,
  FlaskConical,
  Package,
  CreditCard,
  Bot,
  MessageSquare,
  Tag,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/settings/clinic", label: "Clinic", icon: Building2 },
  { href: "/settings/users", label: "Users & Roles", icon: Users },
  { href: "/settings/agents", label: "AI Agents", icon: Bot },
  { href: "/settings/channels", label: "Channels", icon: MessageSquare },
  { href: "/settings/protocols", label: "Protocols", icon: Pill },
  { href: "/settings/services", label: "Service Catalog", icon: Tag },
  { href: "/settings/consents", label: "Consents", icon: FileCheck2 },
  { href: "/settings/intake-forms", label: "Intake Forms", icon: FileText },
  { href: "/settings/appointment-types", label: "Appointment Types", icon: Calendar },
  { href: "/settings/pharmacies", label: "Pharmacies", icon: FlaskConical },
  { href: "/settings/programs", label: "Programs & Pricing", icon: Package },
  { href: "/settings/billing", label: "Billing & Payouts", icon: CreditCard },
];

export function SettingsNav() {
  const pathname = usePathname();
  return (
    <nav className="hidden w-56 shrink-0 border-r border-border bg-card/30 px-3 py-6 lg:block">
      <div className="px-2 pb-2 text-[11px] uppercase tracking-wider text-muted-foreground">
        Settings
      </div>
      <ul className="space-y-0.5">
        {links.map((l) => {
          const Icon = l.icon;
          const active = pathname === l.href;
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors",
                  active
                    ? "bg-accent font-medium text-accent-foreground"
                    : "text-foreground/75 hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className={cn("size-3.5", active ? "" : "opacity-70")} />
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
