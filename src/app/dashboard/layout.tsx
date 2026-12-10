import type { Metadata } from "next";
import { CalendarPlus, LayoutDashboard, Ticket, UserRound } from "lucide-react";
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
      navItems={[
        { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
        { href: "/dashboard/events", label: "Events", icon: Ticket },
        { href: "/dashboard/events/new", label: "Create Event", icon: CalendarPlus, exact: true },
        { href: "/dashboard/profile", label: "Organization Profile", icon: UserRound, exact: true },
      ]}
    >
      {children}
    </DashboardShell>
  );
}
