import type { Metadata } from "next";
import { requireOrganization } from "@/lib/auth";
import { logoutAction } from "@/actions/auth";
import { DashboardShell } from "@/components/dashboard/shell";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, organization } = await requireOrganization();
  return (
    <DashboardShell
      user={{
        name: user.name,
        email: user.email,
        primaryName: organization.name,
        logoUrl: organization.logoUrl,
      }}
      headerNote={`Signed in as ${user.name}`}
      logoutAction={logoutAction}
    >
      {children}
    </DashboardShell>
  );
}
