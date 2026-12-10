import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, LayoutTemplate, ListChecks, Ticket, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getOwnedEvent } from "@/lib/event-access";
import { EventNav } from "@/components/dashboard/event-nav";
import { EventActions } from "@/components/dashboard/event-actions";
import { StatCard } from "@/components/dashboard/parts";
import { RegistrationSettingsForm } from "@/components/dashboard/registration-settings";
import { ParticipantsTable, type ParticipantRow } from "@/components/dashboard/participants-table";
import { RegistrationsChart } from "@/components/dashboard/registrations-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatTime } from "@/lib/utils";
import {
  publishEventAction,
  unpublishEventAction,
  cancelEventAction,
  toggleRegistrationsAction,
  deleteEventAction,
} from "@/actions/events";

export const metadata: Metadata = { title: "Event dashboard" };
export const dynamic = "force-dynamic";

export default async function EventOverviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string; ticket?: string; date?: string }>;
}) {
  const { id } = await params;
  const { q = "", ticket = "", date = "" } = await searchParams;
  const event = await getOwnedEvent(id);

  const registrations = await prisma.registration.findMany({
    where: { eventId: event.id },
    orderBy: { createdAt: "desc" },
    include: {
      ticketCategory: { select: { name: true } },
      answers: { include: { field: { select: { label: true, position: true, type: true, isSystem: true } } } },
    },
  });

  const search = q.trim().toLowerCase();
  const filtered = registrations.filter((registration) => {
    const matchesSearch =
      search.length === 0 ||
      registration.name.toLowerCase().includes(search) ||
      registration.email.toLowerCase().includes(search) ||
      (registration.phone ?? "").toLowerCase().includes(search);
    const matchesTicket = !ticket || registration.ticketCategoryId === ticket;
    const matchesDate =
      !date || new Date(registration.createdAt).toISOString().slice(0, 10) === date;
    return matchesSearch && matchesTicket && matchesDate;
  });

  const participants: ParticipantRow[] = filtered.map((registration) => ({
    id: registration.id,
    code: registration.code,
    name: registration.name,
    email: registration.email,
    phone: registration.phone,
    createdAt: registration.createdAt.toISOString(),
    ticketName: registration.ticketCategory.name,
    answers: [...registration.answers]
      .sort((a, b) => a.field.position - b.field.position)
      .filter((answer) => answer.field.type !== "TEXT" && answer.field.type !== "EMAIL")
      .map((answer) => ({ label: answer.field.label, value: answer.value })),
  }));

  const perDay = new Map<string, number>();
  for (const registration of registrations) {
    const key = registration.createdAt.toISOString().slice(0, 10);
    perDay.set(key, (perDay.get(key) ?? 0) + 1);
  }
  const chartData = [...perDay.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([day, count]) => ({
      date: new Date(day).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      count,
    }));

  const totalSeats = event.ticketCategories.reduce((sum, item) => sum + item.capacity, 0);
  const totalBooked = event.ticketCategories.reduce((sum, item) => sum + item.bookedCount, 0);
  const remaining = event.maxCapacity === 0 ? totalSeats - totalBooked : Math.min(totalSeats - totalBooked, event.maxCapacity - event.registrationCount);

  return (
    <div className="mx-auto max-w-6xl">
      <Link
        href="/dashboard/events"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        All events
      </Link>

      <EventNav
        eventId={event.id}
        eventName={event.name}
        status={event.status}
        activeSegment=""
        publicUrl={`/event/${event.slug}`}
      />

      <div className="space-y-4">
        <EventActions
          status={event.status}
          registrationsOpen={event.registrationsOpen}
          publishAction={publishEventAction.bind(null, event.id)}
          unpublishAction={unpublishEventAction.bind(null, event.id)}
          cancelAction={cancelEventAction.bind(null, event.id)}
          toggleRegistrationsAction={toggleRegistrationsAction.bind(null, event.id)}
          deleteAction={deleteEventAction.bind(null, event.id)}
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total registrations" value={event.registrationCount} icon={Users} tone="primary" />
          <StatCard label="Seats remaining" value={remaining} icon={Ticket} tone="success" hint={event.maxCapacity === 0 ? "No event-wide cap" : `of ${event.maxCapacity} event seats`} />
          <StatCard label="Ticket categories" value={event.ticketCategories.length} icon={ListChecks} />
          <StatCard
            label="Event date"
            value={formatDate(event.eventDate)}
            icon={LayoutTemplate}
            hint={`${formatTime(event.startTime)} to ${formatTime(event.endTime)}`}
          />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Registrations by ticket category</CardTitle>
            <CardDescription>How each category is filling up</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {event.ticketCategories.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No ticket categories yet.{" "}
                <Link href={`/dashboard/events/${event.id}/tickets`} className="font-medium text-primary hover:underline">
                  Add one
                </Link>{" "}
                so participants can register.
              </p>
            )}
            {event.ticketCategories.map((categoryItem) => {
              const categoryRemaining = Math.max(0, categoryItem.capacity - categoryItem.bookedCount);
              const percent = Math.min(100, Math.round((categoryItem.bookedCount / categoryItem.capacity) * 100));
              return (
                <div key={categoryItem.id}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium">{categoryItem.name}</span>
                    <span className="text-muted-foreground">
                      {categoryItem.bookedCount} / {categoryItem.capacity} booked · {categoryRemaining} left
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Registrations over time</CardTitle>
            <CardDescription>Daily registration counts</CardDescription>
          </CardHeader>
          <CardContent>
            <RegistrationsChart data={chartData} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <RegistrationSettingsForm event={event} />
      </div>

      <div className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Participants</CardTitle>
            <CardDescription>
              {filtered.length} shown{filtered.length !== registrations.length ? ` of ${registrations.length} total` : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ParticipantsTable
              participants={participants}
              ticketCategories={event.ticketCategories.map((item) => ({ id: item.id, name: item.name }))}
              filters={{ q, ticket, date }}
              exportUrl={`/dashboard/events/${event.id}/participants/export`}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
