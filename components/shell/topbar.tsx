"use client";

import { Search, Bell, HelpCircle, Sparkles } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { users, clinic } from "@/lib/mock-data";
import { usePathname } from "next/navigation";
import { fmtDate, TODAY } from "@/lib/format";

const me = users[0];

const titleMap: { prefix: string; title: string }[] = [
  { prefix: "/cockpit", title: "Protocol Cockpit" },
  { prefix: "/patients", title: "Patients" },
  { prefix: "/inbox", title: "Inbox" },
  { prefix: "/ai/front-desk", title: "AI Front Desk" },
  { prefix: "/ai/scribe", title: "AI Scribe" },
  { prefix: "/ai/approvals", title: "Approvals" },
  { prefix: "/leads", title: "Leads" },
  { prefix: "/campaigns", title: "Campaigns" },
  { prefix: "/automations", title: "Automations" },
  { prefix: "/reviews", title: "Reviews" },
  { prefix: "/revenue", title: "Revenue & POS" },
  { prefix: "/tasks", title: "Tasks" },
  { prefix: "/gfe", title: "Good Faith Exams" },
  { prefix: "/queue/refills", title: "Refill Queue" },
  { prefix: "/queue/side-effects", title: "Side-Effect Flags" },
  { prefix: "/queue/messages", title: "Inbox" },
  { prefix: "/schedule", title: "Schedule" },
  { prefix: "/orders", title: "Orders & Pharmacy" },
  { prefix: "/inventory", title: "Inventory" },
  { prefix: "/dashboard", title: "Owner Dashboard" },
  { prefix: "/admin/audit", title: "Audit Log" },
  { prefix: "/settings", title: "Settings" },
];

function pageTitleFromPath(path: string) {
  if (path === "/" || path === "/cockpit") return "Protocol Cockpit";
  const hit = titleMap.find((t) => path.startsWith(t.prefix));
  return hit ? hit.title : clinic.name;
}

export function Topbar() {
  const pathname = usePathname();
  const title = pageTitleFromPath(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/85 px-5 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="flex items-center gap-3 lg:hidden">
        <span className="font-semibold tracking-tight">{clinic.name}</span>
        <span className="text-foreground/30">/</span>
      </div>
      <div className="flex-1 truncate text-[13.5px] font-medium text-foreground/85">
        {title}
        <span className="ml-2 text-muted-foreground">·</span>
        <span className="ml-2 text-muted-foreground">
          {fmtDate(TODAY.toISOString(), "EEEE, MMM d")}
        </span>
      </div>

      <button className="hidden md:inline-flex items-center gap-2 rounded-md border border-border bg-muted/40 px-2.5 py-1.5 text-[12.5px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
        <Search className="size-3.5" />
        <span>Search patients, leads, conversations…</span>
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
