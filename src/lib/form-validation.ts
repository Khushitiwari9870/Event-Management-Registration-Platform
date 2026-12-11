import { z } from "zod";
import { phonePattern } from "./validation";

type FieldSpec = {
  id: string;
  label: string;
  type: string;
  required: boolean;
  options: string[];
};

export function buildFieldSchema(field: FieldSpec): z.ZodTypeAny {
  let schema: z.ZodTypeAny;

  switch (field.type) {
    case "TEXT":
      schema = z.string().trim().max(200, "Keep it under 200 characters");
      break;
    case "TEXTAREA":
      schema = z.string().trim().max(2000, "Keep it under 2000 characters");
      break;
    case "EMAIL":
      schema = z.string().trim().email("Enter a valid email address");
      break;
    case "PHONE":
      schema = z.string().trim().regex(phonePattern, "Enter a valid phone number");
      break;
    case "NUMBER":
      schema = z
        .string()
        .trim()
        .regex(/^-?\d+(\.\d+)?$/, "Enter a valid number");
      break;
    case "DATE":
      schema = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a valid date");
      break;
    case "DROPDOWN":
    case "RADIO":
      schema = z
        .string()
        .refine((value) => field.options.includes(value), "Select one of the listed options");
      break;
    case "CHECKBOX":
      schema = z
        .array(z.string())
        .refine(
          (values) => values.every((value) => field.options.includes(value)),
          "Select only the listed options"
        );
      break;
    default:
      schema = z.string();
  }

  if (field.required) {
    if (field.type === "CHECKBOX") {
      return schema.refine(
        (values) => Array.isArray(values) && values.length > 0,
        "Select at least one option"
      );
    }
    return schema.refine(
      (value) => typeof value === "string" && value.trim().length > 0,
      "This field is required"
    );
  }

  if (field.type === "CHECKBOX") {
    return schema;
  }

  return z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? undefined : value),
    schema.optional()
  );
}

export function buildFormSchema(fields: FieldSpec[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const field of fields) {
    shape[field.id] = buildFieldSchema(field);
  }
  return z.object(shape);
}

export function normalizeAnswers(
  fields: FieldSpec[],
  formData: FormData
): Record<string, string | string[]> {
  const answers: Record<string, string | string[]> = {};
  for (const field of fields) {
    if (field.type === "CHECKBOX") {
      const values = formData.getAll(field.id).filter((v) => typeof v === "string");
      if (values.length > 0) answers[field.id] = values as string[];
    } else {
      const value = formData.get(field.id);
      if (typeof value === "string") answers[field.id] = value;
    }
  }
  return answers;
}
