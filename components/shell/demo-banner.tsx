"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";

export function DemoBanner() {
  const pathname = usePathname();
  const inPortal = pathname.startsWith("/portal");
  const inStaff = !inPortal && pathname !== "/" && !pathname.startsWith("/login") && !pathname.startsWith("/onboarding");

  if (!inStaff && !inPortal) return null;

  return (
    <div className="flex items-center justify-center gap-3 border-b border-primary/20 bg-primary/5 px-4 py-1.5 text-[12px]">
      <Sparkles className="size-3 text-primary" />
      <span className="text-foreground/85">
        <span className="font-semibold text-primary">Demo</span> · You&apos;re viewing the{" "}
        {inStaff ? "staff app" : "patient portal"} as{" "}
        <span className="font-medium">
          {inStaff ? "Dr. Sarah Chen" : "Jessica Morgan"}
        </span>
      </span>
      <span className="text-foreground/40">·</span>
      <Link
        href={inStaff ? "/portal" : "/cockpit"}
        className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
      >
        Switch to {inStaff ? "patient view" : "staff app"} <ArrowRight className="size-3" />
      </Link>
      <span className="text-foreground/40">·</span>
      <Link href="/" className="text-muted-foreground hover:text-foreground">
        Marketing
      </Link>
    </div>
  );
}
