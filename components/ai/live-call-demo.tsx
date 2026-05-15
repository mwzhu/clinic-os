"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, RotateCcw, PhoneCall, Wrench, CircleCheck } from "lucide-react";
import { calls } from "@/lib/mock-ai";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Waveform } from "./waveform";

const demo = calls[0]; // Rachel Foster — Tirzepatide consult
const END = 70;
const STEP = 3;

function clock(s: number) {
  const m = Math.floor(s / 60);
  const sec = Math.min(s, demo.durationSeconds) % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export function LiveCallDemo() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setElapsed((e) => {
        if (e >= END) {
          setRunning(false);
          return e;
        }
        return e + STEP;
      });
    }, 720);
    return () => clearInterval(id);
  }, [running]);

  const visible = demo.transcript.filter((t) => t.atSecond <= elapsed);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [visible.length]);

  const done = !running && elapsed >= END;

  function replay() {
    setElapsed(0);
    setRunning(true);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border bg-muted/30 px-4 py-3">
        <span
          className={cn(
            "grid size-9 place-items-center rounded-lg ring-1 ring-inset",
            done
              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
              : "bg-blue-50 text-blue-700 ring-blue-200"
          )}
        >
          <PhoneCall className="size-4" />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[13px] font-semibold">
            {demo.callerName}
            {!done && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600">
                <span className="size-1.5 animate-pulse rounded-full bg-rose-500" /> Live
              </span>
            )}
          </div>
          <div className="num text-[11.5px] text-muted-foreground">
            {demo.callerNumber} · inbound
          </div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className="num text-[13px] font-medium tabular-nums">{clock(elapsed)}</span>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={replay}>
            <RotateCcw className="size-3.5" /> Replay
          </Button>
        </div>
      </div>

      {/* Waveform */}
      <div className="flex items-center gap-3 border-b border-border px-4 py-2.5">
        <span className="flex items-center gap-1.5 text-[11px] font-medium text-primary">
          <Sparkles className="size-3.5" /> AI Front Desk
        </span>
        <Waveform active={running} className="flex-1" bars={44} />
      </div>

      {/* Transcript */}
      <div ref={scrollRef} className="h-[300px] space-y-2.5 overflow-y-auto px-4 py-4">
        {visible.map((seg, i) => {
          const ai = seg.speaker === "ai";
          return (
            <div key={i} className="space-y-1.5">
              {seg.toolCall && (
                <div className="flex justify-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-2.5 py-1 text-[11px] font-medium text-primary">
                    <Wrench className="size-3" />
                    Tool · {seg.toolCall}
                  </span>
                </div>
              )}
              <div className={cn("flex", ai ? "justify-start" : "justify-end")}>
                <div className={cn("flex max-w-[82%] gap-2", ai ? "" : "flex-row-reverse")}>
                  <span
                    className={cn(
                      "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-semibold",
                      ai
                        ? "bg-primary/15 text-primary"
                        : "bg-foreground/10 text-foreground/70"
                    )}
                  >
                    {ai ? <Sparkles className="size-3" /> : "RF"}
                  </span>
                  <div
                    className={cn(
                      "rounded-2xl px-3.5 py-2 text-[12.5px] leading-relaxed",
                      ai
                        ? "rounded-tl-sm bg-muted text-foreground"
                        : "rounded-tr-sm bg-primary text-primary-foreground"
                    )}
                  >
                    {seg.text}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      {done && (
        <div className="flex items-center gap-2 border-t border-emerald-200 bg-emerald-50/60 px-4 py-2.5 text-[12.5px] text-emerald-800">
          <CircleCheck className="size-4" />
          <span className="font-medium">Resolved by AI</span>
          <span className="text-emerald-700">· {demo.outcome}</span>
        </div>
      )}
    </div>
  );
}
