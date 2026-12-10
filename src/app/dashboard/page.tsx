import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  History,
  LayoutDashboard,
  Ticket,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { PageHeader, StatCard, EventCardRow } from "@/components/dashboard/parts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const { organization } = await requireOrganization();
  const now = new Date();

  const [events, totalRegistrations, recentRegistrations] = await Promise.all([
    prisma.event.findMany({
      where: { organizationId: organization.id },
      orderBy: { eventDate: "desc" },
      include: { _count: { select: { registrations: true } } },
    }),
    prisma.registration.count({ where: { event: { organizationId: organization.id } } }),
    prisma.registration.findMany({
      where: { event: { organizationId: organization.id } },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        event: { select: { name: true, slug: true } },
        ticketCategory: { select: { name: true } },
      },
    }),
  ]);

  const upcoming = events
    .filter((event) => event.eventDate >= now && event.status !== "CANCELLED")
    .sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime());
  const past = events.filter((event) => event.eventDate < now || event.status === "CANCELLED");
  const active = events.filter((event) => event.status === "PUBLISHED" && event.eventDate >= now);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={`Welcome back, ${organization.name.split(" ")[0]}`}
        description="Here is what is happening with your events."
        actions={
          <Link href="/dashboard/events/new">
            <span className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-hover">
              <CalendarPlus className="h-4 w-4" />
              Create Event
            </span>
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total events" value={events.length} icon={Ticket} />
        <StatCard label="Active events" value={active.length} icon={CheckCircle2} tone="success" hint="Published and upcoming" />
        <StatCard label="Total registrations" value={totalRegistrations} icon={Users} tone="primary" />
        <StatCard label="Upcoming events" value={upcoming.length} icon={CalendarClock} tone="warning" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Upcoming events</CardTitle>
              <CardDescription>Events scheduled from today onwards</CardDescription>
            </div>
            <Link href="/dashboard/events" className="text-sm font-medium text-primary hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcoming.length === 0 ? (
              <EmptyState
                icon={CalendarClock}
                title="No upcoming events"
                description="Create your first event and publish it to start collecting registrations."
                action={
                  <Link href="/dashboard/events/new">
                    <span className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover">
                      Create Event
                    </span>
                  </Link>
                }
              />
            ) : (
              upcoming.slice(0, 4).map((event) => (
                <EventCardRow
                  key={event.id}
                  id={event.id}
                  name={event.name}
                  date={formatDate(event.eventDate)}
                  status={event.status}
                  registrations={event._count.registrations}
                  capacityLabel={event.maxCapacity === 0 ? "No event cap" : `of ${event.maxCapacity} seats`}
                  category={event.category}
                />
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Past events</CardTitle>
              <CardDescription>Completed or cancelled events</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {past.length === 0 ? (
              <EmptyState
                icon={History}
                title="No past events yet"
                description="Once your events finish they will show up here with their final numbers."
              />
            ) : (
              past.slice(0, 4).map((event) => (
                <EventCardRow
                  key={event.id}
                  id={event.id}
                  name={event.name}
                  date={formatDate(event.eventDate)}
                  status={event.status}
                  registrations={event._count.registrations}
                  capacityLabel={event.maxCapacity === 0 ? "No event cap" : `of ${event.maxCapacity} seats`}
                  category={event.category}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Recent registrations</CardTitle>
          <CardDescription>The latest participants across all your events</CardDescription>
        </CardHeader>
        <CardContent>
          {recentRegistrations.length === 0 ? (
            <EmptyState
              icon={LayoutDashboard}
              title="No registrations yet"
              description="Publish an event and share its public link to start receiving registrations."
            />
          ) : (
            <div className="divide-y divide-border">
              {recentRegistrations.map((registration) => (
                <div key={registration.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary">
                      {registration.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{registration.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {registration.event.name} · {registration.ticketCategory.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">{registration.code}</Badge>
                    <span className="text-xs text-muted-foreground">{formatDateTime(registration.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {events.length > 0 && (
        <div className="mt-6 flex justify-center">
          <Link
            href="/dashboard/events"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            Manage all your events
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
