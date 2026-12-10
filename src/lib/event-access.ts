import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { requireOrganization } from "./auth";
import { slugify } from "./utils";

export async function getOwnedEvent(eventId: string) {
  const { organization } = await requireOrganization();
  const event = await prisma.event.findFirst({
    where: { id: eventId, organizationId: organization.id },
    include: {
      sections: { orderBy: { position: "asc" } },
      formFields: { orderBy: { position: "asc" } },
      ticketCategories: { orderBy: { createdAt: "asc" } },
      organization: { select: { name: true, logoUrl: true } },
    },
  });
  if (!event) redirect("/dashboard/events");
  return event;
}

export async function getOrganizationEvent(eventId: string) {
  const { organization } = await requireOrganization();
  const event = await prisma.event.findFirst({
    where: { id: eventId, organizationId: organization.id },
    select: { id: true, status: true },
  });
  return event;
}

export async function generateUniqueSlug(name: string, currentEventId?: string) {
  const base = slugify(name) || "event";
  let candidate = base;
  let suffix = 2;
  while (true) {
    const existing = await prisma.event.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || existing.id === currentEventId) return candidate;
    candidate = `${base}-${suffix}`;
    suffix++;
  }
}

export async function requireActiveOrganization() {
  const { organization } = await requireOrganization();
  return organization;
}
