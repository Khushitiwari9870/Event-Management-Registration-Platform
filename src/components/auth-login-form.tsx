"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type AuthState } from "@/actions/auth";
import { AuthShell } from "@/components/auth-shell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormAlert, FormField } from "@/components/ui/form";

export function LoginForm({ initialError }: { initialError?: string }) {
  const [state, formAction] = useActionState<AuthState, FormData>(loginAction, {
    error: initialError,
  });

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to manage your events and participants."
      footer={
        <>
          New to Eventra?{" "}
          <Link href="/signup" className="font-semibold text-primary hover:underline">
            Create an organization account
          </Link>
        </>
      }
    >
      <form action={formAction} className="space-y-4">
        {state.error && <FormAlert type="error">{state.error}</FormAlert>}
        <FormField label="Email" htmlFor="email" required>
          <Input id="email" name="email" type="email" placeholder="you@organization.com" autoComplete="email" required />
        </FormField>
        <FormField label="Password" htmlFor="password" required>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Your password"
            autoComplete="current-password"
            required
          />
        </FormField>
        <Button type="submit" className="w-full" size="lg">
          Log in
        </Button>
      </form>
    </AuthShell>
  );
}
