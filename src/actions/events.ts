"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { eventSchema, registrationSettingsSchema, formValues, firstIssue } from "@/lib/validation";
import { defaultLandingConfig } from "@/lib/landing";
import { generateUniqueSlug, getOwnedEvent } from "@/lib/event-access";
import type { ActionState } from "@/lib/action-state";

function parseEventForm(formData: FormData) {
  return eventSchema.safeParse({
    ...formValues(formData),
    isOnline: formData.get("isOnline") === "on",
  });
}

export async function createEventAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { organization } = await requireOrganization();
  const parsed = parseEventForm(formData);
  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }
  const data = parsed.data;
  const slug = await generateUniqueSlug(data.name);

  const event = await prisma.event.create({
    data: {
      organizationId: organization.id,
      name: data.name,
      slug,
      description: data.description,
      category: data.category,
      eventDate: new Date(`${data.eventDate}T00:00:00`),
      startTime: data.startTime,
      endTime: data.endTime,
      isOnline: data.isOnline,
      venue: data.venue ?? null,
      location: data.location ?? null,
      meetingLink: data.meetingLink ?? null,
      organizerName: data.organizerName ?? null,
      contactEmail: data.contactEmail ?? null,
      contactPhone: data.contactPhone ?? null,
      bannerUrl: data.bannerUrl ?? null,
      logoUrl: data.logoUrl ?? null,
      landingConfig: defaultLandingConfig,
      sections: {
        create: {
          type: "ABOUT",
          title: "About the Event",
          content: { text: data.description },
          position: 0,
          isVisible: true,
        },
      },
      formFields: {
        createMany: {
          data: [
            { label: "Full Name", type: "TEXT", required: true, position: 0, isSystem: true, placeholder: "Your full name" },
            { label: "Email", type: "EMAIL", required: true, position: 1, isSystem: true, placeholder: "you@example.com" },
            { label: "Phone", type: "PHONE", required: false, position: 2, isSystem: false, placeholder: "Your phone number" },
          ],
        },
      },
      ticketCategories: {
        create: { name: "General Admission", description: "Standard entry for all participants", capacity: 100 },
      },
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/events");
  redirect(`/dashboard/events/${event.id}`);
}

export async function updateEventAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const eventId = String(formData.get("eventId") ?? "");
  const event = await getOwnedEvent(eventId);
  const parsed = parseEventForm(formData);
  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }
  const data = parsed.data;

  const slugInput = String(formData.get("slug") ?? "").trim();
  let slug = event.slug;
  if (slugInput && slugInput !== event.slug) {
    if (!/^[a-z0-9][a-z0-9-]{2,58}$/.test(slugInput)) {
      return { error: "URL can only contain lowercase letters, numbers and hyphens (3 to 59 characters)." };
    }
    slug = await generateUniqueSlug(slugInput, event.id);
  }

  await prisma.event.update({
    where: { id: event.id },
    data: {
      name: data.name,
      slug,
      description: data.description,
      category: data.category,
      eventDate: new Date(`${data.eventDate}T00:00:00`),
      startTime: data.startTime,
      endTime: data.endTime,
      isOnline: data.isOnline,
      venue: data.venue ?? null,
      location: data.location ?? null,
      meetingLink: data.meetingLink ?? null,
      organizerName: data.organizerName ?? null,
      contactEmail: data.contactEmail ?? null,
      contactPhone: data.contactPhone ?? null,
      bannerUrl: data.bannerUrl ?? null,
      logoUrl: data.logoUrl ?? null,
    },
  });

  // Keep the About section in sync when the description changes, unless the
  // organizer already customized the About text in the landing builder.
  if (data.description !== event.description) {
    const about = event.sections.find((section) => section.type === "ABOUT");
    const aboutContent = (about?.content ?? {}) as { text?: unknown };
    if (about && String(aboutContent.text ?? "") === event.description) {
      await prisma.eventSection.update({
        where: { id: about.id },
        data: { content: { ...aboutContent, text: data.description } },
      });
    }
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/events");
  revalidatePath(`/dashboard/events/${event.id}`);
  revalidatePath(`/event/${slug}`);
  return { success: "Event details saved." };
}

async function setEventStatus(eventId: string, status: "PUBLISHED" | "UNPUBLISHED" | "CANCELLED") {
  const event = await getOwnedEvent(eventId);
  if (status === "PUBLISHED" && event.ticketCategories.length === 0) {
    return { error: "Add at least one ticket category before publishing this event." };
  }
  await prisma.event.update({
    where: { id: event.id },
    data: { status, publishedAt: status === "PUBLISHED" ? new Date() : event.publishedAt },
  });
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/events");
  revalidatePath(`/dashboard/events/${event.id}`);
  revalidatePath(`/event/${event.slug}`);
  return { success: `Event is now ${status.toLowerCase()}.` };
}

export async function publishEventAction(eventId: string) {
  return setEventStatus(eventId, "PUBLISHED");
}

export async function unpublishEventAction(eventId: string) {
  return setEventStatus(eventId, "UNPUBLISHED");
}

export async function cancelEventAction(eventId: string) {
  return setEventStatus(eventId, "CANCELLED");
}

export async function toggleRegistrationsAction(eventId: string) {
  const event = await getOwnedEvent(eventId);
  const next = !event.registrationsOpen;
  await prisma.event.update({
    where: { id: event.id },
    data: { registrationsOpen: next },
  });
  revalidatePath(`/dashboard/events/${event.id}`);
  revalidatePath(`/event/${event.slug}`);
  return { success: next ? "Registrations are open again." : "Registrations are closed." };
}

export async function saveRegistrationSettingsAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const eventId = String(formData.get("eventId") ?? "");
  const event = await getOwnedEvent(eventId);
  const parsed = registrationSettingsSchema.safeParse(formValues(formData));
  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }
  const { registrationStart, registrationEnd, maxCapacity } = parsed.data;
  if (registrationStart && registrationEnd && new Date(registrationStart) >= new Date(registrationEnd)) {
    return { error: "Registration end must be after the registration start." };
  }
  if (maxCapacity > 0 && maxCapacity < event.registrationCount) {
    return { error: `Event limit cannot be below the ${event.registrationCount} registrations already received.` };
  }
  await prisma.event.update({
    where: { id: event.id },
    data: {
      registrationStart: registrationStart ? new Date(registrationStart) : null,
      registrationEnd: registrationEnd ? new Date(registrationEnd) : null,
      maxCapacity,
    },
  });
  revalidatePath(`/dashboard/events/${event.id}`);
  revalidatePath(`/event/${event.slug}`);
  return { success: "Registration settings saved." };
}

export async function deleteEventAction(eventId: string) {
  const event = await getOwnedEvent(eventId);
  try {
    await prisma.event.delete({ where: { id: event.id } });
  } catch {
    return { error: "Could not delete this event. Please try again." };
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/events");
  redirect("/dashboard/events");
}
