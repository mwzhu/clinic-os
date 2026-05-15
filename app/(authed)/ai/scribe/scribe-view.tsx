"use client";

import { useEffect, useState } from "react";
import {
  Mic,
  Square,
  Sparkles,
  Loader2,
  CircleCheck,
  Lock,
  NotebookPen,
  FileText,
} from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Waveform } from "@/components/ai/waveform";
import { Button } from "@/components/ui/button";
import { getPatient } from "@/lib/mock-data";
import { scribeRecordings, scribeDrafts } from "@/lib/mock-ai";
import { fmtDate, fmtDuration } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ScribeStatus } from "@/lib/types";

const statusStyle: Record<ScribeStatus, { label: string; tone: string }> = {
  recording: { label: "Recording", tone: "bg-rose-50 text-rose-700 ring-rose-200" },
  transcribing: { label: "Transcribing", tone: "bg-amber-50 text-amber-800 ring-amber-200" },
  draft_ready: { label: "Draft ready", tone: "bg-blue-50 text-blue-700 ring-blue-200" },
  signed: { label: "Signed", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
};

type RecState = "idle" | "recording" | "transcribing" | "done";

export function ScribeView() {
  const [selectedId, setSelectedId] = useState("rec_1");
  const [signed, setSigned] = useState<Record<string, boolean>>({});

  const selected = scribeRecordings.find((r) => r.id === selectedId)!;
  const draft = scribeDrafts[selectedId] ?? scribeDrafts.rec_1;
  const isSigned = signed[selectedId] || selected.status === "signed";

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="AI Scribe"
        description="Ambient charting — the scribe listens to a visit with consent and drafts a structured SOAP note. The provider always reviews, edits, and signs."
      />

      <RecordPanel />

      <div className="mt-5 grid gap-4 lg:grid-cols-[330px_1fr]">
        {/* Recordings list */}
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="border-b border-border px-3.5 py-2.5 text-[13px] font-semibold">
            Visit recordings
          </div>
          <ul className="max-h-[520px] overflow-y-auto">
            {scribeRecordings.map((r) => {
              const p = getPatient(r.patientId);
              const st = (signed[r.id] && r.status !== "signed")
                ? statusStyle.signed
                : statusStyle[r.status];
              const active = r.id === selectedId;
              return (
                <li key={r.id}>
                  <button
                    onClick={() => setSelectedId(r.id)}
                    className={cn(
                      "flex w-full items-start gap-2.5 border-b border-border/60 px-3.5 py-3 text-left transition-colors",
                      active ? "bg-accent" : "hover:bg-muted/50"
                    )}
                  >
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                      <FileText className="size-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-medium">
                        {p?.firstName} {p?.lastName}
                      </div>
                      <div className="truncate text-[11.5px] text-muted-foreground">
                        {r.visitType}
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <span
                          className={cn(
                            "inline-flex h-4.5 items-center rounded px-1 text-[10px] font-medium ring-1 ring-inset",
                            st.tone
                          )}
                        >
                          {st.label}
                        </span>
                        <span className="num text-[10.5px] text-muted-foreground">
                          {fmtDate(r.recordedAt, "MMM d, h:mm a")}
                        </span>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Draft review */}
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <NotebookPen className="size-4 text-primary" />
              <div>
                <div className="text-[13.5px] font-semibold">
                  {(() => {
                    const p = getPatient(selected.patientId);
                    return `${p?.firstName} ${p?.lastName}`;
                  })()}
                </div>
                <div className="text-[11.5px] text-muted-foreground">
                  {selected.visitType} · {fmtDuration(selected.durationSeconds)}
                </div>
              </div>
            </div>
            {isSigned ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-[11.5px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                <Lock className="size-3" /> Signed &amp; locked
              </span>
            ) : selected.status === "transcribing" ? (
              <span className="inline-flex items-center gap-1.5 text-[12px] text-amber-700">
                <Loader2 className="size-3.5 animate-spin" /> Transcribing…
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-1 text-[11.5px] font-medium text-primary">
                <Sparkles className="size-3" /> AI draft
              </span>
            )}
          </div>

          {selected.status === "transcribing" ? (
            <div className="grid place-items-center px-4 py-20 text-center">
              <Loader2 className="mb-3 size-6 animate-spin text-muted-foreground" />
              <p className="text-[13px] font-medium">Generating draft note…</p>
              <p className="text-[12px] text-muted-foreground">
                Transcribing the visit and structuring it into SOAP format.
              </p>
            </div>
          ) : (
            <div className="grid gap-0 lg:grid-cols-2">
              {/* SOAP draft */}
              <div className="space-y-3 border-b border-border p-4 lg:border-b-0 lg:border-r">
                {!isSigned && (
                  <div className="flex items-center gap-1.5 rounded-md border border-primary/20 bg-primary/5 px-2.5 py-1.5 text-[11.5px] text-primary">
                    <Sparkles className="size-3.5" />
                    Drafted by AI Scribe — review every section before signing.
                  </div>
                )}
                {draft.soap.map((s) => (
                  <div key={s.section}>
                    <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {s.section}
                    </div>
                    <textarea
                      defaultValue={s.body}
                      readOnly={isSigned}
                      rows={s.section === "Plan" || s.section === "Subjective" ? 4 : 3}
                      className={cn(
                        "w-full resize-none rounded-md border border-border bg-background px-2.5 py-2 text-[12.5px] leading-relaxed outline-none focus:border-ring focus:ring-3 focus:ring-ring/30",
                        isSigned && "bg-muted/40 text-foreground/80"
                      )}
                    />
                  </div>
                ))}
                {!isSigned && (
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      size="sm"
                      className="gap-1.5"
                      onClick={() => setSigned((s) => ({ ...s, [selectedId]: true }))}
                    >
                      <CircleCheck className="size-3.5" /> Sign &amp; lock note
                    </Button>
                    <Button size="sm" variant="outline">
                      Save draft
                    </Button>
                    <span className="ml-auto text-[10.5px] text-muted-foreground">
                      Signing is a provider action
                    </span>
                  </div>
                )}
              </div>

              {/* Transcript */}
              <div className="p-4">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Visit transcript
                </div>
                <div className="space-y-2.5">
                  {draft.transcript.map((t, i) => (
                    <div key={i} className="text-[12.5px] leading-relaxed">
                      <span className="font-semibold text-foreground/80">{t.speaker}: </span>
                      <span className="text-foreground/90">{t.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RecordPanel() {
  const [state, setState] = useState<RecState>("idle");
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (state !== "recording") return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [state]);

  useEffect(() => {
    if (state !== "transcribing") return;
    const id = setTimeout(() => setState("done"), 2600);
    return () => clearTimeout(id);
  }, [state]);

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center gap-4">
        <div
          className={cn(
            "grid size-12 shrink-0 place-items-center rounded-full ring-1 ring-inset transition-colors",
            state === "recording"
              ? "bg-rose-50 text-rose-600 ring-rose-200"
              : "bg-primary/10 text-primary ring-primary/20"
          )}
        >
          {state === "transcribing" ? (
            <Loader2 className="size-5 animate-spin" />
          ) : (
            <Mic className="size-5" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          {state === "idle" && (
            <>
              <div className="text-[13.5px] font-semibold">Record a visit</div>
              <div className="text-[12px] text-muted-foreground">
                Start ambient charting for{" "}
                <span className="font-medium text-foreground">Emma Brown</span> · New patient
                consult
              </div>
            </>
          )}
          {state === "recording" && (
            <div className="flex items-center gap-3">
              <span className="num text-[15px] font-semibold tabular-nums">
                {fmtDuration(elapsed)}
              </span>
              <Waveform active className="flex-1" bars={40} />
            </div>
          )}
          {state === "transcribing" && (
            <>
              <div className="text-[13.5px] font-semibold">Transcribing &amp; drafting…</div>
              <div className="text-[12px] text-muted-foreground">
                Claude is structuring the visit into a SOAP note.
              </div>
            </>
          )}
          {state === "done" && (
            <div className="flex items-center gap-1.5 text-[13px] font-medium text-emerald-700">
              <CircleCheck className="size-4" /> Draft ready — added to the review queue below.
            </div>
          )}
        </div>

        <div className="shrink-0">
          {state === "idle" && (
            <Button size="sm" className="gap-1.5" onClick={() => { setElapsed(0); setState("recording"); }}>
              <Mic className="size-3.5" /> Start recording
            </Button>
          )}
          {state === "recording" && (
            <Button
              size="sm"
              variant="destructive"
              className="gap-1.5"
              onClick={() => setState("transcribing")}
            >
              <Square className="size-3.5" /> Stop &amp; draft
            </Button>
          )}
          {state === "done" && (
            <Button size="sm" variant="outline" onClick={() => { setElapsed(0); setState("idle"); }}>
              Record another
            </Button>
          )}
        </div>
      </div>
      {state === "recording" && (
        <p className="mt-3 text-[11px] text-muted-foreground">
          Recording with patient consent · audio &amp; transcript stored in clinic S3
        </p>
      )}
    </div>
  );
}
