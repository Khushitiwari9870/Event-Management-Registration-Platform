"use client";

import { useTransition } from "react";
import { ShieldCheck, ShieldOff } from "lucide-react";
import { toggleOrganizationActiveAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export type AdminOrgRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
  eventCount: number;
  registrationCount: number;
};

export function AdminOrganizationsTable({ organizations }: { organizations: AdminOrgRow[] }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-5 py-3.5 font-semibold">Organization</th>
            <th className="px-5 py-3.5 font-semibold">Status</th>
            <th className="px-5 py-3.5 font-semibold">Events</th>
            <th className="px-5 py-3.5 font-semibold">Registrations</th>
            <th className="px-5 py-3.5 font-semibold">Joined</th>
            <th className="px-5 py-3.5 text-right font-semibold">Action</th>
          </tr>
        </thead>
        <tbody>
          {organizations.map((org) => (
            <tr key={org.id} className="border-b border-border last:border-0 hover:bg-muted/30">
              <td className="px-5 py-4">
                <p className="font-semibold">{org.name}</p>
                <p className="text-xs text-muted-foreground">{org.email} · {org.phone}</p>
              </td>
              <td className="px-5 py-4">
                <Badge variant={org.isActive ? "success" : "danger"}>
                  {org.isActive ? "Active" : "Deactivated"}
                </Badge>
              </td>
              <td className="px-5 py-4 text-muted-foreground">{org.eventCount}</td>
              <td className="px-5 py-4 text-muted-foreground">{org.registrationCount}</td>
              <td className="px-5 py-4 text-muted-foreground">{formatDate(org.createdAt)}</td>
              <td className="px-5 py-4 text-right">
                <Button
                  variant={org.isActive ? "dangerOutline" : "subtle"}
                  size="sm"
                  disabled={pending}
                  onClick={() => startTransition(async () => {
                    await toggleOrganizationActiveAction(org.id);
                  })}
                >
                  {org.isActive ? (
                    <>
                      <ShieldOff className="h-4 w-4" />
                      Deactivate
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      Activate
                    </>
                  )}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
