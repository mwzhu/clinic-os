import { Plus, Shield, MoreHorizontal, Mail } from "lucide-react";
import { users } from "@/lib/mock-data";
import { PageHeader } from "@/components/shell/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { fmtRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

const roleStyle: Record<string, string> = {
  owner: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  provider: "bg-blue-50 text-blue-700 ring-blue-200",
  medical_assistant: "bg-amber-50 text-amber-800 ring-amber-200",
  front_desk: "bg-violet-50 text-violet-700 ring-violet-200",
  billing: "bg-cyan-50 text-cyan-700 ring-cyan-200",
};

const roleLabel: Record<string, string> = {
  owner: "Owner",
  provider: "Provider",
  medical_assistant: "Medical Assistant",
  front_desk: "Front Desk",
  billing: "Billing",
};

export default function UsersSettings() {
  return (
    <div className="px-6 py-6 lg:px-8 max-w-4xl">
      <PageHeader
        title="Users & roles"
        description="Staff with access to this clinic. Roles enforce minimum-necessary access per HIPAA."
        actions={
          <Button size="sm" className="gap-1.5">
            <Plus className="size-3.5" /> Invite user
          </Button>
        }
      />

      <SectionCard padded={false}>
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-[11.5px] uppercase tracking-wider text-muted-foreground">
              <th className="h-9 pl-4 pr-3 text-left font-medium">User</th>
              <th className="h-9 px-3 text-left font-medium">Role</th>
              <th className="h-9 px-3 text-left font-medium">NPI / Licenses</th>
              <th className="h-9 px-3 text-left font-medium">MFA</th>
              <th className="h-9 px-3 text-left font-medium">Last active</th>
              <th className="h-9 px-3 pr-4 text-right font-medium" />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                <td className="pl-4 pr-3 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-8">
                      <AvatarFallback className="bg-emerald-100 text-emerald-700 text-[11px] font-medium">
                        {u.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-[13.5px] font-medium">{u.name}</div>
                      <div className="text-[11.5px] text-muted-foreground">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <span
                    className={cn(
                      "inline-flex h-5 items-center rounded-md px-1.5 text-[11px] font-medium ring-1 ring-inset",
                      roleStyle[u.role]
                    )}
                  >
                    {roleLabel[u.role]}
                  </span>
                </td>
                <td className="px-3 py-3 text-[12.5px]">
                  {u.npi ? (
                    <>
                      <div className="num font-mono">{u.npi}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {u.licenseStates?.join(", ")}
                      </div>
                    </>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-3 py-3 text-[12.5px]">
                  {u.mfaEnrolled ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <Shield className="size-3.5" /> Enrolled
                    </span>
                  ) : (
                    <span className="text-amber-700">Not enrolled</span>
                  )}
                </td>
                <td className="px-3 py-3 num text-[12px] text-muted-foreground">
                  {fmtRelative(u.lastLogin)}
                </td>
                <td className="pr-4 pl-3 py-3 text-right">
                  <button className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
                    <MoreHorizontal className="size-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </SectionCard>

      <p className="mt-3 text-[12px] text-muted-foreground">
        <Mail className="-mt-0.5 mr-0.5 inline size-3" />
        Identity is managed by WorkOS. SSO/SAML can be enabled per clinic for enterprise deployments.
      </p>
    </div>
  );
}
