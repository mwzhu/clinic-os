"use client";

import { useState } from "react";
import { Activity, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const questions = [
  {
    id: "nausea",
    label: "How would you rate any nausea this week?",
    type: "scale" as const,
  },
  {
    id: "vomit",
    label: "Have you vomited in the last 7 days?",
    type: "yesno" as const,
  },
  {
    id: "bowel",
    label: "Any changes to your bowel movements?",
    type: "choice" as const,
    choices: ["No change", "Constipation", "Loose stools", "Other"],
  },
  {
    id: "injection",
    label: "Any redness or pain at the injection site?",
    type: "choice" as const,
    choices: ["None", "Mild", "Moderate", "Severe"],
  },
  {
    id: "appetite",
    label: "How is your appetite compared to last week?",
    type: "choice" as const,
    choices: ["Much lower", "Slightly lower", "Same", "Higher"],
  },
  {
    id: "energy",
    label: "How is your energy this week?",
    type: "scale" as const,
  },
];

export default function CheckIn() {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-5 lg:px-8 lg:py-8">
      <div className="flex items-start gap-3">
        <div className="grid size-10 place-items-center rounded-xl bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200">
          <Activity className="size-5" />
        </div>
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight">Weekly check-in</h1>
          <p className="mt-0.5 text-[13.5px] text-muted-foreground">
            6 quick questions · About 2 minutes. Your answers help your provider tune your protocol.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {questions.map((q, i) => (
          <div key={q.id} className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-3 flex items-start gap-2">
              <span className="num grid size-5 place-items-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground">
                {i + 1}
              </span>
              <label className="text-[14px] font-medium">{q.label}</label>
            </div>

            {q.type === "scale" && (
              <div className="flex gap-1.5">
                {Array.from({ length: 11 }).map((_, n) => (
                  <button
                    key={n}
                    onClick={() => setAnswers({ ...answers, [q.id]: String(n) })}
                    className={cn(
                      "h-10 flex-1 rounded-lg border text-[13px] font-medium transition-colors",
                      answers[q.id] === String(n)
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:bg-muted"
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            )}

            {q.type === "yesno" && (
              <div className="grid grid-cols-2 gap-2">
                {["No", "Yes"].map((c) => (
                  <button
                    key={c}
                    onClick={() => setAnswers({ ...answers, [q.id]: c })}
                    className={cn(
                      "h-11 rounded-lg border text-[13.5px] font-medium transition-colors",
                      answers[q.id] === c
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:bg-muted"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}

            {q.type === "choice" && (
              <div className="grid grid-cols-2 gap-2">
                {q.choices.map((c) => (
                  <button
                    key={c}
                    onClick={() => setAnswers({ ...answers, [q.id]: c })}
                    className={cn(
                      "rounded-lg border px-3 py-2.5 text-left text-[13px] transition-colors",
                      answers[q.id] === c
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:bg-muted"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <Button size="lg" className="w-full gap-2">
        <Check className="size-4" /> Submit check-in
      </Button>
      <p className="text-center text-[11.5px] text-muted-foreground">
        Severe symptoms automatically alert your care team for prompt review.
      </p>
    </div>
  );
}
