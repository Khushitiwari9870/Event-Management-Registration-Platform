"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { registerParticipant } from "@/lib/registration";
import { normalizeAnswers } from "@/lib/form-validation";
import { prisma } from "@/lib/prisma";
import type { ActionState } from "@/lib/action-state";

export async function registerForEventAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const slug = String(formData.get("eventSlug") ?? "");
  const ticketCategoryId = String(formData.get("ticketCategoryId") ?? "");
  if (!ticketCategoryId) {
    return { error: "Please select a ticket category." };
  }

  const event = await prisma.event.findUnique({
    where: { slug },
    select: { formFields: { orderBy: { position: "asc" } } },
  });
  if (!event) {
    return { error: "This event could not be found." };
  }

  const answers = normalizeAnswers(event.formFields, formData);
  const result = await registerParticipant({ slug, ticketCategoryId, answers });

  if (!result.ok) {
    return { error: result.error, fieldErrors: result.fieldErrors };
  }

  revalidatePath(`/event/${slug}`);
  redirect(`/event/${slug}/registration/${result.code}`);
}
