import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getOwnedEvent } from "@/lib/event-access";
import { EventNav } from "@/components/dashboard/event-nav";
import { FormBuilder } from "@/components/builder/form-builder";

export const metadata: Metadata = { title: "Registration form builder" };
export const dynamic = "force-dynamic";

export default async function FormBuilderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getOwnedEvent(id);

  return (
    <div className="mx-auto max-w-6xl">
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
        activeSegment="form"
        publicUrl={`/event/${event.slug}`}
      />
      <FormBuilder
        eventId={event.id}
        fields={event.formFields.map((field) => ({
          id: field.id,
          label: field.label,
          type: field.type,
          required: field.required,
          options: field.options,
          placeholder: field.placeholder,
          isSystem: field.isSystem,
        }))}
      />
    </div>
  );
}
