import { notFound } from "next/navigation";
import { getPatient, getPatientMessages, messageThreads, users } from "@/lib/mock-data";
import { fmtRelative } from "@/lib/format";
import { Send, Paperclip, MessageSquare } from "lucide-react";
import { SectionCard } from "@/components/ui/section-card";
import { PatientAvatar } from "@/components/clinical/patient-cell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default async function PatientMessages({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const patient = getPatient(id);
  if (!patient) notFound();
  const threads = getPatientMessages(patient.id);
  const fallback = threads.length > 0 ? threads : [messageThreads[0]!];

  return (
    <div className="grid h-[calc(100vh-220px)] grid-cols-1 gap-0 px-6 py-6 lg:grid-cols-[260px_1fr] lg:gap-0 lg:px-8">
      <div className="hidden lg:flex lg:flex-col border-r border-border bg-card/30">
        <div className="border-b border-border px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Threads
        </div>
        <ul className="overflow-y-auto">
          {fallback.map((t, i) => (
            <li
              key={t.id}
              className={cn(
                "flex cursor-pointer items-start gap-2 border-b border-border px-3 py-2.5",
                i === 0 ? "bg-muted/50" : "hover:bg-muted/30"
              )}
            >
              <PatientAvatar patient={patient} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="truncate text-[12.5px] font-medium">{t.subject}</span>
                  {t.unread && (
                    <span className="size-1.5 shrink-0 rounded-full bg-emerald-500" />
                  )}
                </div>
                <div className="truncate text-[11.5px] text-muted-foreground">
                  {t.messages[t.messages.length - 1]?.body}
                </div>
                <div className="text-[10.5px] text-muted-foreground">
                  {fmtRelative(t.lastMessageAt)}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex min-h-0 flex-col">
        {fallback[0] ? (
          <>
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div>
                <div className="text-[14px] font-semibold">{fallback[0].subject}</div>
                <div className="text-[11.5px] text-muted-foreground">
                  with{" "}
                  <span className="font-medium text-foreground">
                    {patient.firstName} {patient.lastName}
                  </span>
                </div>
              </div>
              <Button variant="outline" size="sm" className="h-7 text-[12px]">
                Mark resolved
              </Button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {fallback[0].messages.map((m) => {
                const sender =
                  m.senderKind === "staff"
                    ? users.find((u) => u.id === m.senderUserId)
                    : null;
                const fromMe = m.senderKind === "staff";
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
                        {sender?.name ?? `${patient.firstName}`} · {fmtRelative(m.sentAt)}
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
              <p className="mt-1.5 text-[10.5px] text-muted-foreground">
                Secure portal message · A PHI-safe SMS notification will alert{" "}
                {patient.firstName} that a new message is waiting.
              </p>
            </div>
          </>
        ) : (
          <SectionCard title="No messages yet" padded>
            <div className="grid place-items-center py-12 text-center text-muted-foreground">
              <MessageSquare className="mb-2 size-6" />
              <p className="text-[13.5px] font-medium">No threads</p>
              <p className="text-[12.5px]">Send a secure message to start a thread.</p>
            </div>
          </SectionCard>
        )}
      </div>
    </div>
  );
}
