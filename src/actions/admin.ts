"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import type { ActionState } from "@/lib/action-state";

export async function toggleOrganizationActiveAction(organizationId: string): Promise<ActionState> {
  await requireAdmin();
  const organization = await prisma.organization.findUnique({ where: { id: organizationId } });
  if (!organization) return { error: "Organization not found." };

  await prisma.organization.update({
    where: { id: organizationId },
    data: { isActive: !organization.isActive },
  });
  revalidatePath("/admin/organizations");
  return {
    success: organization.isActive
      ? `${organization.name} has been deactivated.`
      : `${organization.name} has been activated.`,
  };
}

export async function adminUnpublishEventAction(eventId: string): Promise<ActionState> {
  await requireAdmin();
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) return { error: "Event not found." };

  await prisma.event.update({
    where: { id: eventId },
    data: { status: "CANCELLED" },
  });
  revalidatePath("/admin/events");
  revalidatePath(`/event/${event.slug}`);
  return { success: `"${event.name}" has been taken down.` };
}
