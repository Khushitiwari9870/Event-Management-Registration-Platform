import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "crypto";
import { prisma } from "./prisma";

const SESSION_COOKIE = "eventra_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "ORGANIZER" | "ADMIN";
  organization: {
    id: string;
    name: string;
    email: string;
    phone: string;
    logoUrl: string | null;
    description: string | null;
    isActive: boolean;
  } | null;
};

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await prisma.session.create({ data: { token, userId, expiresAt } });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    path: "/",
  });
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { token },
    include: {
      user: {
        include: {
          memberships: { include: { organization: true }, take: 1 },
        },
      },
    },
  });
  if (!session || session.expiresAt < new Date()) return null;

  const membership = session.user.memberships[0];
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: session.user.role,
    organization: membership
      ? {
          id: membership.organization.id,
          name: membership.organization.name,
          email: membership.organization.email,
          phone: membership.organization.phone,
          logoUrl: membership.organization.logoUrl,
          description: membership.organization.description,
          isActive: membership.organization.isActive,
        }
      : null,
  };
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireOrganization() {
  const user = await requireUser();
  if (user.role === "ADMIN" || !user.organization) redirect("/login?error=not_organizer");
  if (!user.organization.isActive) redirect("/login?error=deactivated");
  return { user, organization: user.organization };
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/dashboard");
  return user;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { token } });
  }
  cookieStore.delete(SESSION_COOKIE);
}
