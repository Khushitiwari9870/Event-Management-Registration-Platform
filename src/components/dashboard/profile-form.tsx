"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/actions/organization";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormAlert, FormField } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { ImageUpload } from "@/components/ui/image-upload";
import type { ActionState } from "@/lib/action-state";

export function ProfileForm({
  organization,
}: {
  organization: {
    name: string;
    email: string;
    phone: string;
    logoUrl: string | null;
    description: string | null;
  };
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(updateProfileAction, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle>Organization profile</CardTitle>
        <CardDescription>
          This information appears on your public event pages next to your events.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-5">
          {state.error && <FormAlert type="error">{state.error}</FormAlert>}
          {state.success && <FormAlert type="success">{state.success}</FormAlert>}
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Organization name" htmlFor="name" required>
              <Input id="name" name="name" defaultValue={organization.name} required />
            </FormField>
            <FormField label="Email" htmlFor="email" hint="The login email cannot be changed.">
              <Input id="email" value={organization.email} disabled />
            </FormField>
          </div>
          <FormField label="Phone" htmlFor="phone" required>
            <Input id="phone" name="phone" defaultValue={organization.phone} required />
          </FormField>
          <FormField label="About your organization" htmlFor="description">
            <Textarea
              id="description"
              name="description"
              defaultValue={organization.description ?? ""}
              rows={4}
              placeholder="Tell participants who you are and what you organize."
            />
          </FormField>
          <ImageUpload
            name="logoUrl"
            folder="logos"
            label="Organization logo"
            aspect="square"
            defaultValue={organization.logoUrl ?? ""}
          />
          <div className="flex justify-end">
            <SubmitButton>Save profile</SubmitButton>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
