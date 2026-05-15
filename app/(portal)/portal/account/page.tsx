import { Shield, ChevronRight, LogOut, Mail, Phone, MapPin } from "lucide-react";
import { patients, users } from "@/lib/mock-data";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function PortalAccount() {
  const me = patients[0];
  const provider = users.find((u) => u.id === me.primaryProviderId);

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-5 lg:px-8 lg:py-8">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight">Account</h1>
        <p className="mt-0.5 text-[13.5px] text-muted-foreground">
          Profile, security, and care team
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center gap-3">
          <Avatar className="size-14">
            <AvatarFallback className="bg-emerald-100 text-emerald-700 text-[16px] font-medium">
              JM
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="text-[16px] font-semibold">
              {me.firstName} {me.lastName}
            </div>
            <div className="text-[12.5px] text-muted-foreground">
              MRN <span className="num font-mono">{me.mrn}</span> · Patient since{" "}
              {new Date(me.startedAt).getFullYear()}
            </div>
          </div>
        </div>
        <div className="mt-4 space-y-2 text-[13px]">
          <Row icon={Mail} label="Email" value={me.email} />
          <Row icon={Phone} label="Phone" value={me.phone} />
          <Row icon={MapPin} label="Location" value={`${me.city}, ${me.state}`} />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="text-[14px] font-semibold">Your provider</div>
        <div className="mt-3 flex items-center gap-3">
          <Avatar className="size-10">
            <AvatarFallback className="bg-emerald-100 text-emerald-700 text-[12px] font-medium">
              {provider?.initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="text-[13.5px] font-medium">{provider?.name}</div>
            <div className="text-[12px] text-muted-foreground">{provider?.title}</div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        <LinkRow label="Notification preferences" />
        <LinkRow label="Two-factor authentication" hint="Add SMS verification" />
        <LinkRow label="Privacy & data" />
        <LinkRow label="Connected devices" />
        <LinkRow label="Help & support" />
      </div>

      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        <LinkRow label="Sign out" icon={LogOut} tone="rose" />
      </div>

      <p className="text-center text-[10.5px] text-muted-foreground">
        <Shield className="-mt-0.5 mr-0.5 inline size-3" /> Beacon Health · v0.4 prototype
      </p>
    </div>
  );
}

function Row({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-border/60 pb-2 last:border-0">
      <Icon className="size-4 text-muted-foreground" />
      <span className="w-20 shrink-0 text-muted-foreground">{label}</span>
      <span className="flex-1 text-foreground">{value}</span>
    </div>
  );
}

function LinkRow({
  label,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  hint?: string;
  icon?: React.ComponentType<{ className?: string }>;
  tone?: "rose";
}) {
  return (
    <a
      href="#"
      className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-muted/40"
    >
      <div className="flex items-center gap-3">
        {Icon && <Icon className={`size-4 ${tone === "rose" ? "text-rose-600" : "text-muted-foreground"}`} />}
        <span className={`text-[13.5px] ${tone === "rose" ? "text-rose-600" : ""}`}>{label}</span>
      </div>
      <div className="flex items-center gap-2">
        {hint && <span className="text-[11.5px] text-muted-foreground">{hint}</span>}
        <ChevronRight className="size-4 text-muted-foreground" />
      </div>
    </a>
  );
}
