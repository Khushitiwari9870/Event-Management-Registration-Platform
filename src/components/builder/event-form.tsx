"use client";

import { useActionState, useState } from "react";
import { createEventAction, updateEventAction } from "@/actions/events";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormAlert, FormField } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { ImageUpload } from "@/components/ui/image-upload";
import { SubmitButton } from "@/components/ui/submit-button";
import { EVENT_CATEGORIES } from "@/lib/validation";
import type { ActionState } from "@/lib/action-state";
import { toDateInputValue } from "@/lib/utils";
import type { Event } from "@prisma/client";

export function EventForm({ event }: { event?: Event }) {
  const isEdit = Boolean(event);
  const [state, formAction] = useActionState<ActionState, FormData>(
    isEdit ? updateEventAction : createEventAction,
    {}
  );
  const [isOnline, setIsOnline] = useState(event?.isOnline ?? false);

  return (
    <form action={formAction} className="space-y-6">
      {isEdit && <input type="hidden" name="eventId" value={event!.id} />}
      {state.error && <FormAlert type="error">{state.error}</FormAlert>}
      {state.success && <FormAlert type="success">{state.success}</FormAlert>}

      <Card>
        <CardHeader>
          <CardTitle>Basics</CardTitle>
          <CardDescription>The core information participants see first.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <FormField label="Event name" htmlFor="name" required className="sm:col-span-2">
            <Input
              id="name"
              name="name"
              defaultValue={event?.name}
              placeholder="e.g. Campus TechFest 2027"
              required
            />
          </FormField>
          <FormField label="Category" htmlFor="category" required>
            <Select id="category" name="category" defaultValue={event?.category ?? "Technology"} required>
              {EVENT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </FormField>
          {isEdit && (
            <FormField
              label="Public URL"
              htmlFor="slug"
              hint={`yourapp.com/event/${event?.slug}`}
            >
              <Input id="slug" name="slug" defaultValue={event?.slug} placeholder="campus-techfest-2027" />
            </FormField>
          )}
          <FormField
            label="Description"
            htmlFor="description"
            required
            hint="At least 20 characters. This also seeds the About section."
            className="sm:col-span-2"
          >
            <Textarea
              id="description"
              name="description"
              defaultValue={event?.description}
              placeholder="What is this event about, who should attend and why?"
              rows={5}
              required
            />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Date and time</CardTitle>
          <CardDescription>When the event takes place.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-3">
          <FormField label="Date" htmlFor="eventDate" required>
            <Input
              type="date"
              id="eventDate"
              name="eventDate"
              defaultValue={event ? toDateInputValue(event.eventDate) : undefined}
              required
            />
          </FormField>
          <FormField label="Start time" htmlFor="startTime" required>
            <Input type="time" id="startTime" name="startTime" defaultValue={event?.startTime ?? "09:00"} required />
          </FormField>
          <FormField label="End time" htmlFor="endTime" required>
            <Input type="time" id="endTime" name="endTime" defaultValue={event?.endTime ?? "17:00"} required />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Venue</CardTitle>
          <CardDescription>Where participants will join you.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-4 py-3">
            <div>
              <p className="text-sm font-medium">This is an online event</p>
              <p className="text-xs text-muted-foreground">
                {isOnline ? "Share a meeting link instead of a venue." : "Add a physical venue and location."}
              </p>
            </div>
            <Switch
              name="isOnline"
              checked={isOnline}
              onChange={(e) => setIsOnline(e.target.checked)}
            />
          </div>
          {isOnline ? (
            <FormField label="Meeting link" htmlFor="meetingLink" required>
              <Input
                id="meetingLink"
                name="meetingLink"
                defaultValue={event?.meetingLink ?? ""}
                placeholder="https://meet.google.com/..."
              />
            </FormField>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Venue" htmlFor="venue" required={!isOnline}>
                <Input
                  id="venue"
                  name="venue"
                  defaultValue={event?.venue ?? ""}
                  placeholder="e.g. Main Auditorium, Block C"
                />
              </FormField>
              <FormField label="Location" htmlFor="location">
                <Input
                  id="location"
                  name="location"
                  defaultValue={event?.location ?? ""}
                  placeholder="e.g. Delhi, India"
                />
              </FormField>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Organizer and contact</CardTitle>
          <CardDescription>Shown to participants who have questions.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-3">
          <FormField label="Organizer name" htmlFor="organizerName">
            <Input id="organizerName" name="organizerName" defaultValue={event?.organizerName ?? ""} placeholder="Team name or person" />
          </FormField>
          <FormField label="Contact email" htmlFor="contactEmail">
            <Input type="email" id="contactEmail" name="contactEmail" defaultValue={event?.contactEmail ?? ""} placeholder="events@org.com" />
          </FormField>
          <FormField label="Contact phone" htmlFor="contactPhone">
            <Input id="contactPhone" name="contactPhone" defaultValue={event?.contactPhone ?? ""} placeholder="+91 98765 43210" />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Event media</CardTitle>
          <CardDescription>A banner and logo make the landing page look complete.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <ImageUpload
            name="bannerUrl"
            folder="banners"
            label="Event banner (wide, 3:1)"
            aspect="wide"
            defaultValue={event?.bannerUrl ?? ""}
          />
          <ImageUpload
            name="logoUrl"
            folder="events"
            label="Event logo (square)"
            aspect="square"
            defaultValue={event?.logoUrl ?? ""}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <SubmitButton size="lg">{isEdit ? "Save changes" : "Create event"}</SubmitButton>
      </div>
    </form>
  );
}
