"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Pill,
  FileText,
  MessageSquare,
  Activity,
  Beaker,
  CreditCard,
  Folder,
  UserCircle2,
  Bell,
  ChevronLeft,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { patients, clinic } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DemoBanner } from "@/components/shell/demo-banner";

const me = patients[0];

const nav = [
  { href: "/portal", label: "Home", icon: Home },
  { href: "/portal/protocol", label: "My Protocol", icon: Pill },
  { href: "/portal/refill", label: "Refill", icon: Pill },
  { href: "/portal/check-in", label: "Check-in", icon: Activity },
  { href: "/portal/labs", label: "Labs", icon: Beaker },
  { href: "/portal/messages", label: "Messages", icon: MessageSquare },
  { href: "/portal/forms", label: "Forms", icon: FileText },
  { href: "/portal/billing", label: "Billing", icon: CreditCard },
  { href: "/portal/documents", label: "Documents", icon: Folder },
  { href: "/portal/account", label: "Account", icon: UserCircle2 },
];

const bottomNav = [
  { href: "/portal", label: "Home", icon: Home },
  { href: "/portal/protocol", label: "Protocol", icon: Pill },
  { href: "/portal/messages", label: "Messages", icon: MessageSquare },
  { href: "/portal/account", label: "Account", icon: UserCircle2 },
];

export function PortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <DemoBanner />
      <div className="flex flex-1 lg:flex-row">
        {/* Desktop sidebar */}
        <aside className="hidden w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
          <div className="px-5 py-4">
            <Logo size="md" />
          </div>
          <div className="border-t border-sidebar-border px-5 py-3 text-[11.5px] text-muted-foreground">
            {clinic.name}
          </div>
          <nav className="flex-1 overflow-y-auto px-2 py-2">
            <ul className="space-y-0.5">
              {nav.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] transition-colors",
                        active
                          ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                          : "text-foreground/75 hover:bg-sidebar-accent/60"
                      )}
                    >
                      <Icon className={cn("size-4 shrink-0", active ? "" : "opacity-70")} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="border-t border-sidebar-border p-3">
            <div className="flex items-center gap-2.5 rounded-md px-1.5 py-1.5">
              <Avatar className="size-8">
                <AvatarFallback className="bg-emerald-100 text-emerald-700 text-[11px] font-medium">
                  JM
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="truncate text-[13px] font-medium leading-tight">
                  {me.firstName} {me.lastName}
                </div>
                <div className="truncate text-[11px] text-muted-foreground">{me.email}</div>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col pb-16 lg:pb-0">
          {/* Mobile topbar */}
          <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur lg:hidden">
            {pathname !== "/portal" ? (
              <Link
                href="/portal"
                className="grid size-9 -ml-2 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ChevronLeft className="size-5" />
              </Link>
            ) : (
              <LogoMark size={24} />
            )}
            <div className="flex-1 truncate text-[15px] font-semibold">
              {nav.find((n) => n.href === pathname)?.label ?? "Beacon Health"}
            </div>
            <button className="relative grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-muted">
              <Bell className="size-4" />
              <span className="absolute right-2 top-2 size-1.5 rounded-full bg-emerald-500" />
            </button>
          </header>

          <main className="flex-1">{children}</main>

          {/* Mobile bottom nav */}
          <nav className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center border-t border-border bg-background lg:hidden">
            {bottomNav.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/portal" ? pathname === "/portal" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] transition-colors",
                    active ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  <Icon className="size-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
