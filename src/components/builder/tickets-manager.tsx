"use client";

import { useActionState, useState, useTransition } from "react";
import { Pencil, PlusCircle, Ticket, Trash2 } from "lucide-react";
import { deleteTicketAction, saveTicketAction } from "@/actions/tickets";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { FormAlert, FormField } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ActionState } from "@/lib/action-state";

export type TicketRow = {
  id: string;
  name: string;
  description: string | null;
  capacity: number;
  bookedCount: number;
};

export function TicketsManager({ eventId, tickets }: { eventId: string; tickets: TicketRow[] }) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveTicketAction, {});
  const [editing, setEditing] = useState<TicketRow | null>(null);
  const [deleting, setDeleting] = useState<TicketRow | null>(null);
  const [deleteMessage, setDeleteMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function handleDelete(ticket: TicketRow) {
    startTransition(async () => {
      const result = await deleteTicketAction(ticket.id);
      setDeleteMessage(result.error ?? result.success ?? "");
      setDeleting(null);
    });
  }

  return (
    <div className="space-y-6">
      {state.error && <FormAlert type="error">{state.error}</FormAlert>}
      {state.success && <FormAlert type="success">{state.success}</FormAlert>}
      {deleteMessage && <FormAlert type={deleteMessage.includes("deleted") ? "success" : "error"}>{deleteMessage}</FormAlert>}

      <Card>
        <CardHeader>
          <CardTitle>Ticket categories</CardTitle>
          <CardDescription>
            All registrations are free. Categories decide who registers and how many seats each group gets.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {tickets.length === 0 && (
            <div className="rounded-xl border border-dashed border-border px-6 py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft">
                <Ticket className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mt-4 text-sm font-semibold">No ticket categories yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Participants need at least one category to register.
              </p>
            </div>
          )}
          {tickets.map((ticket) => {
            const remaining = Math.max(0, ticket.capacity - ticket.bookedCount);
            const percent = Math.min(100, Math.round((ticket.bookedCount / ticket.capacity) * 100));
            return (
              <div key={ticket.id} className="rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">{ticket.name}</p>
                    {ticket.description && (
                      <p className="mt-0.5 text-xs text-muted-foreground">{ticket.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={() => setEditing(ticket)}>
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    {ticket.bookedCount === 0 ? (
                      <Button variant="ghost" size="sm" className="text-danger hover:bg-danger-soft" onClick={() => setDeleting(ticket)}>
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    ) : (
                      <span className="px-2 py-1.5 text-xs text-muted-foreground">
                        {ticket.bookedCount} booked, cannot delete
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-3">
                  <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
                    <span>
                      {ticket.bookedCount} booked of {ticket.capacity}
                    </span>
                    <span>{remaining} remaining</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Add a ticket category</CardTitle>
          <CardDescription>For example General Admission, Student Pass or VIP.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="grid gap-4 sm:grid-cols-[1fr_1fr_140px_auto] sm:items-end">
            <input type="hidden" name="eventId" value={eventId} />
            <FormField label="Name" htmlFor="ticket-name" required>
              <Input id="ticket-name" name="name" placeholder="VIP Pass" required />
            </FormField>
            <FormField label="Description" htmlFor="ticket-description">
              <Input id="ticket-description" name="description" placeholder="Front row and swag" />
            </FormField>
            <FormField label="Capacity" htmlFor="ticket-capacity" required>
              <Input type="number" id="ticket-capacity" name="capacity" min={1} placeholder="50" required />
            </FormField>
            <SubmitButton>
              <PlusCircle className="h-4 w-4" />
              Add
            </SubmitButton>
          </form>
        </CardContent>
      </Card>

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)}>
        {editing && (
          <>
            <DialogTitle>Edit ticket category</DialogTitle>
            <DialogDescription>
              {editing.bookedCount > 0
                ? `${editing.bookedCount} participants already hold this ticket. Capacity cannot go below that number.`
                : "Update the category details."}
            </DialogDescription>
            <form action={formAction} className="mt-5 space-y-4">
              <input type="hidden" name="eventId" value={eventId} />
              <input type="hidden" name="ticketId" value={editing.id} />
              <FormField label="Name" htmlFor="edit-ticket-name" required>
                <Input id="edit-ticket-name" name="name" defaultValue={editing.name} required />
              </FormField>
              <FormField label="Description" htmlFor="edit-ticket-description">
                <Input id="edit-ticket-description" name="description" defaultValue={editing.description ?? ""} />
              </FormField>
              <FormField label="Capacity" htmlFor="edit-ticket-capacity" required>
                <Input
                  type="number"
                  id="edit-ticket-capacity"
                  name="capacity"
                  min={editing.bookedCount || 1}
                  defaultValue={editing.capacity}
                  required
                />
              </FormField>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <SubmitButton>Save changes</SubmitButton>
              </DialogFooter>
            </form>
          </>
        )}
      </Dialog>

      <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)}>
        {deleting && (
          <>
            <DialogTitle>Delete {deleting.name}?</DialogTitle>
            <DialogDescription>This removes the category. It cannot be undone.</DialogDescription>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setDeleting(null)}>
                Keep category
              </Button>
              <Button variant="danger" loading={pending} onClick={() => handleDelete(deleting)}>
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </DialogFooter>
          </>
        )}
      </Dialog>
    </div>
  );
}
