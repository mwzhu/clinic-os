"use client";

import { Search, Bell, HelpCircle, Sparkles } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { users } from "@/lib/mock-data";
import { usePathname } from "next/navigation";
import { fmtDate, TODAY } from "@/lib/format";

const me = users[0];

function pageTitleFromPath(path: string) {
  if (path === "/cockpit" || path === "/") return "Protocol Cockpit";
  if (path.startsWith("/patients")) return "Patients";
  if (path.startsWith("/queue/refills")) return "Refill Queue";
  if (path.startsWith("/queue/messages")) return "Messages";
  if (path.startsWith("/queue/side-effects")) return "Side-Effect Flags";
  if (path.startsWith("/schedule")) return "Schedule";
  if (path.startsWith("/orders")) return "Orders & Pharmacy";
  if (path.startsWith("/inventory")) return "Inventory";
  if (path.startsWith("/dashboard")) return "Owner Dashboard";
  if (path.startsWith("/admin/audit")) return "Audit Log";
  if (path.startsWith("/settings")) return "Settings";
  return "Beacon Health";
}

export function Topbar() {
  const pathname = usePathname();
  const title = pageTitleFromPath(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/85 px-5 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="flex items-center gap-3 lg:hidden">
        <span className="font-semibold tracking-tight">Beacon Health</span>
        <span className="text-foreground/30">/</span>
      </div>
      <div className="flex-1 truncate text-[13.5px] font-medium text-foreground/85">
        {title}
        <span className="ml-2 text-muted-foreground">·</span>
        <span className="ml-2 text-muted-foreground">{fmtDate(TODAY.toISOString(), "EEEE, MMM d")}</span>
      </div>

      <button className="hidden md:inline-flex items-center gap-2 rounded-md border border-border bg-muted/40 px-2.5 py-1.5 text-[12.5px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
        <Search className="size-3.5" />
        <span>Search patients, orders, lots…</span>
        <kbd className="ml-2 rounded border border-border bg-background px-1.5 py-px font-mono text-[10.5px]">
          ⌘K
        </kbd>
      </button>

      <button className="hidden md:inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1.5 text-[12px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
        <Sparkles className="size-3.5 text-primary/80" />
        AI Assist
      </button>

      <button className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
        <HelpCircle className="size-4" />
      </button>
      <button className="relative grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
        <Bell className="size-4" />
        <span className="absolute right-2 top-1.5 size-1.5 rounded-full bg-emerald-500 ring-2 ring-background" />
      </button>

      <Avatar className="size-7">
        <AvatarFallback className="bg-emerald-100 text-emerald-700 text-[10.5px] font-medium">
          {me.initials}
        </AvatarFallback>
      </Avatar>
    </header>
  );
}
