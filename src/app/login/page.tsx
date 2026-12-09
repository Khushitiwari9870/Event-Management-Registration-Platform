import type { Metadata } from "next";
import { LoginForm } from "@/components/auth-login-form";

export const metadata: Metadata = { title: "Log in" };

const ERROR_MESSAGES: Record<string, string> = {
  deactivated: "Your organization has been deactivated by the platform admin.",
  not_organizer: "This account cannot access the organizer dashboard.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return <LoginForm initialError={error ? ERROR_MESSAGES[error] ?? "Please log in to continue." : undefined} />;
}
