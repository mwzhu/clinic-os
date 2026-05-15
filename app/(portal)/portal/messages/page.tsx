"use client";

import { useState } from "react";
import { Paperclip, Send } from "lucide-react";
import { messageThreads, users } from "@/lib/mock-data";
import { fmtRelative } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export default function PortalMessages() {
  // Use messageThreads[0] which is patient p_3's nausea question — for richness; the prototype
  // shows the patient's perspective regardless.
  const [draft, setDraft] = useState("");
  const thread = messageThreads[0];

  return (
    <div className="mx-auto flex h-[calc(100vh-120px)] max-w-2xl flex-col px-4 py-5 lg:px-8 lg:py-8">
      <div className="mb-2">
        <h1 className="text-[22px] font-semibold tracking-tight">{thread.subject}</h1>
        <p className="text-[12.5px] text-muted-foreground">with Dr. Chen · {users[0].title}</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto rounded-2xl border border-border bg-card p-4">
        {thread.messages.map((m) => {
          const fromMe = m.senderKind === "patient";
          const staffSender = !fromMe ? users.find((u) => u.id === m.senderUserId) : null;
          return (
            <div
              key={m.id}
              className={cn("flex gap-2", fromMe ? "justify-end" : "justify-start")}
            >
              {!fromMe && (
                <Avatar className="size-8">
                  <AvatarFallback className="bg-emerald-100 text-emerald-700 text-[11px]">
                    {staffSender?.initials ?? "C"}
                  </AvatarFallback>
                </Avatar>
              )}
              <div
                className={cn(
                  "max-w-xs rounded-2xl px-3.5 py-2 text-[13.5px]",
                  fromMe ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                )}
              >
                <div>{m.body}</div>
                <div
                  className={cn(
                    "mt-1 text-[10.5px]",
                    fromMe ? "text-primary-foreground/70" : "text-muted-foreground"
                  )}
                >
                  {fmtRelative(m.sentAt)}
                </div>
              </div>
            </div>
          );
        })}
        <div className="text-center text-[11px] text-muted-foreground">
          Your care team typically replies in under 1 business day.
        </div>
      </div>

      <div className="mt-3 rounded-2xl border border-border bg-card p-2">
        <div className="flex items-end gap-2">
          <button className="grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-muted">
            <Paperclip className="size-4" />
          </button>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={2}
            placeholder="Type a message…"
            className="flex-1 resize-none bg-transparent px-2 py-1.5 text-[14px] outline-none placeholder:text-muted-foreground"
          />
          <Button size="sm" className="gap-1.5">
            <Send className="size-3.5" /> Send
          </Button>
        </div>
      </div>
    </div>
  );
}
