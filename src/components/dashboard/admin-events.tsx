"use client";

import { useTransition } from "react";
import { Ban } from "lucide-react";
import { adminUnpublishEventAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export type AdminEventRow = {
  id: string;
  name: string;
  slug: string;
  status: string;
  category: string;
  eventDate: string;
  registrationCount: number;
  organizationName: string;
};

export function AdminEventsTable({ events }: { events: AdminEventRow[] }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-5 py-3.5 font-semibold">Event</th>
            <th className="px-5 py-3.5 font-semibold">Organization</th>
            <th className="px-5 py-3.5 font-semibold">Date</th>
            <th className="px-5 py-3.5 font-semibold">Status</th>
            <th className="px-5 py-3.5 font-semibold">Registrations</th>
            <th className="px-5 py-3.5 text-right font-semibold">Action</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id} className="border-b border-border last:border-0 hover:bg-muted/30">
              <td className="px-5 py-4">
                <a href={`/event/${event.slug}`} target="_blank" rel="noreferrer" className="font-semibold hover:text-primary hover:underline">
                  {event.name}
                </a>
                <p className="text-xs text-muted-foreground">/event/{event.slug} · {event.category}</p>
              </td>
              <td className="px-5 py-4 text-muted-foreground">{event.organizationName}</td>
              <td className="px-5 py-4 text-muted-foreground">{formatDate(event.eventDate)}</td>
              <td className="px-5 py-4">
                <Badge
                  variant={
                    event.status === "PUBLISHED"
                      ? "success"
                      : event.status === "CANCELLED"
                        ? "danger"
                        : event.status === "UNPUBLISHED"
                          ? "warning"
                          : "secondary"
                  }
                >
                  {event.status.toLowerCase()}
                </Badge>
              </td>
              <td className="px-5 py-4 text-muted-foreground">{event.registrationCount}</td>
              <td className="px-5 py-4 text-right">
                {event.status !== "CANCELLED" ? (
                  <Button
                    variant="dangerOutline"
                    size="sm"
                    disabled={pending}
                    onClick={() => startTransition(async () => {
                      await adminUnpublishEventAction(event.id);
                    })}
                  >
                    <Ban className="h-4 w-4" />
                    Take down
                  </Button>
                ) : (
                  <span className="text-xs text-muted-foreground">Taken down</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
