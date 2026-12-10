"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getOwnedEvent } from "@/lib/event-access";
import { formFieldSchema, FIELD_TYPES_WITH_OPTIONS } from "@/lib/validation";
import type { ActionState } from "@/lib/action-state";

function parseOptions(formData: FormData) {
  return String(formData.get("optionsText") ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export async function addFieldAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const eventId = String(formData.get("eventId") ?? "");
  const event = await getOwnedEvent(eventId);

  const options = parseOptions(formData);

  const parsed = formFieldSchema.safeParse({
    label: formData.get("label"),
    type: formData.get("type"),
    required: formData.get("required") === "on",
    options,
    placeholder: formData.get("placeholder") ?? undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the field details." };
  }
  const data = parsed.data;
  if (FIELD_TYPES_WITH_OPTIONS.includes(data.type) && data.options.length < 2) {
    return { error: "Dropdown, radio and checkbox fields need at least 2 options." };
  }

  const existingLabel = event.formFields.find(
    (field) => field.label.toLowerCase() === data.label.toLowerCase()
  );
  if (existingLabel) {
    return { error: "A field with this label already exists." };
  }

  await prisma.registrationField.create({
    data: {
      eventId: event.id,
      label: data.label,
      type: data.type,
      required: data.required,
      options: FIELD_TYPES_WITH_OPTIONS.includes(data.type) ? data.options : [],
      placeholder: data.placeholder ?? null,
      position: event.formFields.length,
    },
  });

  revalidatePath(`/dashboard/events/${event.id}/form`);
  revalidatePath(`/event/${event.slug}`);
  return { success: `Field "${data.label}" added to the registration form.` };
}

export async function updateFieldAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const eventId = String(formData.get("eventId") ?? "");
  const fieldId = String(formData.get("fieldId") ?? "");
  const event = await getOwnedEvent(eventId);
  const field = event.formFields.find((item) => item.id === fieldId);
  if (!field) {
    return { error: "Field not found." };
  }

  const options = parseOptions(formData);

  const parsed = formFieldSchema.safeParse({
    label: formData.get("label"),
    type: formData.get("type"),
    required: formData.get("required") === "on",
    options,
    placeholder: formData.get("placeholder") ?? undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the field details." };
  }
  const data = parsed.data;
  if (FIELD_TYPES_WITH_OPTIONS.includes(data.type) && data.options.length < 2) {
    return { error: "Dropdown, radio and checkbox fields need at least 2 options." };
  }
  const duplicate = event.formFields.find(
    (item) => item.id !== fieldId && item.label.toLowerCase() === data.label.toLowerCase()
  );
  if (duplicate) {
    return { error: "A field with this label already exists." };
  }
  if (field.isSystem && (data.type !== field.type || !data.required)) {
    return { error: "Name and email are locked as required fields on every form." };
  }

  await prisma.registrationField.update({
    where: { id: field.id },
    data: {
      label: data.label,
      type: data.type,
      required: data.required,
      options: FIELD_TYPES_WITH_OPTIONS.includes(data.type) ? data.options : [],
      placeholder: data.placeholder ?? null,
    },
  });

  revalidatePath(`/dashboard/events/${event.id}/form`);
  revalidatePath(`/event/${event.slug}`);
  return { success: `Field "${data.label}" updated.` };
}

export async function deleteFieldAction(fieldId: string) {
  const field = await prisma.registrationField.findUnique({
    where: { id: fieldId },
    select: { eventId: true, isSystem: true },
  });
  if (!field) return { error: "Field not found." };
  if (field.isSystem) return { error: "Name and email fields cannot be removed." };

  const event = await getOwnedEvent(field.eventId);
  const remaining = event.formFields
    .filter((item) => item.id !== fieldId)
    .sort((a, b) => a.position - b.position);

  await prisma.$transaction([
    prisma.registrationField.delete({ where: { id: fieldId } }),
    ...remaining.map((item, index) =>
      prisma.registrationField.update({ where: { id: item.id }, data: { position: index } })
    ),
  ]);

  revalidatePath(`/dashboard/events/${event.id}/form`);
  revalidatePath(`/event/${event.slug}`);
  return { success: "Field removed." };
}

export async function moveFieldAction(fieldId: string, direction: "up" | "down") {
  const field = await prisma.registrationField.findUnique({
    where: { id: fieldId },
    select: { eventId: true },
  });
  if (!field) return { error: "Field not found." };

  const event = await getOwnedEvent(field.eventId);
  const fields = [...event.formFields].sort((a, b) => a.position - b.position);
  const index = fields.findIndex((item) => item.id === fieldId);
  if (index === -1) return { error: "Field not found." };

  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (swapWith < 0 || swapWith >= fields.length) {
    return { error: direction === "up" ? "Field is already first." : "Field is already last." };
  }

  const reordered = [...fields];
  [reordered[index], reordered[swapWith]] = [reordered[swapWith], reordered[index]];

  await prisma.$transaction(
    reordered.map((item, position) =>
      prisma.registrationField.update({ where: { id: item.id }, data: { position } })
    )
  );

  revalidatePath(`/dashboard/events/${event.id}/form`);
  revalidatePath(`/event/${event.slug}`);
  return { success: "Field order updated." };
}
