import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Patient } from "@/lib/types";

const avatarColorMap: Record<string, string> = {
  emerald: "bg-emerald-100 text-emerald-700",
  blue: "bg-blue-100 text-blue-700",
  violet: "bg-violet-100 text-violet-700",
  amber: "bg-amber-100 text-amber-800",
  rose: "bg-rose-100 text-rose-700",
  cyan: "bg-cyan-100 text-cyan-700",
  sky: "bg-sky-100 text-sky-700",
  fuchsia: "bg-fuchsia-100 text-fuchsia-700",
};

export function PatientAvatar({
  patient,
  size = "md",
  className,
}: {
  patient: Patient;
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
      <AvatarFallback
        className={cn(
          "font-medium",
          avatarColorMap[patient.avatarColor] ?? "bg-zinc-100 text-zinc-700"
        )}
      >
        {initials(`${patient.firstName} ${patient.lastName}`)}
      </AvatarFallback>
    </Avatar>
  );
}

export function PatientCell({
  patient,
  sub,
  link = true,
  size = "md",
}: {
  patient: Patient;
  sub?: React.ReactNode;
  link?: boolean;
  size?: "sm" | "md";
}) {
  const content = (
    <div className="flex items-center gap-2.5">
      <PatientAvatar patient={patient} size={size === "sm" ? "sm" : "md"} />
      <div className="min-w-0 leading-tight">
        <div
          className={cn(
            "truncate font-medium text-foreground",
            size === "sm" ? "text-[12.5px]" : "text-[13.5px]"
          )}
        >
          {patient.firstName} {patient.lastName}
        </div>
        {sub !== undefined ? (
          <div className="truncate text-[11.5px] text-muted-foreground">{sub}</div>
        ) : (
          <div className="truncate font-mono text-[10.5px] text-muted-foreground">
            {patient.mrn}
          </div>
        )}
      </div>
    </div>
  );
  if (link) {
    return (
      <Link href={`/patients/${patient.id}`} className="block hover:no-underline">
        {content}
      </Link>
    );
  }
  return content;
}
