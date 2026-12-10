import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/parts";
import { EventForm } from "@/components/builder/event-form";

export const metadata: Metadata = { title: "Create Event" };

export default function NewEventPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Create a new event"
        description="Fill in the details below. You can design the landing page, form and tickets right after."
      />
      <EventForm />
    </div>
  );
}
