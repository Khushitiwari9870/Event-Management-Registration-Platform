import type { Metadata } from "next";
import { Building2, CalendarRange, ShieldCheck, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageHeader, StatCard } from "@/components/dashboard/parts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Platform overview" };
export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [organizations, events, totalRegistrations] = await Promise.all([
    prisma.organization.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { events: true } } },
    }),
    prisma.event.count(),
    prisma.registration.count(),
  ]);

  const activeOrgs = organizations.filter((org) => org.isActive).length;
  const publishedEvents = await prisma.event.count({ where: { status: "PUBLISHED" } });

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Platform overview"
        description="Everything happening across Eventra, for the platform administrator."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Organizations" value={organizations.length} icon={Building2} />
        <StatCard label="Active organizations" value={activeOrgs} icon={ShieldCheck} tone="success" />
        <StatCard label="Events" value={events} icon={CalendarRange} hint={`${publishedEvents} published`} tone="primary" />
        <StatCard label="Total registrations" value={totalRegistrations} icon={Users} tone="warning" />
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Newest organizations</CardTitle>
          <CardDescription>The latest organizations that joined the platform</CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border">
          {organizations.slice(0, 6).map((org) => (
            <div key={org.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{org.name}</p>
                <p className="truncate text-xs text-muted-foreground">{org.email}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
                <span>{org._count.events} events</span>
                <span>joined {formatDate(org.createdAt)}</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
