import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Ticket } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = "default",
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  hint?: string;
  tone?: "default" | "success" | "warning" | "primary";
}) {
  const tones = {
    default: "bg-muted text-muted-foreground",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    primary: "bg-primary-soft text-primary",
  } as const;
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl", tones[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}

const STATUS_CONFIG = {
  DRAFT: { label: "Draft", variant: "secondary" as const },
  PUBLISHED: { label: "Published", variant: "success" as const },
  UNPUBLISHED: { label: "Unpublished", variant: "warning" as const },
  CANCELLED: { label: "Cancelled", variant: "danger" as const },
};

export function EventStatusBadge({ status }: { status: keyof typeof STATUS_CONFIG }) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.DRAFT;
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

export function EventCardRow({
  id,
  name,
  date,
  status,
  registrations,
  capacityLabel,
  category,
}: {
  id: string;
  name: string;
  date: string;
  status: keyof typeof STATUS_CONFIG;
  registrations: number;
  capacityLabel: string;
  category: string;
}) {
  return (
    <Link
      href={`/dashboard/events/${id}`}
      className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-px hover:shadow-md"
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft">
          <Ticket className="h-5 w-5 text-primary" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-semibold">{name}</p>
            <EventStatusBadge status={status} />
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {date} · {category}
          </p>
        </div>
      </div>
      <div className="hidden text-right sm:block">
        <p className="text-sm font-semibold">{registrations}</p>
        <p className="text-xs text-muted-foreground">{capacityLabel}</p>
      </div>
    </Link>
  );
}
