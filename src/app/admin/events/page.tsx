import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/dashboard/parts";
import { AdminEventsTable } from "@/components/dashboard/admin-events";

export const metadata: Metadata = { title: "All events" };
export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const events = await prisma.event.findMany({
    orderBy: { createdAt: "desc" },
    include: { organization: { select: { name: true } } },
  });

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="All events"
        description="Every event on the platform. Take down events that violate the guidelines."
      />
      <AdminEventsTable
        events={events.map((event) => ({
          id: event.id,
          name: event.name,
          slug: event.slug,
          status: event.status,
          category: event.category,
          eventDate: event.eventDate.toISOString(),
          registrationCount: event.registrationCount,
          organizationName: event.organization.name,
        }))}
      />
    </div>
  );
}
