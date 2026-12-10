import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { getOwnedEvent } from "@/lib/event-access";
import { EventNav } from "@/components/dashboard/event-nav";
import { TicketsManager } from "@/components/builder/tickets-manager";

export const metadata: Metadata = { title: "Tickets" };
export const dynamic = "force-dynamic";

export default async function TicketsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getOwnedEvent(id);

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        href={`/dashboard/events/${event.id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to event
      </Link>
      <EventNav
        eventId={event.id}
        eventName={event.name}
        status={event.status}
        activeSegment="tickets"
        publicUrl={`/event/${event.slug}`}
      />
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-primary/20 bg-primary-soft px-4 py-3 text-sm text-primary">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Registration window and event-wide seat limit live on the{" "}
          <Link href={`/dashboard/events/${event.id}`} className="font-semibold underline">
            event overview
          </Link>
          . Seats are enforced atomically, so two participants can never grab the last seat at the same time.
        </p>
      </div>
      <TicketsManager
        eventId={event.id}
        tickets={event.ticketCategories.map((ticket) => ({
          id: ticket.id,
          name: ticket.name,
          description: ticket.description,
          capacity: ticket.capacity,
          bookedCount: ticket.bookedCount,
        }))}
      />
    </div>
  );
}
