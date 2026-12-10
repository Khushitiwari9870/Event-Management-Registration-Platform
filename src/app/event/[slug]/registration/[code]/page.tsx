import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { formatDate, formatTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PrintButton } from "@/components/landing/print-button";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `Registration ${code}` };
}

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ slug: string; code: string }>;
}) {
  const { slug, code } = await params;

  const registration = await prisma.registration.findUnique({
    where: { code },
    include: {
      event: { select: { slug: true, name: true, eventDate: true, startTime: true, endTime: true, isOnline: true, venue: true, location: true } },
      ticketCategory: { select: { name: true } },
    },
  });

  if (!registration || registration.event.slug !== slug) {
    notFound();
  }

  const qrDataUrl = await QRCode.toDataURL(registration.code, {
    width: 320,
    margin: 1,
    color: { dark: "#111827", light: "#ffffff" },
  });

  const event = registration.event;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12 print:bg-white print:py-0">
      <div className="mx-auto max-w-2xl">
        <div className="text-center print:hidden">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
            <svg className="h-7 w-7 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            You are registered!
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            A confirmation email with these details is on its way to {registration.email}.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg print:border-slate-300 print:shadow-none">
          <div className="bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] px-6 py-7 sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-200">Your ticket</p>
            <h2 className="mt-1 text-2xl font-bold text-white">{event.name}</h2>
            <p className="mt-1 text-sm text-indigo-100">
              {formatDate(event.eventDate)} · {formatTime(event.startTime)} to {formatTime(event.endTime)}
            </p>
          </div>

          <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:p-8">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Participant</p>
                <p className="text-lg font-semibold text-slate-900">{registration.name}</p>
                <p className="text-sm text-slate-500">{registration.email}</p>
                {registration.phone && <p className="text-sm text-slate-500">{registration.phone}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="default">{registration.ticketCategory.name}</Badge>
                <Badge variant="success">Free entry</Badge>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Venue</p>
                <p className="text-sm font-medium text-slate-700">
                  {event.isOnline ? "Online event" : [event.venue, event.location].filter(Boolean).join(", ") || "To be announced"}
                </p>
              </div>
              <div className="rounded-xl border border-dashed border-indigo-300 bg-indigo-50 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-indigo-500">Registration ID</p>
                <p className="text-xl font-bold tracking-wider text-indigo-700">{registration.code}</p>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrDataUrl} alt="Ticket QR code" className="h-40 w-40" />
              </div>
              <p className="max-w-40 text-center text-xs text-slate-400">
                Scan or show this code with your ID at the venue
              </p>
            </div>
          </div>

          <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 sm:px-8 print:hidden">
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <a href={qrDataUrl} download={`ticket-${registration.code}.png`}>
                <Button variant="outline" size="sm" className="w-full sm:w-auto">
                  Download QR
                </Button>
              </a>
              <PrintButton />
              <Link href={`/event/${slug}`}>
                <Button variant="subtle" size="sm" className="w-full sm:w-auto">
                  Back to event page
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400 print:hidden">
          Keep this page handy. You can reopen it anytime from the link in your email.
        </p>
      </div>
    </div>
  );
}
