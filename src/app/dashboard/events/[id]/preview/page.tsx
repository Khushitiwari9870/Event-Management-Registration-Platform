import type { Metadata } from "next";
import { getOwnedEvent } from "@/lib/event-access";
import { parseLandingConfig } from "@/lib/landing";
import { EventLandingView } from "@/components/landing/event-landing";

export const metadata: Metadata = { title: "Landing page preview" };
export const dynamic = "force-dynamic";

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getOwnedEvent(id);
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
      organization={{ name: event.organization.name, logoUrl: null }}
      mode="preview"
    />
  );
}
