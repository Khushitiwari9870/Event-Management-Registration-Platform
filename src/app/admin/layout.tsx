import type { Metadata } from "next";
import { ShieldAlert, Building2, LayoutDashboard } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "@/actions/auth";
import { DashboardShell } from "@/components/dashboard/shell";

export const metadata: Metadata = { title: "Admin panel" };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <DashboardShell
      user={{
        name: user.name,
        email: user.email,
        primaryName: "Platform Admin",
        logoUrl: null,
      }}
      headerNote={`Admin session, ${user.email}`}
      logoutAction={logoutAction}
      navItems={[
        { href: "/admin", label: "Platform Overview", icon: LayoutDashboard, exact: true },
        { href: "/admin/organizations", label: "Organizations", icon: Building2, exact: true },
        { href: "/admin/events", label: "All Events", icon: ShieldAlert, exact: true },
      ]}
    >
      {children}
    </DashboardShell>
  );
}
