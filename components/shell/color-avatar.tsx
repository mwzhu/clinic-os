import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const colorMap: Record<string, string> = {
  emerald: "bg-emerald-100 text-emerald-700",
  blue: "bg-blue-100 text-blue-700",
  violet: "bg-violet-100 text-violet-700",
  amber: "bg-amber-100 text-amber-800",
  rose: "bg-rose-100 text-rose-700",
  cyan: "bg-cyan-100 text-cyan-700",
  sky: "bg-sky-100 text-sky-700",
  fuchsia: "bg-fuchsia-100 text-fuchsia-700",
};

/** Generic name+color avatar — for leads, contacts, reviewers. */
export function ColorAvatar({
  name,
  color,
  size = "md",
  className,
}: {
  name: string;
  color: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClass = {
    xs: "size-5 text-[9px]",
    sm: "size-6 text-[10px]",
    md: "size-8 text-[11.5px]",
    lg: "size-10 text-[13px]",
  }[size];
  return (
    <Avatar className={cn(sizeClass, className)}>
      <AvatarFallback className={cn("font-medium", colorMap[color] ?? "bg-zinc-100 text-zinc-700")}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
