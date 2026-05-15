"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Sparkles,
  Send,
  Phone,
  Check,
  X,
  CircleCheck,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { conversations as allConversations } from "@/lib/mock-comms";
import { users } from "@/lib/mock-data";
import { channelMeta, ChannelBadge } from "@/components/comms/channel-icon";
import { ColorAvatar } from "@/components/shell/color-avatar";
import { Button } from "@/components/ui/button";
import { fmtDate } from "@/lib/format";
import { TODAY } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Channel, ConsentState, ConversationMessage } from "@/lib/types";

const me = users[0];

const channelOrder: Channel[] = [
  "sms",
  "voice",
  "email",
  "web_chat",
  "instagram",
  "facebook",
  "lead_form",
];

const suggestions: Record<string, string> = {
  cv_2: "Hi Rachel! Absolutely — I can have a provider call you around 2 PM today. Does that work? In the meantime, here's a quick overview of what the Tirzepatide program includes.",
  cv_4: "Thanks for letting us know, David. Mild nausea is common in the first weeks — keep meals small and stay hydrated. I'm flagging this for Dr. Reed to review and we'll follow up if it worsens.",
  cv_6: "Hi Sophia, thanks for flagging this. I see two charges — one was an automatic retry after a card decline. I've voided the duplicate; it should drop off in 3–5 business days.",
  cv_7: "Aaron, mornings it is! I have Wednesday 9:30 AM or Thursday 8:45 AM open for your longevity consult — which works best for you?",
};
const genericSuggestion =
  "Thanks for reaching out! Let me look into this and get right back to you shortly.";

function msgTime(iso: string) {
  const d = new Date(iso);
  const sameDay = d.toDateString() === TODAY.toDateString();
  return sameDay ? fmtDate(iso, "h:mm a") : fmtDate(iso, "MMM d, h:mm a");
}

function listTime(iso: string) {
  const d = new Date(iso);
  const sameDay = d.toDateString() === TODAY.toDateString();
  return sameDay ? fmtDate(iso, "h:mm a") : fmtDate(iso, "MMM d");
}

const consentLabel: Record<ConsentState, { label: string; tone: string }> = {
  opted_in: { label: "Opted in", tone: "text-emerald-700" },
  opted_out: { label: "Opted out", tone: "text-rose-700" },
  unknown: { label: "Unknown", tone: "text-muted-foreground" },
};

