import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CalendarRange } from "lucide-react";
import { getPublicEvent } from "@/lib/registration";
import { parseLandingConfig } from "@/lib/landing";
import { EventLandingView } from "@/components/landing/event-landing";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const event = await getPublicEvent(slug);
  if (!event) return { title: "Event not found" };
  return {
    title: event.name,
    description: truncateDescription(event.description),
  };
}

function truncateDescription(description: string, limit = 300): string {
  if (description.length <= limit) return description;
  const slice = description.slice(0, limit);
  const lastSpace = slice.lastIndexOf(" ");
  return `${slice.slice(0, lastSpace > 0 ? lastSpace : limit).trimEnd()}…`;
}

export default async function PublicEventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getPublicEvent(slug);

  if (!event || event.status === "DRAFT") {
    notFound();
  }

  if (event.status === "UNPUBLISHED" || event.status === "CANCELLED") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-200">
          <CalendarRange className="h-7 w-7 text-slate-500" />
        </div>
        <h1 className="mt-6 text-2xl font-bold text-slate-900">This event is no longer available</h1>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          The organizer has cancelled or unpublished this event. Please contact them directly if you have questions.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-10 items-center rounded-lg bg-[#4f46e5] px-5 text-sm font-semibold text-white"
        >
          Explore Eventra
        </Link>
      </div>
    );
  }

  const config = parseLandingConfig(event.landingConfig);

  return (
    <EventLandingView
      event={event}
      config={config}
      sections={event.sections.map((section) => ({
        id: section.id,
        type: section.type,
        title: section.title,
        content: section.content,
        isVisible: section.isVisible,
      }))}
      fields={event.formFields}
      tickets={event.ticketCategories}
      organization={{ name: event.organization.name, logoUrl: event.organization.logoUrl }}
      mode="public"
    />
  );
}
