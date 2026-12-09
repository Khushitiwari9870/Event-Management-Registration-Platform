"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signupAction, type AuthState } from "@/actions/auth";
import { AuthShell } from "@/components/auth-shell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FormAlert, FormField } from "@/components/ui/form";
import { ImageUpload } from "@/components/ui/image-upload";

export function SignupForm() {
  const [state, formAction] = useActionState<AuthState, FormData>(signupAction, {});

  return (
    <AuthShell
      title="Create your organization"
      subtitle="Sign up to start publishing events in minutes. Free forever."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form action={formAction} className="space-y-4">
        {state.error && <FormAlert type="error">{state.error}</FormAlert>}
        <FormField label="Organization name" htmlFor="organizationName" required>
          <Input id="organizationName" name="organizationName" placeholder="e.g. TechClub, IIT Delhi" required />
        </FormField>
        <FormField label="Your name" htmlFor="name" required hint="The person managing this account">
          <Input id="name" name="name" placeholder="e.g. Khushi Tiwari" required />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Email" htmlFor="email" required>
            <Input id="email" name="email" type="email" placeholder="org@email.com" autoComplete="email" required />
          </FormField>
          <FormField label="Phone" htmlFor="phone" required>
            <Input id="phone" name="phone" placeholder="+91 98765 43210" required />
          </FormField>
        </div>
        <FormField
          label="Password"
          htmlFor="password"
          required
          hint="At least 8 characters with a letter and a number"
        >
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Create a password"
            autoComplete="new-password"
            required
          />
        </FormField>
        <FormField label="About your organization" htmlFor="description">
          <Textarea
            id="description"
            name="description"
            placeholder="What kind of events do you organize?"
            rows={3}
          />
        </FormField>
        <ImageUpload name="logoUrl" folder="logos" label="Organization logo" aspect="square" />
        <Button type="submit" className="w-full" size="lg">
          Create account
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          By creating an account you agree to use Eventra responsibly for your events.
        </p>
      </form>
    </AuthShell>
  );
}
