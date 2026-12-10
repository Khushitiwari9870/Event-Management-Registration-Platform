import Link from "next/link";
import { cn } from "@/lib/utils";
import { EventStatusBadge } from "./parts";

const TABS = [
  { segment: "", label: "Overview" },
  { segment: "edit", label: "Edit Details" },
  { segment: "landing", label: "Landing Page" },
  { segment: "form", label: "Registration Form" },
  { segment: "tickets", label: "Tickets" },
];

export function EventNav({
  eventId,
  eventName,
  status,
  activeSegment,
  publicUrl,
}: {
  eventId: string;
  eventName: string;
  status: "DRAFT" | "PUBLISHED" | "UNPUBLISHED" | "CANCELLED";
  activeSegment: string;
  publicUrl: string;
}) {
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="truncate text-2xl font-bold tracking-tight">{eventName}</h1>
          <EventStatusBadge status={status} />
        </div>
        {status === "PUBLISHED" && (
          <a
            href={publicUrl}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium text-primary hover:underline"
          >
            View public page
          </a>
        )}
      </div>
      <nav className="mt-4 flex gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1.5">
        {TABS.map((tab) => {
          const href = tab.segment ? `/dashboard/events/${eventId}/${tab.segment}` : `/dashboard/events/${eventId}`;
          const active = activeSegment === tab.segment;
          return (
            <Link
              key={tab.label}
              href={href}
              className={cn(
                "shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                active ? "bg-primary text-white shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
