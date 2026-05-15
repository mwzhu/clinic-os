"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const FLAT = 0.16;

/** Live-looking audio waveform — animates while `active`. */
export function Waveform({
  active,
  bars = 32,
  className,
  tone = "primary",
}: {
  active: boolean;
  bars?: number;
  className?: string;
  tone?: "primary" | "muted";
}) {
  const [heights, setHeights] = useState<number[]>(() => Array(bars).fill(FLAT));

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      setHeights(Array.from({ length: bars }, () => 0.2 + Math.random() * 0.8));
    }, 130);
    return () => clearInterval(id);
  }, [active, bars]);

  const display = active ? heights : Array(bars).fill(FLAT);

  return (
    <div className={cn("flex h-10 items-center gap-[3px]", className)} aria-hidden>
      {display.map((h, i) => (
        <span
          key={i}
          className={cn(
            "w-[3px] rounded-full transition-[height] duration-150 ease-out",
            active
              ? tone === "primary"
                ? "bg-primary"
                : "bg-foreground/60"
              : "bg-muted-foreground/25"
          )}
          style={{ height: `${Math.round(h * 100)}%` }}
        />
      ))}
    </div>
  );
}
