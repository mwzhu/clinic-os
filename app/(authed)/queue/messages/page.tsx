"use client";

import { useState } from "react";
import {
  Paperclip,
  Search,
  Send,
  MessageSquare,
  ChevronRight,
} from "lucide-react";
import { getPatient, messageThreads, users } from "@/lib/mock-data";
import { fmtRelative } from "@/lib/format";
import { PatientAvatar } from "@/components/clinical/patient-cell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PageHeader } from "@/components/shell/page-header";

export default function MessagesQueue() {
  const [selected, setSelected] = useState<string>(messageThreads[0].id);
  const [search, setSearch] = useState("");

  const threads = messageThreads.filter((t) => {
    if (!search.trim()) return true;
    const p = getPatient(t.patientId);
    return `${p?.firstName} ${p?.lastName} ${t.subject}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  const thread = messageThreads.find((t) => t.id === selected) ?? threads[0];
  const patient = thread ? getPatient(thread.patientId) : null;

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Messages"
        description="Secure patient-staff threads. PHI-minimized SMS/email notifications alert recipients."
      />

      <div className="grid h-[calc(100vh-260px)] grid-cols-1 overflow-hidden rounded-lg border border-border bg-card lg:grid-cols-[320px_1fr]">
        <div className="flex min-h-0 flex-col border-b border-border lg:border-b-0 lg:border-r">
          <div className="border-b border-border p-2.5">
            <div className="inline-flex w-full items-center gap-2 rounded-md border border-border bg-background px-2.5">
              <Search className="size-3.5 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search messages…"
                className="h-7 w-full bg-transparent text-[12.5px] outline-none placeholder:text-muted-foreground"
              />
            </div>
          </div>

          <ul className="flex-1 overflow-y-auto">
            {threads.length === 0 && (
              <li className="grid place-items-center px-4 py-12 text-center text-muted-foreground">
                <MessageSquare className="mb-2 size-6" />
                <p className="text-[13.5px] font-medium">No threads</p>
              </li>
            )}
            {threads.map((t) => {
              const p = getPatient(t.patientId)!;
              const last = t.messages[t.messages.length - 1];
              const isActive = t.id === thread?.id;
              return (
                <li
                  key={t.id}
                  onClick={() => setSelected(t.id)}
                  className={cn(
                    "flex cursor-pointer items-start gap-2.5 border-b border-border px-3 py-2.5 last:border-0",
                    isActive ? "bg-accent" : "hover:bg-muted/30"
                  )}
                >
                  <PatientAvatar patient={p} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[12.5px] font-medium">
                        {p.firstName} {p.lastName}
                      </span>
                      <span className="shrink-0 text-[10.5px] text-muted-foreground">
                        {fmtRelative(t.lastMessageAt)}
                      </span>
                    </div>
                    <div className="truncate text-[11.5px] font-medium text-foreground/85">
                      {t.subject}
                    </div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {last?.body}
                    </div>
                  </div>
                  {t.unread && <span className="mt-1 size-1.5 rounded-full bg-emerald-500" />}
                </li>
              );
            })}
          </ul>
        </div>

        {thread && patient ? (
          <div className="flex min-h-0 flex-col">
            <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
              <div className="flex items-center gap-3">
                <PatientAvatar patient={patient} size="md" />
                <div>
                  <div className="text-[14px] font-semibold leading-tight">
                    {patient.firstName} {patient.lastName}
                  </div>
                  <div className="text-[11.5px] text-muted-foreground">{thread.subject}</div>
                </div>
              </div>
              <a
                href={`/patients/${patient.id}`}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[12px] hover:bg-muted"
              >
                Open chart <ChevronRight className="size-3.5" />
              </a>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {thread.messages.map((m) => {
                const fromMe = m.senderKind === "staff";
                const sender = fromMe ? users.find((u) => u.id === m.senderUserId) : null;
                return (
                  <div
                    key={m.id}
                    className={cn("flex gap-2", fromMe ? "justify-end" : "justify-start")}
                  >
                    {!fromMe && <PatientAvatar patient={patient} size="sm" />}
                    <div
                      className={cn(
                        "max-w-md rounded-2xl px-3.5 py-2 text-[13px]",
                        fromMe
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground"
                      )}
                    >
                      <div>{m.body}</div>
                      <div
                        className={cn(
                          "mt-1 text-[10.5px]",
                          fromMe ? "text-primary-foreground/70" : "text-muted-foreground"
                        )}
                      >
                        {sender?.name ?? patient.firstName} · {fmtRelative(m.sentAt)}
                      </div>
                    </div>
                    {fromMe && (
                      <Avatar className="size-7">
                        <AvatarFallback className="bg-emerald-100 text-emerald-700 text-[10px]">
                          {sender?.initials ?? "U"}
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="border-t border-border px-4 py-3">
              <div className="flex items-end gap-2 rounded-lg border border-border bg-background px-3 py-2 focus-within:ring-2 focus-within:ring-primary/30">
                <Paperclip className="mt-1 size-4 text-muted-foreground" />
                <textarea
                  rows={2}
                  placeholder="Type your reply…"
                  className="flex-1 resize-none bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
                />
                <Button size="sm" className="gap-1.5">
                  <Send className="size-3.5" /> Send
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid place-items-center text-muted-foreground">No thread selected.</div>
        )}
      </div>
    </div>
  );
}
