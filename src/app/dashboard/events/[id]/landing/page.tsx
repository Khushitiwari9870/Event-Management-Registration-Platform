import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getOwnedEvent } from "@/lib/event-access";
import { EventNav } from "@/components/dashboard/event-nav";
import { LandingBuilder } from "@/components/builder/landing-builder";
import { parseLandingConfig } from "@/lib/landing";

export const metadata: Metadata = { title: "Landing page builder" };
export const dynamic = "force-dynamic";

export default async function LandingPageBuilderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getOwnedEvent(id);
  const config = parseLandingConfig(event.landingConfig);

  return (
    <div className="mx-auto max-w-5xl">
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
        activeSegment="landing"
        publicUrl={`/event/${event.slug}`}
      />
      <LandingBuilder
        eventId={event.id}
        previewUrl={`/dashboard/events/${event.id}/preview`}
        config={{
          template: config.template,
          primaryColor: config.primaryColor,
          accentColor: config.accentColor,
          fontFamily: config.fontFamily,
          heroTitle: config.heroTitle,
          heroSubtitle: config.heroSubtitle,
          highlights: config.highlights,
          promoVideoUrl: config.promoVideoUrl,
        }}
        sections={event.sections.map((section) => ({
          id: section.id,
          type: section.type,
          title: section.title,
          content: (section.content ?? {}) as Record<string, unknown>,
          isVisible: section.isVisible,
        }))}
      />
    </div>
  );
}
