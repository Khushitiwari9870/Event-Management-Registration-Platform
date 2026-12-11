"use client";

import { useState, useTransition } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { registerForEventAction } from "@/actions/registration";
import { buildFormSchema } from "@/lib/form-validation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PublicField = {
  id: string;
  label: string;
  type: string;
  required: boolean;
  options: string[];
  placeholder: string | null;
};

export type PublicTicket = {
  id: string;
  name: string;
  description: string | null;
  seats: number;
};

type FormValues = Record<string, string | string[]>;

export function PublicRegistrationForm({
  slug,
  fields,
  tickets,
  primaryColor,
}: {
  slug: string;
  fields: PublicField[];
  tickets: PublicTicket[];
  primaryColor: string;
}) {
  const schema = buildFormSchema(fields);
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<FormValues>({
    resolver: zodResolver(schema) as unknown as Resolver<FormValues>,
    defaultValues: Object.fromEntries(fields.map((field) => [field.id, field.type === "CHECKBOX" ? [] : ""])),
  });

  const ticketsWithSeats = tickets.filter((ticket) => ticket.seats > 0);
  const [ticketId, setTicketId] = useState(ticketsWithSeats.length === 1 ? ticketsWithSeats[0].id : "");
  const [ticketError, setTicketError] = useState("");
  const [serverError, setServerError] = useState("");
  const [pending, startTransition] = useTransition();

  function onSubmit(values: FormValues) {
    if (!ticketId) {
      setTicketError("Please select a ticket category.");
      return;
    }
    setTicketError("");
    setServerError("");

    const formData = new FormData();
    formData.append("eventSlug", slug);
    formData.append("ticketCategoryId", ticketId);
    for (const [key, value] of Object.entries(values)) {
      if (Array.isArray(value)) {
        value.forEach((item) => formData.append(key, item));
      } else if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    }

    startTransition(async () => {
      const result = await registerForEventAction({}, formData);
      if (result.error) {
        setServerError(result.error);
        if (result.fieldErrors) {
          for (const [fieldId, message] of Object.entries(result.fieldErrors)) {
            setError(fieldId, { message });
          }
        }
      }
    });
  }

  const fieldError = (id: string) => {
    const error = errors[id];
    return error && typeof error.message === "string" ? error.message : undefined;
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {serverError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {serverError}
        </div>
      )}

      <div>
        <p className="text-sm font-semibold text-slate-900">
          Choose your ticket <span className="text-red-500">*</span>
        </p>
        <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
          {tickets.map((ticket) => {
            const soldOut = ticket.seats <= 0;
            const selected = ticketId === ticket.id;
            return (
              <button
                key={ticket.id}
                type="button"
                disabled={soldOut}
                onClick={() => {
                  setTicketId(ticket.id);
                  setTicketError("");
                }}
                className={cn(
                  "rounded-xl border-2 p-4 text-left transition-all",
                  soldOut
                    ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-60"
                    : selected
                      ? "border-current bg-slate-50"
                      : "border-slate-200 hover:border-slate-300"
                )}
                style={selected && !soldOut ? { borderColor: primaryColor } : undefined}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900">{ticket.name}</span>
                  {selected && !soldOut && <CheckCircle2 className="h-4 w-4" style={{ color: primaryColor }} />}
                </span>
                {ticket.description && <span className="mt-0.5 block text-xs text-slate-500">{ticket.description}</span>}
                <span
                  className={cn(
                    "mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium",
                    soldOut ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"
                  )}
                >
                  {soldOut ? "Sold out" : `${ticket.seats} seats left`}
                </span>
              </button>
            );
          })}
        </div>
        {ticketError && <p className="mt-1.5 text-xs font-medium text-red-600">{ticketError}</p>}
      </div>

      <div className="h-px bg-slate-200" />

      <div className="space-y-4">
        {fields.map((field) => (
          <div key={field.id} className="space-y-1.5">
            <label htmlFor={field.id} className="text-sm font-semibold text-slate-900">
              {field.label}
              {field.required && <span className="ml-0.5 text-red-500">*</span>}
            </label>

            {field.type === "TEXTAREA" ? (
              <Textarea
                id={field.id}
                rows={3}
                placeholder={field.placeholder ?? ""}
                {...register(field.id)}
              />
            ) : field.type === "DROPDOWN" ? (
              <Select id={field.id} {...register(field.id)}>
                <option value="">Select an option</option>
                {field.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            ) : field.type === "RADIO" ? (
              <div className="space-y-1.5">
                {field.options.map((option) => (
                  <label key={option} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                    <input
                      type="radio"
                      value={option}
                      className="h-4 w-4"
                      style={{ accentColor: primaryColor }}
                      {...register(field.id)}
                    />
                    {option}
                  </label>
                ))}
              </div>
            ) : field.type === "CHECKBOX" ? (
              <div className="space-y-1.5">
                {field.options.map((option) => (
                  <label key={option} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      value={option}
                      className="h-4 w-4"
                      style={{ accentColor: primaryColor }}
                      {...register(field.id)}
                    />
                    {option}
                  </label>
                ))}
              </div>
            ) : (
              <Input
                id={field.id}
                type={field.type === "DATE" ? "date" : field.type === "NUMBER" ? "number" : field.type === "EMAIL" ? "email" : "text"}
                placeholder={field.placeholder ?? ""}
                {...register(field.id)}
              />
            )}
            {fieldError(field.id) && <p className="text-xs font-medium text-red-600">{fieldError(field.id)}</p>}
          </div>
        ))}
      </div>

      <Button
        type="submit"
        loading={pending}
        className="h-12 w-full text-base"
        style={{ backgroundColor: primaryColor }}
      >
        Complete registration
      </Button>
      <p className="text-center text-xs text-slate-400">
        You will receive a confirmation email with your registration ID right away.
      </p>
    </form>
  );
}
