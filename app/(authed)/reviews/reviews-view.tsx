"use client";

import { useState } from "react";
import { Star, Sparkles, Check, ThumbsUp, MessageSquareReply, TrendingUp } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { StatTile } from "@/components/shell/stat-tile";
import { ColorAvatar } from "@/components/shell/color-avatar";
import { Button } from "@/components/ui/button";
import { reviews, reviewStats } from "@/lib/mock-marketing";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";

function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          style={{ width: size, height: size }}
          className={cn(
            i <= Math.round(rating)
              ? "fill-amber-400 text-amber-400"
              : "fill-muted text-muted-foreground/30"
          )}
        />
      ))}
    </span>
  );
}

export function ReviewsView() {
  const [responded, setResponded] = useState<Record<string, boolean>>({});

  return (
    <div className="px-6 py-6 lg:px-8">
      <PageHeader
        title="Reviews"
        description="Reputation across Google and Facebook. Automations request reviews after happy visits; AI drafts every response."
      />

      <div className="mb-5 grid grid-cols-2 gap-2 md:grid-cols-4">
        <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-md bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200">
            <Star className="size-4 fill-amber-400 text-amber-400" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Avg rating
            </div>
            <div className="flex items-center gap-1.5">
              <span className="num text-[19px] font-semibold leading-tight">
                {reviewStats.avgRating}
              </span>
              <Stars rating={reviewStats.avgRating} size={12} />
            </div>
          </div>
        </div>
        <StatTile
          icon={ThumbsUp}
          tone="emerald"
          label="Total reviews"
          value={reviewStats.totalReviews}
        />
        <StatTile
          icon={TrendingUp}
          tone="blue"
          label="New this month"
          value={reviewStats.newThisMonth}
        />
        <StatTile
          icon={MessageSquareReply}
          tone="violet"
          label="Response rate"
          value={`${reviewStats.responseRate}%`}
        />
      </div>

      <h2 className="mb-2 text-[14px] font-semibold">Recent reviews</h2>
      <div className="space-y-3">
        {reviews.map((r) => {
          const isResponded = r.responded || responded[r.id];
          return (
            <div key={r.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start gap-3">
                <ColorAvatar name={r.patientName} color={r.patientAvatarColor} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13.5px] font-semibold">{r.patientName}</span>
                    <Stars rating={r.rating} />
                    <span
                      className={cn(
                        "rounded px-1.5 py-px text-[10px] font-medium ring-1 ring-inset",
                        r.platform === "google"
                          ? "bg-blue-50 text-blue-700 ring-blue-200"
                          : "bg-sky-50 text-sky-700 ring-sky-200"
                      )}
                    >
                      {r.platform === "google" ? "Google" : "Facebook"}
                    </span>
                    <span className="ml-auto text-[11px] text-muted-foreground">
                      {fmtDate(r.at, "MMM d")}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-foreground/90">
                    {r.body}
                  </p>
                </div>
              </div>

              {/* Response */}
              <div className="mt-3 border-t border-border pt-3">
                {isResponded ? (
                  <div className="flex items-center gap-1.5 text-[12px] font-medium text-emerald-700">
                    <Check className="size-3.5" /> Response posted
                  </div>
                ) : (
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                    <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-primary">
                      <Sparkles className="size-3.5" /> AI-drafted response
                    </div>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/90">
                      {r.suggestedResponse}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <Button
                        size="xs"
                        className="gap-1"
                        onClick={() => setResponded((s) => ({ ...s, [r.id]: true }))}
                      >
                        <Check className="size-3" /> Post response
                      </Button>
                      <Button size="xs" variant="ghost">
                        Edit
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
