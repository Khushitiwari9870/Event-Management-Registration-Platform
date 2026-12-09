"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getOwnedEvent } from "@/lib/event-access";
import { ticketCategorySchema, formValues, firstIssue } from "@/lib/validation";
import type { ActionState } from "@/lib/action-state";

export async function saveTicketAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const eventId = String(formData.get("eventId") ?? "");
  const ticketId = String(formData.get("ticketId") ?? "");
  const event = await getOwnedEvent(eventId);

  const parsed = ticketCategorySchema.safeParse(formValues(formData));
  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }
  const data = parsed.data;

  if (ticketId) {
    const ticket = event.ticketCategories.find((item) => item.id === ticketId);
    if (!ticket) return { error: "Ticket category not found." };
    if (data.capacity < ticket.bookedCount) {
      return { error: `Capacity cannot be lower than the ${ticket.bookedCount} seats already booked.` };
    }
    await prisma.ticketCategory.update({
      where: { id: ticket.id },
      data: { name: data.name, description: data.description ?? null, capacity: data.capacity },
    });
    revalidatePath(`/dashboard/events/${event.id}`);
    revalidatePath(`/dashboard/events/${event.id}/tickets`);
    revalidatePath(`/event/${event.slug}`);
    return { success: `Ticket "${data.name}" updated.` };
  }

  const duplicate = event.ticketCategories.find((item) => item.name.toLowerCase() === data.name.toLowerCase());
  if (duplicate) return { error: "A ticket category with this name already exists." };

  await prisma.ticketCategory.create({
    data: { eventId: event.id, name: data.name, description: data.description ?? null, capacity: data.capacity },
  });
  revalidatePath(`/dashboard/events/${event.id}`);
  revalidatePath(`/dashboard/events/${event.id}/tickets`);
  revalidatePath(`/event/${event.slug}`);
  return { success: `Ticket "${data.name}" created.` };
}

export async function deleteTicketAction(ticketId: string) {
  const ticket = await prisma.ticketCategory.findUnique({
    where: { id: ticketId },
    select: { eventId: true, bookedCount: true },
  });
  if (!ticket) return { error: "Ticket category not found." };
  if (ticket.bookedCount > 0) {
    return { error: `This category has ${ticket.bookedCount} registrations and cannot be deleted.` };
  }

  const event = await getOwnedEvent(ticket.eventId);
  await prisma.ticketCategory.delete({ where: { id: ticketId } });
  revalidatePath(`/dashboard/events/${event.id}`);
  revalidatePath(`/dashboard/events/${event.id}/tickets`);
  revalidatePath(`/event/${event.slug}`);
  return { success: "Ticket category deleted." };
}
