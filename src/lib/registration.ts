import { Prisma, type Event, type TicketCategory } from "@prisma/client";
import { prisma } from "./prisma";
import { generateCode, formatDateTime, formatTime } from "./utils";
import { buildFormSchema } from "./form-validation";
import { sendRegistrationEmail } from "./email";

export type RegistrationOutcome =
  | { ok: true; code: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export function getRegistrationStatus(event: Event, now = new Date()) {
  if (event.status !== "PUBLISHED") {
    return { open: false, reason: "This event page is not accepting registrations right now." };
  }
  if (!event.registrationsOpen) {
    return { open: false, reason: "The organizer has closed registrations for this event." };
  }
  if (event.registrationStart && now < event.registrationStart) {
    return { open: false, reason: `Registrations open on ${formatDateTime(event.registrationStart)}.` };
  }
  if (event.registrationEnd && now > event.registrationEnd) {
    return { open: false, reason: "The registration deadline for this event has passed." };
  }
  return { open: true, reason: "" };
}

export function remainingSeats(ticket: TicketCategory, event: Event) {
  const ticketRemaining = Math.max(0, ticket.capacity - ticket.bookedCount);
  const eventRemaining =
    event.maxCapacity === 0 ? Number.MAX_SAFE_INTEGER : Math.max(0, event.maxCapacity - event.registrationCount);
  return Math.min(ticketRemaining, eventRemaining);
}

export async function registerParticipant(input: {
  slug: string;
  ticketCategoryId: string;
  answers: Record<string, string | string[]>;
}): Promise<RegistrationOutcome> {
  const event = await prisma.event.findUnique({
    where: { slug: input.slug },
    include: { formFields: { orderBy: { position: "asc" } }, ticketCategories: true, organization: true },
  });

  if (!event || event.status !== "PUBLISHED") {
    return { ok: false, error: "This event is not available for registration." };
  }

  const status = getRegistrationStatus(event);
  if (!status.open) {
    return { ok: false, error: status.reason };
  }

  const ticket = event.ticketCategories.find((category) => category.id === input.ticketCategoryId);
  if (!ticket || ticket.eventId !== event.id) {
    return { ok: false, error: "Select a valid ticket category." };
  }
  if (remainingSeats(ticket, event) <= 0) {
    return { ok: false, error: `All seats in ${ticket.name} are taken. Please pick another category.` };
  }

  const formSchema = buildFormSchema(event.formFields);
  const parsed = formSchema.safeParse(input.answers);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "Please fix the highlighted fields and try again.", fieldErrors };
  }

  const answerValues = parsed.data as Record<string, string | string[]>;
  const nameField = event.formFields.find((field) => field.isSystem && field.type === "TEXT");
  const emailField = event.formFields.find((field) => field.isSystem && field.type === "EMAIL");
  const phoneField = event.formFields.find((field) => field.type === "PHONE");

  const name = nameField ? String(answerValues[nameField.id] ?? "").trim() : "";
  const email = emailField ? String(answerValues[emailField.id] ?? "").trim().toLowerCase() : "";
  const phone = phoneField ? String(answerValues[phoneField.id] ?? "").trim() : null;

  if (!name || !email) {
    return { ok: false, error: "Name and email are required." };
  }

  let code = "";
  try {
    code = await prisma.$transaction(async (tx) => {
      const ticketUpdated = await tx.$executeRaw`
        UPDATE "TicketCategory"
        SET "bookedCount" = "bookedCount" + 1
        WHERE "id" = ${ticket.id} AND "bookedCount" < "capacity"`;

      if (ticketUpdated === 0) {
        throw new RegistrationUnavailableError(`All seats in ${ticket.name} were just taken. Please pick another category.`);
      }

      const eventUpdated = await tx.$executeRaw`
        UPDATE "Event"
        SET "registrationCount" = "registrationCount" + 1
        WHERE "id" = ${event.id} AND ("maxCapacity" = 0 OR "registrationCount" < "maxCapacity")`;

      if (eventUpdated === 0) {
        throw new RegistrationUnavailableError("The event just reached full capacity.");
      }

      let registrationId = "";
      for (let attempt = 0; attempt < 5; attempt++) {
        try {
          const registration = await tx.registration.create({
            data: {
              code: generateCode("REG", 8),
              eventId: event.id,
              ticketCategoryId: ticket.id,
              name,
              email,
              phone: phone && phone.length > 0 ? phone : null,
            },
          });
          registrationId = registration.id;
          code = registration.code;
          break;
        } catch (error) {
          if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            const meta = error.meta?.target as string[] | undefined;
            if (meta?.includes("eventId") && meta?.includes("email")) {
              throw new DuplicateRegistrationError("This email is already registered for this event.");
            }
            continue;
          }
          throw error;
        }
      }
      if (!registrationId) {
        throw new Error("Could not generate a unique registration ID, please try again.");
      }

      const answerRows = event.formFields
        .map((field) => {
          const value = answerValues[field.id];
          if (value === undefined || value === null) return null;
          const stored =
            Array.isArray(value) ? value.join(", ") : String(value).trim();
          if (stored.length === 0) return null;
          return { registrationId, fieldId: field.id, value: stored };
        })
        .filter((row): row is { registrationId: string; fieldId: string; value: string } => row !== null);

      if (answerRows.length > 0) {
        await tx.registrationAnswer.createMany({ data: answerRows });
      }

      return code;
    });
  } catch (error) {
    if (error instanceof RegistrationUnavailableError) {
      return { ok: false, error: error.message };
    }
    if (error instanceof DuplicateRegistrationError) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: "Something went wrong while saving your registration. Please try again." };
  }

  const emailSent = await sendRegistrationEmail({
    to: email,
    participantName: name,
    eventName: event.name,
    eventDate: new Date(event.eventDate).toDateString(),
    eventTime: `${formatTime(event.startTime)} to ${formatTime(event.endTime)}`,
    venue: event.isOnline ? "Online event" : event.venue ?? "To be announced",
    ticketName: ticket.name,
    registrationCode: code,
    confirmationUrl: `${process.env.APP_URL ?? ""}/event/${event.slug}/registration/${code}`,
  });

  if (emailSent) {
    await prisma.registration.updateMany({
      where: { code },
      data: { emailSentAt: new Date() },
    });
  }

  return { ok: true, code };
}

class RegistrationUnavailableError extends Error {}
class DuplicateRegistrationError extends Error {}

export async function getPublicEvent(slug: string) {
  return prisma.event.findUnique({
    where: { slug },
    include: {
      organization: { select: { name: true, logoUrl: true } },
      sections: { orderBy: { position: "asc" } },
      formFields: { orderBy: { position: "asc" } },
      ticketCategories: { orderBy: { createdAt: "asc" } },
    },
  });
}
