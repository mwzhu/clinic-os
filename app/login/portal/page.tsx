import Link from "next/link";
import { Mail, ArrowRight } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function PortalLogin() {
  return (
    <div className="hero-gradient grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-5 flex flex-col items-center gap-2">
          <LogoMark size={40} />
          <div className="text-[18px] font-semibold tracking-tight">Vital Health & Wellness</div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl">
          <div className="text-center text-[18px] font-semibold tracking-tight">
            Your patient portal
          </div>
          <p className="mt-1 text-center text-[13px] text-muted-foreground">
            Enter the email you use with your clinic — we&apos;ll send you a one-tap sign-in link.
          </p>
          <form className="mt-5 space-y-3">
            <div>
              <label className="text-[12px] font-medium text-muted-foreground">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                defaultValue="j.morgan@example.com"
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-[14px] outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <Link
              href="/portal"
              className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 text-[13.5px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Mail className="size-4" /> Send magic link
            </Link>
            <Link
              href="/portal"
              className="inline-flex h-7 w-full items-center justify-center gap-1.5 rounded-md text-[12px] text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              Use a password instead <ArrowRight className="size-3" />
            </Link>
          </form>
        </div>
        <div className="mt-3 text-center text-[11.5px] text-muted-foreground">
          Are you clinic staff?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Staff sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
