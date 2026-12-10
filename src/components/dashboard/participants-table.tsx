"use client";

import { useState } from "react";
import { Download, Eye, Inbox, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

export type ParticipantRow = {
  id: string;
  code: string;
  name: string;
  email: string;
  phone: string | null;
  createdAt: string;
  ticketName: string;
  answers: { label: string; value: string }[];
};

export function ParticipantsTable({
  participants,
  ticketCategories,
  filters,
  exportUrl,
}: {
  participants: ParticipantRow[];
  ticketCategories: { id: string; name: string }[];
  filters: { q: string; ticket: string; date: string };
  exportUrl: string;
}) {
  const [selected, setSelected] = useState<ParticipantRow | null>(null);

  return (
    <div>
      <form method="GET" className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={filters.q}
            placeholder="Search by name, email or phone"
            className="pl-9"
          />
        </div>
        <Select name="ticket" defaultValue={filters.ticket} className="sm:w-48">
          <option value="">All tickets</option>
          {ticketCategories.map((ticket) => (
            <option key={ticket.id} value={ticket.id}>
              {ticket.name}
            </option>
          ))}
        </Select>
        <Input type="date" name="date" defaultValue={filters.date} className="sm:w-44" />
        <Button type="submit" variant="outline">
          Filter
        </Button>
        <a href={exportUrl}>
          <Button type="button" variant="subtle" className="w-full">
            <Download className="h-4 w-4" />
            CSV
          </Button>
        </a>
      </form>

      {participants.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft">
            <Inbox className="h-6 w-6 text-primary" />
          </div>
          <h3 className="mt-4 text-sm font-semibold">
            {filters.q || filters.ticket || filters.date ? "No participants match these filters" : "No registrations yet"}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {filters.q || filters.ticket || filters.date
              ? "Try clearing the search or filters."
              : "Share the public event link to start collecting registrations."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 font-semibold">Participant</th>
                <th className="hidden px-4 py-3 font-semibold md:table-cell">Phone</th>
                <th className="px-4 py-3 font-semibold">Ticket</th>
                <th className="hidden px-4 py-3 font-semibold lg:table-cell">Registered</th>
                <th className="px-4 py-3 text-right font-semibold">Details</th>
              </tr>
            </thead>
            <tbody>
              {participants.map((participant) => (
                <tr key={participant.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <p className="font-medium">{participant.name}</p>
                    <p className="text-xs text-muted-foreground">{participant.email}</p>
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                    {participant.phone || "-"}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline">{participant.ticketName}</Badge>
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                    {formatDateTime(participant.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(participant)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                    >
                      <Eye className="h-4 w-4" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} className="max-w-xl">
        {selected && (
          <>
            <DialogTitle>{selected.name}</DialogTitle>
            <DialogDescription>
              {selected.code} · registered {formatDateTime(selected.createdAt)}
            </DialogDescription>
            <div className="mt-5 divide-y divide-border rounded-lg border border-border">
              {[
                { label: "Full Name", value: selected.name },
                { label: "Email", value: selected.email },
                ...(selected.phone ? [{ label: "Phone", value: selected.phone }] : []),
                { label: "Ticket", value: selected.ticketName },
                ...selected.answers,
                { label: "Registration ID", value: selected.code },
              ].map((row) => (
                <div key={row.label} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                  <span className="shrink-0 text-muted-foreground">{row.label}</span>
                  <span className="text-right font-medium break-words">{row.value}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </Dialog>
    </div>
  );
}
