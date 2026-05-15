"use client";

import { useState } from "react";
import { Plus, Sparkles, ListChecks, CircleAlert, Clock } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { StatTile } from "@/components/shell/stat-tile";
import { ColorAvatar } from "@/components/shell/color-avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { users } from "@/lib/mock-data";
import { tasks as seedTasks } from "@/lib/mock-ops";
import { fmtDate, daysUntil } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Task, TaskPriority } from "@/lib/types";

const priorityDot: Record<TaskPriority, string> = {
  high: "bg-rose-500",
  normal: "bg-amber-500",
  low: "bg-zinc-300",
};

function dueLabel(iso: string) {
  const d = daysUntil(iso);
  if (d < 0) return { text: "Overdue", tone: "text-rose-600 font-medium" };
  if (d === 0) return { text: "Due today", tone: "text-amber-700 font-medium" };
  if (d === 1) return { text: "Due tomorrow", tone: "text-muted-foreground" };
  return { text: `Due ${fmtDate(iso, "MMM d")}`, tone: "text-muted-foreground" };
}

export function TasksView() {
  const [done, setDone] = useState<Record<string, boolean>>(
    Object.fromEntries(seedTasks.map((t) => [t.id, t.status === "done"]))
  );

  const isDone = (t: Task) => done[t.id];
  const open = seedTasks.filter((t) => !isDone(t));
  const completed = seedTasks.filter((t) => isDone(t));
  const highCount = open.filter((t) => t.priority === "high").length;
  const aiCount = open.filter((t) => t.source === "ai_agent").length;

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Tasks"
        description="Team to-dos and follow-ups — created by staff or proposed by AI agents from calls, check-ins, and inventory."
        actions={
          <Button size="sm" className="gap-1.5">
            <Plus className="size-3.5" /> New task
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-2 md:grid-cols-3">
        <StatTile icon={ListChecks} tone="blue" label="Open tasks" value={open.length} />
        <StatTile icon={CircleAlert} tone="rose" label="High priority" value={highCount} />
        <StatTile icon={Sparkles} tone="violet" label="AI-created" value={aiCount} />
      </div>

      <TaskGroup title={`Open · ${open.length}`} tasks={open} done={done} setDone={setDone} />
      {completed.length > 0 && (
        <TaskGroup
          title={`Completed · ${completed.length}`}
          tasks={completed}
          done={done}
          setDone={setDone}
          muted
        />
      )}
    </div>
  );
}

function TaskGroup({
  title,
  tasks,
  done,
  setDone,
  muted,
}: {
  title: string;
  tasks: Task[];
  done: Record<string, boolean>;
  setDone: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  muted?: boolean;
}) {
  return (
    <section className={cn("mb-5", muted && "opacity-75")}>
      <h2 className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {title}
      </h2>
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        {tasks.map((t) => {
          const checked = !!done[t.id];
          const assignee = users.find((u) => u.id === t.assigneeUserId);
          const due = dueLabel(t.dueAt);
          return (
            <div
              key={t.id}
              className="flex items-start gap-3 border-b border-border px-4 py-3 last:border-0"
            >
              <Checkbox
                checked={checked}
                onCheckedChange={(v) =>
                  setDone((d) => ({ ...d, [t.id]: v === true }))
                }
                className="mt-0.5"
              />
              <span
                className={cn(
                  "mt-1.5 size-2 shrink-0 rounded-full",
                  priorityDot[t.priority]
                )}
                title={`${t.priority} priority`}
              />
              <div className="min-w-0 flex-1">
                <div
                  className={cn(
                    "text-[13px] font-medium",
                    checked && "text-muted-foreground line-through"
                  )}
                >
                  {t.title}
                </div>
                {t.description && (
                  <div className="mt-0.5 text-[12px] text-muted-foreground">{t.description}</div>
                )}
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {t.source === "ai_agent" && (
                    <span className="inline-flex items-center gap-1 rounded bg-primary/10 px-1.5 py-px text-[10px] font-medium text-primary">
                      <Sparkles className="size-2.5" /> AI-created
                    </span>
                  )}
                  {t.linkedEntityLabel && (
                    <span className="rounded bg-muted px-1.5 py-px text-[10.5px] text-muted-foreground">
                      {t.linkedEntityLabel}
                    </span>
                  )}
                  {!checked && (
                    <span className={cn("inline-flex items-center gap-1 text-[11px]", due.tone)}>
                      <Clock className="size-3" />
                      {due.text}
                    </span>
                  )}
                </div>
              </div>
              {assignee && (
                <span title={assignee.name} className="shrink-0">
                  <ColorAvatar name={assignee.name} color={assignee.avatarColor} size="sm" />
                </span>
              )}
            </div>
          );
        })}
        {tasks.length === 0 && (
          <div className="px-4 py-8 text-center text-[12.5px] text-muted-foreground">
            Nothing here.
          </div>
        )}
      </div>
    </section>
  );
}
