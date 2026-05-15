import Link from "next/link";
import { Building2, Users, Pill, FileCheck2, FileText, Calendar, FlaskConical, Package, CreditCard } from "lucide-react";
import { SettingsNav } from "./settings-nav";

export const settingsLinks = [
  { href: "/settings/clinic", label: "Clinic", icon: Building2 },
  { href: "/settings/users", label: "Users & Roles", icon: Users },
  { href: "/settings/protocols", label: "Protocols", icon: Pill },
  { href: "/settings/consents", label: "Consents", icon: FileCheck2 },
  { href: "/settings/intake-forms", label: "Intake Forms", icon: FileText },
  { href: "/settings/appointment-types", label: "Appointment Types", icon: Calendar },
  { href: "/settings/pharmacies", label: "Pharmacies", icon: FlaskConical },
  { href: "/settings/programs", label: "Programs & Pricing", icon: Package },
  { href: "/settings/billing", label: "Billing & Payouts", icon: CreditCard },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full">
      <SettingsNav />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