export function InboxView() {
  const [channelFilter, setChannelFilter] = useState<Channel | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"open" | "all">("open");
  const [selectedId, setSelectedId] = useState<string>(allConversations[0].id);
  const [draft, setDraft] = useState("");
  const [showSuggestion, setShowSuggestion] = useState(true);
  const [extra, setExtra] = useState<Record<string, ConversationMessage[]>>({});

  const list = useMemo(() => {
    return [...allConversations]
      .filter((c) => (statusFilter === "open" ? c.status !== "closed" : true))
      .filter((c) => (channelFilter === "all" ? true : c.primaryChannel === channelFilter))
      .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
  }, [channelFilter, statusFilter]);

  const selected = allConversations.find((c) => c.id === selectedId);
  const messages = selected
    ? [...selected.messages, ...(extra[selected.id] ?? [])]
    : [];

  const unreadTotal = allConversations.filter((c) => c.unread && c.status !== "closed").length;

  function send() {
    if (!draft.trim() || !selected) return;
    const m: ConversationMessage = {
      id: `m_new_${Date.now()}`,
      channel: selected.primaryChannel,
      direction: "outbound",
      senderKind: "staff",
      senderName: me.name,
      body: draft.trim(),
      sentAt: new Date().toISOString(),
    };
    setExtra((e) => ({ ...e, [selected.id]: [...(e[selected.id] ?? []), m] }));
    setDraft("");
    setShowSuggestion(false);
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* ── Conversation list ─────────────────────────────── */}
      <div className="flex w-[316px] shrink-0 flex-col border-r border-border bg-card/40">
        <div className="border-b border-border px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-[15px] font-semibold tracking-tight">Inbox</h1>
            <span className="num rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
              {unreadTotal} unread
            </span>
          </div>
          <div className="mt-2.5 flex items-center gap-2 rounded-md border border-border bg-background px-2.5">
            <Search className="size-3.5 text-muted-foreground" />
            <input
              placeholder="Search conversations…"
              className="h-8 w-full bg-transparent text-[12.5px] outline-none placeholder:text-muted-foreground"
            />
          </div>
          {/* Channel filter */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1">
            <button
              onClick={() => setChannelFilter("all")}
              className={cn(
                "h-7 rounded-md px-2 text-[11.5px] font-medium transition-colors",
                channelFilter === "all"
                  ? "bg-foreground text-background"
                  : "bg-muted/60 text-muted-foreground hover:text-foreground"
              )}
            >
              All
            </button>
            {channelOrder.map((ch) => {
              const Icon = channelMeta[ch].icon;
              const active = channelFilter === ch;
              return (
                <button
                  key={ch}
                  onClick={() => setChannelFilter(ch)}
                  title={channelMeta[ch].label}
                  className={cn(
                    "grid size-7 place-items-center rounded-md transition-colors",
                    active
                      ? "bg-foreground text-background"
                      : "bg-muted/60 text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="size-3.5" />
                </button>
              );
            })}
          </div>
          <div className="mt-2.5 inline-flex rounded-md border border-border bg-muted/40 p-0.5 text-[12px]">
            {(["open", "all"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  "rounded px-2.5 py-1 capitalize transition-colors",
                  statusFilter === s
                    ? "bg-background font-medium text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {list.map((c) => {
            const active = c.id === selectedId;
            return (
              <button
                key={c.id}
                onClick={() => {
                  setSelectedId(c.id);
                  setShowSuggestion(true);
                  setDraft("");
                }}
                className={cn(
                  "flex w-full items-start gap-2.5 border-b border-border/60 px-3.5 py-3 text-left transition-colors",
                  active ? "bg-accent" : "hover:bg-muted/50"
                )}
              >
                <div className="relative shrink-0">
                  <ColorAvatar name={c.contactName} color={c.contactAvatarColor} size="md" />
                  <span
                    className={cn(
                      "absolute -bottom-0.5 -right-0.5 grid size-3.5 place-items-center rounded-full ring-2 ring-card",
                      channelMeta[c.primaryChannel].dot
                    )}
                  >
                    <span className="size-1.5" />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        "truncate text-[13px]",
                        c.unread ? "font-semibold text-foreground" : "font-medium text-foreground/90"
                      )}
                    >
                      {c.contactName}
                    </span>
                    {c.contactKind === "lead" && (
                      <span className="shrink-0 rounded bg-amber-100 px-1 text-[9.5px] font-semibold uppercase tracking-wide text-amber-800">
                        Lead
                      </span>
                    )}
                    <span className="ml-auto shrink-0 text-[10.5px] text-muted-foreground">
                      {listTime(c.lastMessageAt)}
                    </span>
                  </div>
                  <div className="truncate text-[11.5px] text-muted-foreground">{c.subject}</div>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <span
                      className={cn(
                        "truncate text-[11.5px]",
                        c.unread ? "text-foreground/80" : "text-muted-foreground"
                      )}
                    >
                      {c.preview}
                    </span>
                    {c.unread && (
                      <span className="ml-auto size-2 shrink-0 rounded-full bg-primary" />
                    )}
                  </div>
                </div>
              </button>
            );
          })}
          {list.length === 0 && (
            <div className="p-8 text-center text-[12.5px] text-muted-foreground">
              No conversations match this filter.
            </div>
          )}
        </div>
      </div>

      {/* ── Thread ────────────────────────────────────────── */}
      {selected ? (
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Thread header */}
          <div className="flex items-center gap-3 border-b border-border px-5 py-3">
            <ColorAvatar
              name={selected.contactName}
              color={selected.contactAvatarColor}
              size="md"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-[14px] font-semibold">{selected.contactName}</span>
                <ChannelBadge channel={selected.primaryChannel} />
              </div>
              <div className="truncate text-[12px] text-muted-foreground">{selected.subject}</div>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Button variant="outline" size="sm" className="gap-1.5">
                <CircleCheck className="size-3.5" /> Resolve
              </Button>
              <Button variant="outline" size="icon-sm" aria-label="Call">
                <Phone className="size-3.5" />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-muted/20 px-5 py-5">
            {messages.map((m) => (
              <MessageRow key={m.id} m={m} />
            ))}
          </div>

          {/* AI suggestion */}
          {showSuggestion && (
            <div className="mx-5 mb-2 mt-3 rounded-lg border border-primary/25 bg-primary/5 p-3">
              <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-primary">
                <Sparkles className="size-3.5" />
                Inbox Copilot suggests a reply
              </div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/90">
                {suggestions[selected.id] ?? genericSuggestion}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <Button
                  size="xs"
                  onClick={() => {
                    setDraft(suggestions[selected.id] ?? genericSuggestion);
                    setShowSuggestion(false);
                  }}
                >
                  <Check className="size-3" /> Use draft
                </Button>
                <Button size="xs" variant="ghost" onClick={() => setShowSuggestion(false)}>
                  <X className="size-3" /> Dismiss
                </Button>
                <span className="ml-auto text-[10.5px] text-muted-foreground">
                  Suggestion only — staff sends
                </span>
              </div>
            </div>
          )}

          {/* Composer */}
          <div className="border-t border-border px-5 py-3">
            <div className="rounded-lg border border-border bg-background focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/40">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={2}
                placeholder={`Reply to ${selected.contactName}…`}
                className="w-full resize-none bg-transparent px-3 py-2.5 text-[13px] outline-none placeholder:text-muted-foreground"
              />
              <div className="flex items-center gap-2 border-t border-border px-2.5 py-2">
                <span className="text-[11.5px] text-muted-foreground">Replying via</span>
                <ChannelBadge channel={selected.primaryChannel} />
                <Button
                  size="sm"
                  className="ml-auto gap-1.5"
                  disabled={!draft.trim()}
                  onClick={send}
                >
                  <Send className="size-3.5" /> Send
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid flex-1 place-items-center text-muted-foreground">
          Select a conversation
        </div>
      )}

      {/* ── Context panel ─────────────────────────────────── */}
      {selected && (
        <div className="hidden w-[284px] shrink-0 overflow-y-auto border-l border-border bg-card/40 xl:block">
          <div className="border-b border-border px-4 py-4 text-center">
            <ColorAvatar
              name={selected.contactName}
              color={selected.contactAvatarColor}
              size="lg"
              className="mx-auto"
            />
            <div className="mt-2 text-[14px] font-semibold">{selected.contactName}</div>
            <div className="text-[12px] capitalize text-muted-foreground">
              {selected.contactKind}
            </div>
            <div className="mt-3">
              {selected.patientId ? (
                <Link href={`/patients/${selected.patientId}`}>
                  <Button variant="outline" size="sm" className="w-full gap-1.5">
                    Open patient chart <ChevronRight className="size-3.5" />
                  </Button>
                </Link>
              ) : (
                <Link href="/leads">
                  <Button variant="outline" size="sm" className="w-full gap-1.5">
                    Open lead <ChevronRight className="size-3.5" />
                  </Button>
                </Link>
              )}
            </div>
          </div>

          <PanelSection title="Communication consent">
            <div className="space-y-1.5">
              {(["sms", "email", "voice"] as const).map((k) => {
                const c = consentLabel[selected.consent[k]];
                return (
                  <div key={k} className="flex items-center justify-between text-[12px]">
                    <span className="capitalize text-muted-foreground">{k}</span>
                    <span className={cn("flex items-center gap-1 font-medium", c.tone)}>
                      <ShieldCheck className="size-3" />
                      {c.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </PanelSection>

          <PanelSection title="Assigned to">
            <div className="text-[12.5px]">
              {selected.assignedUserId
                ? users.find((u) => u.id === selected.assignedUserId)?.name
                : "Unassigned"}
            </div>
          </PanelSection>

          <PanelSection title="Quick actions">
            <div className="space-y-1.5">
              {["Book appointment", "Send intake form", "Send payment link", "Create task"].map(
                (a) => (
                  <button
                    key={a}
                    className="flex w-full items-center justify-between rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] transition-colors hover:bg-muted"
                  >
                    {a}
                    <ChevronRight className="size-3.5 text-muted-foreground" />
                  </button>
                )
              )}
            </div>
          </PanelSection>
        </div>
      )}
    </div>
  );
}

function MessageRow({ m }: { m: ConversationMessage }) {
  // Call-summary card
  if (m.callId) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-blue-200 bg-blue-50/60 p-3">
        <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-blue-700">
          <Phone className="size-3.5" /> Call handled by AI Front Desk
        </div>
        <p className="mt-1 text-[12.5px] leading-relaxed text-foreground/90">{m.body}</p>
        <div className="mt-1.5 text-[10.5px] text-muted-foreground">{msgTime(m.sentAt)}</div>
      </div>
    );
  }

  const outbound = m.direction === "outbound";
  const isAi = m.senderKind === "ai_agent";

  return (
    <div className={cn("flex flex-col", outbound ? "items-end" : "items-start")}>
      <div className="mb-0.5 flex items-center gap-1 px-1 text-[10.5px] text-muted-foreground">
        {isAi && <Sparkles className="size-3 text-primary" />}
        <span>{m.senderName}</span>
        <span>·</span>
        <span>{msgTime(m.sentAt)}</span>
      </div>
      <div
        className={cn(
          "max-w-[78%] rounded-2xl px-3.5 py-2 text-[13px] leading-relaxed",
          !outbound && "rounded-tl-sm bg-card text-foreground ring-1 ring-border",
          outbound && isAi && "rounded-tr-sm bg-primary/10 text-foreground ring-1 ring-primary/20",
          outbound && !isAi && "rounded-tr-sm bg-primary text-primary-foreground"
        )}
      >
        {m.body}
      </div>
    </div>
  );
}

function PanelSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-border px-4 py-3.5">
      <div className="mb-2 text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
        {title}
      </div>
      {children}
    </div>
  );
}
