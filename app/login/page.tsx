import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function Login() {
  return (
    <div className="hero-gradient grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Logo size="lg" />
        </div>
        <div className="rounded-2xl border border-border bg-card p-7 shadow-xl">
          <div className="mb-1 text-center text-[20px] font-semibold tracking-tight">
            Welcome back
          </div>
          <p className="text-center text-[13px] text-muted-foreground">
            Sign in to your clinic workspace
          </p>

          <div className="mt-6 space-y-3">
            <button className="flex w-full items-center justify-center gap-2.5 rounded-md border border-border bg-background px-3 py-2.5 text-[13.5px] font-medium hover:bg-muted">
              <svg className="size-4" viewBox="0 0 24 24" fill="none">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A10.997 10.997 0 0 0 12 23Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.1A6.59 6.59 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.07H2.18A10.997 10.997 0 0 0 1 12c0 1.78.43 3.46 1.18 4.95l3.66-2.85Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.07.56 4.21 1.65l3.15-3.15C17.46 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
                />
              </svg>
              Continue with Google
            </button>
            <button className="flex w-full items-center justify-center gap-2.5 rounded-md border border-border bg-background px-3 py-2.5 text-[13.5px] font-medium hover:bg-muted">
              <svg className="size-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22 12.07C22 6.51 17.52 2 12 2S2 6.51 2 12.07c0 5.02 3.66 9.18 8.44 9.93v-7.02H7.9v-2.91h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.1 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.91h-2.33v7.02c4.78-.75 8.44-4.91 8.44-9.93Z" />
              </svg>
              Continue with Microsoft
            </button>
          </div>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
              or with email
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <form className="space-y-3">
            <div>
              <label className="text-[12px] font-medium text-muted-foreground">Work email</label>
              <input
                type="email"
                defaultValue="sarah.chen@vitalhw.com"
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-[14px] outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <Link
              href="/cockpit"
              className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 text-[13.5px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Continue <ArrowRight className="size-4" />
            </Link>
          </form>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="size-3 text-emerald-600" /> Powered by WorkOS · SSO + MFA
          </p>
        </div>

        <div className="mt-4 text-center text-[12.5px] text-muted-foreground">
          Are you a patient?{" "}
          <Link href="/login/portal" className="text-primary hover:underline">
            Go to patient login
          </Link>
        </div>
        <div className="mt-3 text-center text-[12px] text-muted-foreground">
          New clinic?{" "}
          <Link href="/onboarding" className="text-primary hover:underline">
            Start an onboarding
          </Link>
        </div>
      </div>
    </div>
  );
}
