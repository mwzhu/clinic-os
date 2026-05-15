"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const tabs = [
  { slug: "", label: "Overview" },
  { slug: "/notes", label: "Notes" },
  { slug: "/protocols", label: "Protocols" },
  { slug: "/orders", label: "Orders" },
  { slug: "/labs", label: "Labs" },
  { slug: "/consents", label: "Consents" },
  { slug: "/messages", label: "Messages" },
  { slug: "/documents", label: "Documents" },
  { slug: "/billing", label: "Billing" },
];

export function PatientTabs({ patientId }: { patientId: string }) {
  const pathname = usePathname();
  const base = `/patients/${patientId}`;

  return (
    <div className="flex items-center gap-1 overflow-x-auto px-6 lg:px-8">
      {tabs.map((t) => {
        const href = `${base}${t.slug}`;
        const isActive =
          t.slug === ""
            ? pathname === base
            : pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={t.slug || "overview"}
            href={href}
            className={cn(
              "relative px-3 py-2.5 text-[13px] transition-colors",
              isActive
                ? "font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
            {isActive && (
              <span className="absolute inset-x-2 -bottom-px h-px bg-foreground" />
            )}
          </Link>
        );
      })}
    </div>
  );
}
