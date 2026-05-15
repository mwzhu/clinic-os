import { cn } from "@/lib/utils";

type Size = "sm" | "md" | "lg";

const sizeMap: Record<Size, { box: string; text: string; mark: number }> = {
  sm: { box: "h-6", text: "text-[15px]", mark: 18 },
  md: { box: "h-8", text: "text-[17px]", mark: 22 },
  lg: { box: "h-12", text: "text-2xl", mark: 32 },
};

export function Logo({
  size = "md",
  withWordmark = true,
  className,
}: {
  size?: Size;
  withWordmark?: boolean;
  className?: string;
}) {
  const cfg = sizeMap[size];
  return (
    <div className={cn("inline-flex items-center gap-2", cfg.box, className)}>
      <LogoMark size={cfg.mark} />
      {withWordmark && (
        <span className={cn("font-semibold tracking-tight", cfg.text)}>Beacon Health</span>
      )}
    </div>
  );
}

export function LogoMark({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <linearGradient id="beacon-health-grad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="oklch(0.62 0.13 162)" />
          <stop offset="1" stopColor="oklch(0.48 0.11 200)" />
        </linearGradient>
      </defs>
      <path
        d="M6 4C6 4 12 7 12 12C12 17 6 20 6 20"
        stroke="url(#beacon-health-grad)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M18 4C18 4 12 7 12 12C12 17 18 20 18 20"
        stroke="url(#beacon-health-grad)"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="9" cy="8" r="1.2" fill="url(#beacon-health-grad)" />
      <circle cx="15" cy="8" r="1.2" fill="url(#beacon-health-grad)" />
      <circle cx="9" cy="16" r="1.2" fill="url(#beacon-health-grad)" />
      <circle cx="15" cy="16" r="1.2" fill="url(#beacon-health-grad)" />
    </svg>
  );
}
