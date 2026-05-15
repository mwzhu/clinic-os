"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalIcon,
  Users as UsersIcon,
  Globe,
  Sparkles,
  Clock,
} from "lucide-react";
import { format, addDays, parseISO, startOfWeek, isSameDay } from "date-fns";
import { appointments, appointmentTypes, getPatient, users } from "@/lib/mock-data";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { TODAY, fmtDate } from "@/lib/format";
import { AppointmentStatusBadge } from "@/components/clinical/status-badge";
import { cn } from "@/lib/utils";

export function ScheduleView() {
  const [view, setView] = useState<"day" | "week">("week");
  const [weekStart, setWeekStart] = useState(startOfWeek(TODAY, { weekStartsOn: 1 }));

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Schedule"
        description="Resource-aware calendar with appointment types, SMS reminders, and a self-service online booking page the AI Front Desk books into."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5">
              <CalIcon className="size-3.5" /> Online booking link
            </Button>
            <Button size="sm" className="gap-1.5">
              <Plus className="size-3.5" /> New Appointment
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => setWeekStart(addDays(weekStart, -7))}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <div className="num text-[13.5px] font-semibold">
            {format(weekStart, "MMM d")} – {format(addDays(weekStart, 6), "MMM d, yyyy")}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => setWeekStart(addDays(weekStart, 7))}
          >
            <ChevronRight className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-[12px]"
            onClick={() => setWeekStart(startOfWeek(TODAY, { weekStartsOn: 1 }))}
          >
            Today
          </Button>
        </div>

        <div className="inline-flex rounded-md border border-border bg-muted/40 p-0.5 text-[12.5px]">
          {(["day", "week"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn(
                "rounded px-2.5 py-1 capitalize transition-colors",
                view === v
                  ? "bg-background font-medium text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        {/* Week grid */}
        <div className="grid grid-cols-[60px_repeat(7,1fr)]">
          <div className="border-r border-b border-border bg-muted/30 px-2 py-2 text-[10px] uppercase tracking-wider text-muted-foreground" />
          {days.map((d) => (
            <div
              key={d.toISOString()}
              className={cn(
                "border-r border-b border-border bg-muted/30 px-2 py-2 text-center last:border-r-0",
                isSameDay(d, TODAY) && "bg-primary/8"
              )}
            >
              <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                {format(d, "EEE")}
              </div>
              <div
                className={cn(
                  "num text-[16px] font-semibold tabular-nums",
                  isSameDay(d, TODAY) && "text-primary"
                )}
              >
                {format(d, "d")}
              </div>
            </div>
          ))}

          {/* Time rows */}
          {Array.from({ length: 11 }, (_, i) => i + 7).map((hour) => (
            <div key={hour} className="contents">
              <div className="border-r border-b border-border px-2 py-1.5 text-right num text-[10.5px] text-muted-foreground">
                {hour > 12 ? `${hour - 12}p` : `${hour}a`}
              </div>
              {days.map((day) => {
                const dayAppts = appointments.filter((a) => {
                  const start = parseISO(a.startAt);
                  return isSameDay(start, day) && start.getUTCHours() === hour;
                });
                return (
                  <div
                    key={`${day.toISOString()}-${hour}`}
                    className={cn(
                      "min-h-[58px] border-r border-b border-border last:border-r-0 p-1 transition-colors hover:bg-muted/20",
                      isSameDay(day, TODAY) && "bg-primary/3"
                    )}
                  >
                    {dayAppts.map((a) => {
                      const patient = getPatient(a.patientId)!;
                      const type = appointmentTypes.find((t) => t.id === a.appointmentTypeId)!;
                      const provider = users.find((u) => u.id === a.providerUserId)!;
                      const colorMap: Record<string, string> = {
                        emerald: "bg-emerald-50 border-emerald-200 text-emerald-900",
                        blue: "bg-blue-50 border-blue-200 text-blue-900",
                        violet: "bg-violet-50 border-violet-200 text-violet-900",
                        amber: "bg-amber-50 border-amber-200 text-amber-900",
                        cyan: "bg-cyan-50 border-cyan-200 text-cyan-900",
                        rose: "bg-rose-50 border-rose-200 text-rose-900",
                      };
                      return (
                        <div
                          key={a.id}
                          className={cn(
                            "rounded-md border-l-2 px-1.5 py-1 text-[11px] cursor-pointer hover:brightness-95",
                            colorMap[type.color] ?? "bg-zinc-50 border-zinc-200 text-zinc-900"
                          )}
                        >
                          <div className="num text-[10px] font-semibold">
                            {format(parseISO(a.startAt), "h:mm a")}
                          </div>
                          <div className="truncate font-medium">
                            {patient.firstName} {patient.lastName.slice(0, 1)}.
                          </div>
                          <div className="truncate text-[10px] opacity-75">{type.name}</div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Online booking preview */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-3 py-2">
            <Globe className="size-3.5 text-muted-foreground" />
            <span className="num text-[11.5px] text-muted-foreground">
              vitalhw.com/book
            </span>
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10.5px] font-medium text-primary">
              <Sparkles className="size-3" /> Live online booking
            </span>
          </div>
          <div className="p-4">
            <div className="text-[14px] font-semibold">Book your visit</div>
            <p className="text-[12px] text-muted-foreground">
              Pick a service — we&apos;ll show real openings across providers and rooms.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {appointmentTypes
                .filter((t) => t.onlineBookable)
                .map((t, i) => (
                  <span
                    key={t.id}
                    className={cn(
                      "rounded-md border px-2 py-1 text-[11.5px] font-medium",
                      i === 0
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-foreground/80"
                    )}
                  >
                    {t.name}
                  </span>
                ))}
            </div>
            <div className="mt-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Earliest openings
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {["Tue 9:00a", "Tue 11:30a", "Wed 2:15p", "Thu 8:45a", "Fri 10:00a"].map(
                (s, i) => (
                  <span
                    key={s}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11.5px]",
                      i === 0
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background"
                    )}
                  >
                    <Clock className="size-3" />
                    {s}
                  </span>
                )
              )}
            </div>
            <Button size="sm" className="mt-3.5">
              Continue to confirm
            </Button>
            <p className="mt-2.5 flex items-center gap-1 text-[10.5px] text-muted-foreground">
              <Sparkles className="size-3 text-primary" />
              The AI Front Desk books this same calendar over phone, text, and chat.
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-3">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            <UsersIcon className="size-3" /> Providers
          </div>
          <div className="space-y-1.5">
            {users
              .filter((u) => u.role === "owner" || u.role === "provider")
              .map((u) => (
                <div key={u.id} className="flex items-center gap-2 text-[12.5px]">
                  <Avatar className="size-6">
                    <AvatarFallback className="bg-emerald-100 text-emerald-700 text-[10px]">
                      {u.initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="flex-1">{u.name}</span>
                  <span className="text-muted-foreground">{u.title}</span>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 grid grid-cols-1 gap-4">
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            <CalIcon className="size-3" /> Appointment types
          </div>
          <div className="flex flex-wrap gap-1.5">
            {appointmentTypes.map((t) => (
              <span
                key={t.id}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1 text-[11.5px]"
              >
                <span
                  className={cn(
                    "size-2 rounded-full",
                    {
                      emerald: "bg-emerald-500",
                      blue: "bg-blue-500",
                      violet: "bg-violet-500",
                      amber: "bg-amber-500",
                      cyan: "bg-cyan-500",
                      rose: "bg-rose-500",
                    }[t.color] ?? "bg-zinc-400"
                  )}
                />
                {t.name}
                <span className="num text-muted-foreground">· {t.durationMinutes}m</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
