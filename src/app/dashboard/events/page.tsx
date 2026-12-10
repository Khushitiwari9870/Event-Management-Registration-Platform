import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus, PlusCircle, Ticket } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { PageHeader, EventStatusBadge } from "@/components/dashboard/parts";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Events" };
export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const { organization } = await requireOrganization();
  const events = await prisma.event.findMany({
    where: { organizationId: organization.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { registrations: true, ticketCategories: true } },
      registrations: { orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } },
    },
  });

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Your events"
        description="Every event you have created, with live registration numbers."
        actions={
          <Link
            href="/dashboard/events/new"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-hover"
          >
            <CalendarPlus className="h-4 w-4" />
            Create Event
          </Link>
        }
      />

      {events.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No events yet"
          description="Create your first event. It takes about two minutes to set up the basics."
          action={
            <Link
              href="/dashboard/events/new"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover"
            >
              <PlusCircle className="h-4 w-4" />
              Create your first event
            </Link>
          }
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="px-5 py-3.5 font-semibold">Event</th>
                    <th className="px-5 py-3.5 font-semibold">Date</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 font-semibold">Registrations</th>
                    <th className="px-5 py-3.5 font-semibold">Tickets</th>
                    <th className="px-5 py-3.5 text-right font-semibold">Manage</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => (
                    <tr key={event.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                      <td className="px-5 py-4">
                        <Link href={`/dashboard/events/${event.id}`} className="font-semibold hover:text-primary">
                          {event.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          /event/{event.slug} · {event.category}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">{formatDate(event.eventDate)}</td>
                      <td className="px-5 py-4">
                        <EventStatusBadge status={event.status} />
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-semibold">{event._count.registrations}</span>
                        <span className="text-muted-foreground">
                          {" "}
                          / {event.maxCapacity === 0 ? "no cap" : event.maxCapacity}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant="outline">{event._count.ticketCategories} categories</Badge>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/dashboard/events/${event.id}`}
                          className="font-medium text-primary hover:underline"
                        >
                          Open
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
