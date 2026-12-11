"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, destroySession } from "@/lib/auth";
import { signupSchema, loginSchema, formValues, firstIssue } from "@/lib/validation";
import { uploadImage } from "@/lib/cloudinary";

export type AuthState = { error?: string };

export async function signupAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signupSchema.safeParse(formValues(formData));
  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }
  const data = parsed.data;
  const email = data.email.toLowerCase();

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return { error: "An account with this email already exists. Try logging in instead." };
  }
  const existingOrg = await prisma.organization.findUnique({ where: { email } });
  if (existingOrg) {
    return { error: "An organization with this email already exists." };
  }

  const passwordHash = await hashPassword(data.password);

  const logoFile = formData.get("logoFile");
  let logoUrl: string | undefined;
  if (logoFile instanceof File && logoFile.size > 0) {
    try {
      logoUrl = await uploadImage(logoFile, "eventra/logos");
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Logo upload failed, please try again" };
    }
  }

  let userId = "";
  try {
    userId = await prisma.$transaction(async (tx) => {
      const organization = await tx.organization.create({
        data: {
          name: data.organizationName,
          email,
          phone: data.phone,
          logoUrl: logoUrl ?? data.logoUrl ?? null,
          description: data.description ?? null,
        },
      });
      const user = await tx.user.create({
        data: { name: data.name, email, passwordHash },
      });
      await tx.organizationMembership.create({
        data: { userId: user.id, organizationId: organization.id, role: "OWNER" },
      });
      return user.id;
    });
  } catch {
    return { error: "Could not create your account right now. Please try again." };
  }

  await createSession(userId);
  redirect("/dashboard");
}

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse(formValues(formData));
  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }
  const email = parsed.data.email.toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email },
    include: { memberships: { select: { organization: { select: { isActive: true } } }, take: 1 } },
  });
  if (!user || !(await verifyPassword(user.passwordHash, parsed.data.password))) {
    return { error: "Invalid email or password." };
  }
  if (user.role === "ORGANIZER" && user.memberships[0] && !user.memberships[0].organization.isActive) {
    return { error: "This organization has been deactivated by the platform admin." };
  }

  await createSession(user.id);
  redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
