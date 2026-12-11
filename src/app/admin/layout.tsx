import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "@/actions/auth";
import { DashboardShell } from "@/components/dashboard/shell";

export const metadata: Metadata = { title: "Admin panel" };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <DashboardShell
      variant="admin"
      user={{
        name: user.name,
        email: user.email,
        primaryName: "Platform Admin",
        logoUrl: null,
      }}
      headerNote={`Admin session, ${user.email}`}
      logoutAction={logoutAction}
    >
      {children}
    </DashboardShell>
  );
}
