import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getOwnedEvent } from "@/lib/event-access";
import { EventNav } from "@/components/dashboard/event-nav";
import { PageHeader } from "@/components/dashboard/parts";
import { EventForm } from "@/components/builder/event-form";

export const metadata: Metadata = { title: "Edit event" };
export const dynamic = "force-dynamic";

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getOwnedEvent(id);

  return (
    <div className="mx-auto max-w-3xl">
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
        activeSegment="edit"
        publicUrl={`/event/${event.slug}`}
      />
      <PageHeader title="Edit event details" description="Update the basics. The landing page, form and tickets have their own tabs." />
      <EventForm event={event} />
    </div>
  );
}
