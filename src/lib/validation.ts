import { z } from "zod";

export const EVENT_CATEGORIES = [
  "Technology",
  "Conference",
  "Workshop",
  "Cultural",
  "Business",
  "Sports",
  "Music",
  "Education",
  "Other",
] as const;

export const phonePattern = /^[+]?[\d\s().-]{7,18}$/;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .or(z.literal("").transform(() => undefined));

const optionalUrl = z
  .string()
  .trim()
  .url("Enter a valid URL")
  .optional()
  .or(z.literal("").transform(() => undefined));

export const signupSchema = z.object({
  organizationName: z.string().trim().min(2, "Organization name must be at least 2 characters").max(80),
  name: z.string().trim().min(2, "Your name must be at least 2 characters").max(60),
  email: z.email("Enter a valid email address"),
  phone: z.string().trim().regex(phonePattern, "Enter a valid phone number"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72)
    .regex(/[a-zA-Z]/, "Password must contain a letter")
    .regex(/\d/, "Password must contain a number"),
  description: optionalText(600),
  logoUrl: optionalUrl,
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Organization name must be at least 2 characters").max(80),
  phone: z.string().trim().regex(phonePattern, "Enter a valid phone number"),
  description: optionalText(600),
  logoUrl: optionalUrl,
});

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

export const eventSchema = z
  .object({
    name: z.string().trim().min(3, "Event name must be at least 3 characters").max(100),
    description: z.string().trim().min(20, "Description must be at least 20 characters").max(4000),
    category: z.enum(EVENT_CATEGORIES),
    eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick an event date"),
    startTime: z.string().regex(timePattern, "Pick a start time"),
    endTime: z.string().regex(timePattern, "Pick an end time"),
    isOnline: z.boolean(),
    venue: optionalText(120),
    location: optionalText(120),
    meetingLink: optionalUrl,
    organizerName: optionalText(80),
    contactEmail: z.email("Enter a valid contact email").optional().or(z.literal("").transform(() => undefined)),
    contactPhone: z
      .string()
      .trim()
      .regex(phonePattern, "Enter a valid contact phone")
      .optional()
      .or(z.literal("").transform(() => undefined)),
    bannerUrl: optionalUrl,
    logoUrl: optionalUrl,
  })
  .refine((data) => data.startTime < data.endTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  })
  .refine((data) => data.isOnline || data.venue, {
    message: "Venue is required for offline events",
    path: ["venue"],
  })
  .refine((data) => !data.isOnline || data.meetingLink, {
    message: "Meeting link is required for online events",
    path: ["meetingLink"],
  });

export const ticketCategorySchema = z.object({
  name: z.string().trim().min(2, "Ticket name must be at least 2 characters").max(50),
  description: optionalText(200),
  capacity: z.coerce
    .number()
    .int("Capacity must be a whole number")
    .min(1, "Capacity must be at least 1")
    .max(100000),
});

export const registrationSettingsSchema = z.object({
  registrationStart: z.string().optional().or(z.literal("")),
  registrationEnd: z.string().optional().or(z.literal("")),
  maxCapacity: z.coerce.number().int().min(0, "Use 0 for no limit").max(1000000),
});

export const formFieldSchema = z.object({
  label: z.string().trim().min(2, "Label must be at least 2 characters").max(80),
  type: z.enum(["TEXT", "TEXTAREA", "EMAIL", "PHONE", "NUMBER", "DROPDOWN", "RADIO", "CHECKBOX", "DATE"]),
  required: z.boolean(),
  options: z.array(z.string().trim().min(1).max(80)).max(30).optional().default([]),
  placeholder: optionalText(120),
});

export const FIELD_TYPE_LABELS: Record<string, string> = {
  TEXT: "Short text",
  TEXTAREA: "Long text",
  EMAIL: "Email",
  PHONE: "Phone",
  NUMBER: "Number",
  DROPDOWN: "Dropdown",
  RADIO: "Radio",
  CHECKBOX: "Checkbox",
  DATE: "Date",
};

export const FIELD_TYPES_WITH_OPTIONS = ["DROPDOWN", "RADIO", "CHECKBOX"];

export function formValues(formData: FormData) {
  const values: Record<string, string> = {};
  formData.forEach((value, key) => {
    if (typeof value === "string") values[key] = value;
  });
  return values;
}

export function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Invalid input";
}
