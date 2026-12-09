"use server";

import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { profileSchema, formValues, firstIssue } from "@/lib/validation";
import type { ActionState } from "@/lib/action-state";

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { organization } = await requireOrganization();
  const parsed = profileSchema.safeParse(formValues(formData));
  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }
  await prisma.organization.update({
    where: { id: organization.id },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone,
      description: parsed.data.description ?? null,
      logoUrl: parsed.data.logoUrl ?? null,
    },
  });
  return { success: "Organization profile updated." };
}
