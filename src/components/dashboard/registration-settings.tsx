"use client";

import { useActionState } from "react";
import { saveRegistrationSettingsAction } from "@/actions/events";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormAlert, FormField } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ActionState } from "@/lib/action-state";
import { toDateTimeInputValue } from "@/lib/utils";
import type { Event } from "@prisma/client";

export function RegistrationSettingsForm({ event }: { event: Event }) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveRegistrationSettingsAction, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registration window and limits</CardTitle>
        <CardDescription>
          Registrations are accepted only inside this window and under these seat limits.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-5">
          <input type="hidden" name="eventId" value={event.id} />
          {state.error && <FormAlert type="error">{state.error}</FormAlert>}
          {state.success && <FormAlert type="success">{state.success}</FormAlert>}
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Registration starts"
              htmlFor="registrationStart"
              hint="Optional. Leave empty to open immediately."
            >
              <Input
                type="datetime-local"
                id="registrationStart"
                name="registrationStart"
                defaultValue={event.registrationStart ? toDateTimeInputValue(event.registrationStart) : ""}
              />
            </FormField>
            <FormField
              label="Registration ends"
              htmlFor="registrationEnd"
              hint="Optional. Deadline for participants."
            >
              <Input
                type="datetime-local"
                id="registrationEnd"
                name="registrationEnd"
                defaultValue={event.registrationEnd ? toDateTimeInputValue(event.registrationEnd) : ""}
              />
            </FormField>
          </div>
          <FormField
            label="Event-wide registration limit"
            htmlFor="maxCapacity"
            hint="Use 0 for no overall limit. Ticket categories have their own limits."
          >
            <Input
              type="number"
              id="maxCapacity"
              name="maxCapacity"
              min={0}
              defaultValue={event.maxCapacity}
            />
          </FormField>
          <div className="flex justify-end">
            <SubmitButton>Save registration settings</SubmitButton>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
