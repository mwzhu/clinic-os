import {
  MessageSquare,
  Phone,
  Mail,
  Globe,
  Camera,
  MessageCircle,
  ClipboardList,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Channel } from "@/lib/types";

type Meta = {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  /** tinted square (light bg + ring) */
  tile: string;
  /** solid dot color */
  dot: string;
};

export const channelMeta: Record<Channel, Meta> = {
  sms: {
    label: "SMS",
    icon: MessageSquare,
    tile: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  voice: {
    label: "Voice",
    icon: Phone,
    tile: "bg-blue-50 text-blue-700 ring-blue-200",
    dot: "bg-blue-500",
  },
  email: {
    label: "Email",
    icon: Mail,
    tile: "bg-violet-50 text-violet-700 ring-violet-200",
    dot: "bg-violet-500",
  },
  web_chat: {
    label: "Web Chat",
    icon: Globe,
    tile: "bg-cyan-50 text-cyan-700 ring-cyan-200",
    dot: "bg-cyan-500",
  },
  instagram: {
    label: "Instagram",
    icon: Camera,
    tile: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200",
    dot: "bg-fuchsia-500",
  },
  facebook: {
    label: "Facebook",
    icon: MessageCircle,
    tile: "bg-sky-50 text-sky-700 ring-sky-200",
    dot: "bg-sky-500",
  },
  lead_form: {
    label: "Lead Form",
    icon: ClipboardList,
    tile: "bg-amber-50 text-amber-800 ring-amber-200",
    dot: "bg-amber-500",
  },
};

export function ChannelIcon({
  channel,
  size = "md",
  className,
}: {
  channel: Channel;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const meta = channelMeta[channel];
  const Icon = meta.icon;
  const box = { sm: "size-6", md: "size-8", lg: "size-9" }[size];
  const ic = { sm: "size-3", md: "size-4", lg: "size-4" }[size];
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-md ring-1 ring-inset",
        meta.tile,
        box,
        className
      )}
    >
      <Icon className={ic} />
    </span>
  );
}

export function ChannelBadge({ channel }: { channel: Channel }) {
  const meta = channelMeta[channel];
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-1 rounded-md px-1.5 text-[11px] font-medium ring-1 ring-inset",
        meta.tile
      )}
    >
      <Icon className="size-3" />
      {meta.label}
    </span>
  );
}
