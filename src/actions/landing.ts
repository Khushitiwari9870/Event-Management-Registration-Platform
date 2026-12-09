"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getOwnedEvent } from "@/lib/event-access";
import {
  SECTION_TYPES,
  defaultSectionContent,
  defaultSectionTitle,
  sectionContentSchemas,
  type SectionType,
} from "@/lib/landing";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";

const landingConfigSchema = z.object({
  template: z.enum(["classic", "split"]),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  fontFamily: z.enum(["inter", "poppins", "playfair"]),
  heroTitle: z.string().trim().max(120).optional(),
  heroSubtitle: z.string().trim().max(240).optional(),
  promoVideoUrl: z.string().trim().max(300).optional(),
});

export async function saveLandingConfigAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const eventId = String(formData.get("eventId") ?? "");
  const event = await getOwnedEvent(eventId);

  const parsed = landingConfigSchema.safeParse({
    template: formData.get("template"),
    primaryColor: formData.get("primaryColor"),
    accentColor: formData.get("accentColor"),
    fontFamily: formData.get("fontFamily"),
    heroTitle: formData.get("heroTitle") ?? undefined,
    heroSubtitle: formData.get("heroSubtitle") ?? undefined,
    promoVideoUrl: formData.get("promoVideoUrl") ?? undefined,
  });
  if (!parsed.success) {
    return { error: "Check the appearance settings and try again." };
  }

  const highlights = formData
    .getAll("highlights")
    .map((value) => String(value).trim())
    .filter((value) => value.length > 0)
    .slice(0, 8);

  await prisma.event.update({
    where: { id: event.id },
    data: {
      landingConfig: {
        template: parsed.data.template,
        primaryColor: parsed.data.primaryColor,
        accentColor: parsed.data.accentColor,
        fontFamily: parsed.data.fontFamily,
        heroTitle: parsed.data.heroTitle?.trim() || null,
        heroSubtitle: parsed.data.heroSubtitle?.trim() || null,
        highlights,
        promoVideoUrl: parsed.data.promoVideoUrl?.trim() || null,
      },
    },
  });

  revalidatePath(`/dashboard/events/${event.id}/landing`);
  revalidatePath(`/dashboard/events/${event.id}/preview`);
  revalidatePath(`/event/${event.slug}`);
  return { success: "Landing page settings saved." };
}

export async function addSectionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const eventId = String(formData.get("eventId") ?? "");
  const typeInput = String(formData.get("type") ?? "");
  const event = await getOwnedEvent(eventId);

  if (!SECTION_TYPES.includes(typeInput as SectionType)) {
    return { error: "Unknown section type." };
  }
  const type = typeInput as SectionType;
  const existing = event.sections.filter((section) => section.type === type);
  const title = existing.length > 0 ? `${defaultSectionTitle(type)} ${existing.length + 1}` : defaultSectionTitle(type);

  await prisma.eventSection.create({
    data: {
      eventId: event.id,
      type,
      title,
      content: defaultSectionContent(type),
      position: event.sections.length,
      isVisible: false,
    },
  });

  revalidatePath(`/dashboard/events/${event.id}/landing`);
  return { success: `${defaultSectionTitle(type)} section added. Edit it below, then make it visible.` };
}

export async function updateSectionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const eventId = String(formData.get("eventId") ?? "");
  const sectionId = String(formData.get("sectionId") ?? "");
  const event = await getOwnedEvent(eventId);
  const section = event.sections.find((item) => item.id === sectionId);
  if (!section) {
    return { error: "Section not found." };
  }

  const title = String(formData.get("title") ?? "").trim();
  if (title.length < 2 || title.length > 80) {
    return { error: "Section title must be between 2 and 80 characters." };
  }

  let content: unknown;
  try {
    const raw = JSON.parse(String(formData.get("content") ?? "{}"));
    const schema = sectionContentSchemas[section.type as SectionType];
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Check the section content." };
    }
    content = parsed.data;
  } catch {
    return { error: "Section content could not be read." };
  }

  await prisma.eventSection.update({
    where: { id: section.id },
    data: { title, content: content as object },
  });

  revalidatePath(`/dashboard/events/${event.id}/landing`);
  revalidatePath(`/dashboard/events/${event.id}/preview`);
  revalidatePath(`/event/${event.slug}`);
  return { success: "Section saved." };
}

export async function toggleSectionVisibilityAction(sectionId: string) {
  const eventId = String((await findSectionEventId(sectionId))?.eventId ?? "");
  const event = await getOwnedEvent(eventId);
  const section = event.sections.find((item) => item.id === sectionId);
  if (!section) return { error: "Section not found." };
  await prisma.eventSection.update({
    where: { id: section.id },
    data: { isVisible: !section.isVisible },
  });
  revalidatePath(`/dashboard/events/${event.id}/landing`);
  revalidatePath(`/event/${event.slug}`);
  return { success: section.isVisible ? "Section hidden from the public page." : "Section is now visible." };
}

export async function deleteSectionAction(sectionId: string) {
  const found = await findSectionEventId(sectionId);
  if (!found) return { error: "Section not found." };
  const event = await getOwnedEvent(found.eventId);
  const remaining = event.sections
    .filter((section) => section.id !== sectionId)
    .sort((a, b) => a.position - b.position);

  await prisma.$transaction([
    prisma.eventSection.delete({ where: { id: sectionId } }),
    ...remaining.map((section, index) =>
      prisma.eventSection.update({ where: { id: section.id }, data: { position: index } })
    ),
  ]);

  revalidatePath(`/dashboard/events/${event.id}/landing`);
  revalidatePath(`/event/${event.slug}`);
  return { success: "Section removed." };
}

export async function moveSectionAction(sectionId: string, direction: "up" | "down") {
  const found = await findSectionEventId(sectionId);
  if (!found) return { error: "Section not found." };
  const event = await getOwnedEvent(found.eventId);
  const sections = [...event.sections].sort((a, b) => a.position - b.position);
  const index = sections.findIndex((section) => section.id === sectionId);
  if (index === -1) return { error: "Section not found." };

  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (swapWith < 0 || swapWith >= sections.length) {
    return { error: direction === "up" ? "Section is already at the top." : "Section is already at the bottom." };
  }

  const reordered = [...sections];
  [reordered[index], reordered[swapWith]] = [reordered[swapWith], reordered[index]];

  await prisma.$transaction(
    reordered.map((section, position) =>
      prisma.eventSection.update({ where: { id: section.id }, data: { position } })
    )
  );

  revalidatePath(`/dashboard/events/${event.id}/landing`);
  revalidatePath(`/event/${event.slug}`);
  return { success: "Section order updated." };
}

async function findSectionEventId(sectionId: string) {
  return prisma.eventSection.findUnique({ where: { id: sectionId }, select: { eventId: true } });
}
