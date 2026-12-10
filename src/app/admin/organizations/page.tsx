import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/dashboard/parts";
import { AdminOrganizationsTable } from "@/components/dashboard/admin-organizations";

export const metadata: Metadata = { title: "Organizations" };
export const dynamic = "force-dynamic";

export default async function AdminOrganizationsPage() {
  const organizations = await prisma.organization.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      events: { select: { registrationCount: true } },
      _count: { select: { events: true } },
    },
  });

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Organizations"
        description="Activate or deactivate organizations. Deactivated organizers cannot log in or manage events."
      />
      <AdminOrganizationsTable
        organizations={organizations.map((org) => ({
          id: org.id,
          name: org.name,
          email: org.email,
          phone: org.phone,
          isActive: org.isActive,
          createdAt: org.createdAt.toISOString(),
          eventCount: org._count.events,
          registrationCount: org.events.reduce((sum, event) => sum + event.registrationCount, 0),
        }))}
      />
    </div>
  );
}
