import { cn } from "@/lib/utils";
import type { ProtocolCategory } from "@/lib/types";

const categoryStyle: Record<ProtocolCategory, string> = {
  weight_loss: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  longevity: "bg-violet-50 text-violet-700 ring-violet-200",
  recovery: "bg-blue-50 text-blue-700 ring-blue-200",
  hormone: "bg-amber-50 text-amber-800 ring-amber-200",
  energy: "bg-cyan-50 text-cyan-700 ring-cyan-200",
};

export function ProtocolPill({
  name,
  category,
  compact,
}: {
  name: string;
  category: ProtocolCategory;
  compact?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md ring-1 ring-inset text-[11.5px] font-medium",
        categoryStyle[category],
        compact ? "h-5 px-1.5" : "h-6 px-2"
      )}
    >
      {name}
    </span>
  );
}
