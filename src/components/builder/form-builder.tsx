"use client";

import { useActionState, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Lock, Pencil, PlusCircle, Trash2 } from "lucide-react";
import { addFieldAction, deleteFieldAction, updateFieldAction, moveFieldAction } from "@/actions/form-builder";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { FormAlert, FormField } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ActionState } from "@/lib/action-state";
import { FIELD_TYPE_LABELS, FIELD_TYPES_WITH_OPTIONS } from "@/lib/validation";
import { cn } from "@/lib/utils";

export type BuilderField = {
  id: string;
  label: string;
  type: string;
  required: boolean;
  options: string[];
  placeholder: string | null;
  isSystem: boolean;
};

const FIELD_TYPE_OPTIONS = Object.entries(FIELD_TYPE_LABELS).map(([value, label]) => ({ value, label }));

export function FormBuilder({ eventId, fields }: { eventId: string; fields: BuilderField[] }) {
  const [editing, setEditing] = useState<BuilderField | null>(null);
  const [deleting, setDeleting] = useState<BuilderField | null>(null);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function runAction(action: () => Promise<ActionState>) {
    startTransition(async () => {
      const result = await action();
      setMessage(result.error ?? result.success ?? "");
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        {message && <FormAlert type={message.toLowerCase().includes("removed") || message.toLowerCase().includes("updated") ? "success" : "error"}>{message}</FormAlert>}

        <Card>
          <CardHeader>
            <CardTitle>Form fields</CardTitle>
            <CardDescription>
              These fields appear on the public registration form in this exact order.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3.5",
                  pending && "opacity-60"
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-semibold text-muted-foreground">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate text-sm font-medium">
                      {field.label}
                      {field.isSystem && <Lock className="h-3 w-3 text-muted-foreground" aria-label="Locked system field" />}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <Badge variant="secondary">{FIELD_TYPE_LABELS[field.type] ?? field.type}</Badge>
                      <Badge variant={field.required ? "warning" : "outline"}>
                        {field.required ? "Required" : "Optional"}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Move up"
                    disabled={index === 0 || pending}
                    onClick={() => runAction(() => moveFieldAction(field.id, "up"))}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Move down"
                    disabled={index === fields.length - 1 || pending}
                    onClick={() => runAction(() => moveFieldAction(field.id, "down"))}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Edit field"
                    disabled={pending}
                    onClick={() => setEditing(field)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete field"
                    className="text-danger hover:bg-danger-soft"
                    disabled={field.isSystem || pending}
                    onClick={() => setDeleting(field)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Add a field</CardTitle>
            <CardDescription>
              Collect exactly what you need, like college, year of study, company or t-shirt size.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AddFieldForm eventId={eventId} />
          </CardContent>
        </Card>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <Card>
          <CardHeader>
            <CardTitle>Live preview</CardTitle>
            <CardDescription>What participants will see (inputs disabled here).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {fields.map((field) => (
              <div key={field.id} className="space-y-1.5">
                <label className="text-sm font-medium">
                  {field.label}
                  {field.required && <span className="ml-0.5 text-danger">*</span>}
                </label>
                {field.type === "TEXTAREA" ? (
                  <Textarea placeholder={field.placeholder ?? ""} disabled rows={3} />
                ) : field.type === "DROPDOWN" ? (
                  <Select disabled>
                    <option>Choose an option</option>
                    {field.options.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </Select>
                ) : field.type === "RADIO" ? (
                  <div className="space-y-1.5 pt-1">
                    {field.options.map((option) => (
                      <label key={option} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <input type="radio" disabled className="h-4 w-4 accent-[#4f46e5]" />
                        {option}
                      </label>
                    ))}
                  </div>
                ) : field.type === "CHECKBOX" ? (
                  <div className="space-y-1.5 pt-1">
                    {field.options.map((option) => (
                      <label key={option} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <input type="checkbox" disabled className="h-4 w-4 accent-[#4f46e5]" />
                        {option}
                      </label>
                    ))}
                  </div>
                ) : (
                  <Input
                    type={field.type === "DATE" ? "date" : field.type === "NUMBER" ? "number" : "text"}
                    placeholder={field.placeholder ?? ""}
                    disabled
                  />
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <FieldEditorDialog
        key={editing?.id}
        eventId={eventId}
        field={editing}
        onClose={() => setEditing(null)}
      />

      <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)}>
        {deleting && (
          <>
            <DialogTitle>Remove {deleting.label}?</DialogTitle>
            <DialogDescription>
              Previously collected answers stay safe in your participant records. Only future forms change.
            </DialogDescription>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setDeleting(null)}>
                Keep field
              </Button>
              <Button
                variant="danger"
                loading={pending}
                onClick={() => {
                  const field = deleting;
                  runAction(async () => {
                    const result = await deleteFieldAction(field.id);
                    setDeleting(null);
                    return result;
                  });
                }}
              >
                <Trash2 className="h-4 w-4" />
                Remove field
              </Button>
            </DialogFooter>
          </>
        )}
      </Dialog>
    </div>
  );
}

function AddFieldForm({ eventId }: { eventId: string }) {
  const [state, formAction] = useActionState<ActionState, FormData>(addFieldAction, {});
  const [type, setType] = useState("TEXT");
  const showOptions = FIELD_TYPES_WITH_OPTIONS.includes(type);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="eventId" value={eventId} />
      {state.error && <FormAlert type="error">{state.error}</FormAlert>}
      {state.success && <FormAlert type="success">{state.success}</FormAlert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Field label" htmlFor="add-label" required>
          <Input id="add-label" name="label" placeholder="e.g. College / University" required />
        </FormField>
        <FormField label="Field type" htmlFor="add-type" required>
          <Select id="add-type" name="type" value={type} onChange={(event) => setType(event.target.value)}>
            {FIELD_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <FormField label="Placeholder (optional)" htmlFor="add-placeholder">
        <Input id="add-placeholder" name="placeholder" placeholder="e.g. IIT Delhi" />
      </FormField>
      {showOptions && (
        <FormField label="Options" htmlFor="add-options" hint="One option per line" required>
          <Textarea id="add-options" name="optionsText" rows={3} placeholder={"First Year\nSecond Year\nThird Year"} />
        </FormField>
      )}
      <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-4 py-3">
        <div>
          <p className="text-sm font-medium">Required field</p>
          <p className="text-xs text-muted-foreground">Participants cannot submit without filling it.</p>
        </div>
        <Switch name="required" defaultChecked />
      </div>
      <div className="flex justify-end">
        <SubmitButton>
          <PlusCircle className="h-4 w-4" />
          Add field
        </SubmitButton>
      </div>
    </form>
  );
}

function FieldEditorDialog({
  eventId,
  field,
  onClose,
}: {
  eventId: string;
  field: BuilderField | null;
  onClose: () => void;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(updateFieldAction, {});
  const [type, setType] = useState(field?.type ?? "TEXT");
  const showOptions = FIELD_TYPES_WITH_OPTIONS.includes(type);

  return (
    <Dialog open={Boolean(field)} onClose={onClose} className="max-w-xl">
      {field && (
        <>
          <DialogTitle>Edit field</DialogTitle>
          <DialogDescription>
            {field.isSystem
              ? "This is a core field. Its type and required setting stay locked."
              : "Update the label, type and validation."}
          </DialogDescription>
          <form action={formAction} className="mt-5 space-y-4">
            <input type="hidden" name="eventId" value={eventId} />
            <input type="hidden" name="fieldId" value={field.id} />
            {state.error && <FormAlert type="error">{state.error}</FormAlert>}
            <FormField label="Field label" htmlFor="edit-label" required>
              <Input id="edit-label" name="label" defaultValue={field.label} required />
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Field type" htmlFor="edit-type">
                <Select
                  id="edit-type"
                  name="type"
                  value={type}
                  onChange={(event) => setType(event.target.value)}
                  disabled={field.isSystem}
                >
                  {FIELD_TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </FormField>
              <div className="flex items-end">
                <div className="flex w-full items-center justify-between rounded-lg border border-border bg-muted/40 px-4 py-2.5">
                  <span className="text-sm font-medium">Required</span>
                  <Switch name="required" defaultChecked={field.required} disabled={field.isSystem} />
                </div>
              </div>
            </div>
            <FormField label="Placeholder (optional)" htmlFor="edit-placeholder">
              <Input id="edit-placeholder" name="placeholder" defaultValue={field.placeholder ?? ""} />
            </FormField>
            {showOptions && (
              <FormField
                label="Options"
                htmlFor="edit-options"
                hint="One option per line"
              >
                <Textarea id="edit-options" name="optionsText" defaultValue={field.options.join("\n")} rows={4} />
              </FormField>
            )}
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <SubmitButton>Save field</SubmitButton>
            </DialogFooter>
          </form>
        </>
      )}
    </Dialog>
  );
}
