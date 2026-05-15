import { cn } from "@/lib/utils";
import type {
  AppointmentStatus,
  InvoiceStatus,
  OrderStatus,
  ProtocolStatus,
  RefillStatus,
} from "@/lib/types";

const orderStyles: Record<OrderStatus, { label: string; tone: string }> = {
  draft: { label: "Draft", tone: "bg-zinc-100 text-zinc-700 ring-zinc-200" },
  pending_signature: { label: "Awaiting sign", tone: "bg-amber-50 text-amber-800 ring-amber-200" },
  signed: { label: "Signed", tone: "bg-blue-50 text-blue-700 ring-blue-200" },
  sent: { label: "Sent to pharmacy", tone: "bg-blue-50 text-blue-700 ring-blue-200" },
  acknowledged: { label: "Acknowledged", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  dispensed: { label: "Dispensed", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  cancelled: { label: "Cancelled", tone: "bg-rose-50 text-rose-700 ring-rose-200" },
};

const refillStyles: Record<RefillStatus, { label: string; tone: string }> = {
  pending: { label: "Pending review", tone: "bg-amber-50 text-amber-800 ring-amber-200" },
  info_needed: { label: "Info needed", tone: "bg-rose-50 text-rose-700 ring-rose-200" },
  approved: { label: "Approved", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  denied: { label: "Denied", tone: "bg-zinc-100 text-zinc-700 ring-zinc-200" },
  fulfilled: { label: "Fulfilled", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
};

const protocolStyles: Record<ProtocolStatus, { label: string; tone: string }> = {
  active: { label: "Active", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  paused: { label: "Paused", tone: "bg-amber-50 text-amber-800 ring-amber-200" },
  discontinued: { label: "Discontinued", tone: "bg-zinc-100 text-zinc-700 ring-zinc-200" },
  completed: { label: "Completed", tone: "bg-blue-50 text-blue-700 ring-blue-200" },
};

const invoiceStyles: Record<InvoiceStatus, { label: string; tone: string }> = {
  draft: { label: "Draft", tone: "bg-zinc-100 text-zinc-700 ring-zinc-200" },
  open: { label: "Open", tone: "bg-amber-50 text-amber-800 ring-amber-200" },
  paid: { label: "Paid", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  overdue: { label: "Overdue", tone: "bg-rose-50 text-rose-700 ring-rose-200" },
  void: { label: "Void", tone: "bg-zinc-100 text-zinc-500 ring-zinc-200" },
};

const apptStyles: Record<AppointmentStatus, { label: string; tone: string }> = {
  scheduled: { label: "Scheduled", tone: "bg-blue-50 text-blue-700 ring-blue-200" },
  confirmed: { label: "Confirmed", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  arrived: { label: "Arrived", tone: "bg-violet-50 text-violet-700 ring-violet-200" },
  completed: { label: "Completed", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  no_show: { label: "No-show", tone: "bg-rose-50 text-rose-700 ring-rose-200" },
  cancelled: { label: "Cancelled", tone: "bg-zinc-100 text-zinc-700 ring-zinc-200" },
};

function Pill({ tone, label }: { tone: string; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-md px-1.5 text-[11px] font-medium ring-1 ring-inset",
        tone
      )}
    >
      {label}
    </span>
  );
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const cfg = orderStyles[status];
  return <Pill {...cfg} />;
}

export function RefillStatusBadge({ status }: { status: RefillStatus }) {
  const cfg = refillStyles[status];
  return <Pill {...cfg} />;
}

export function ProtocolStatusBadge({ status }: { status: ProtocolStatus }) {
  const cfg = protocolStyles[status];
  return <Pill {...cfg} />;
}

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const cfg = invoiceStyles[status];
  return <Pill {...cfg} />;
}

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  const cfg = apptStyles[status];
  return <Pill {...cfg} />;
}
