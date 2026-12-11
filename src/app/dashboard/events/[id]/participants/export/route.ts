import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { toCsv } from "@/lib/csv";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { organization } = await requireOrganization();
  const { id } = await params;

  const event = await prisma.event.findFirst({
    where: { id, organizationId: organization.id },
    include: { formFields: { orderBy: { position: "asc" } } },
  });
  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const registrations = await prisma.registration.findMany({
    where: { eventId: event.id },
    orderBy: { createdAt: "desc" },
    include: {
      ticketCategory: { select: { name: true } },
      answers: true,
    },
  });

  const customFields = event.formFields.filter(
    (field) =>
      !(field.isSystem && (field.type === "TEXT" || field.type === "EMAIL")) &&
      field.type !== "PHONE"
  );

  const headers = [
    "Registration ID",
    "Name",
    "Email",
    "Phone",
    "Ticket",
    "Registered At",
    ...customFields.map((field) => field.label),
  ];

  const rows = registrations.map((registration) => {
    const answerByField = new Map(registration.answers.map((answer) => [answer.fieldId, answer.value]));
    return [
      registration.code,
      registration.name,
      registration.email,
      registration.phone ?? "",
      registration.ticketCategory.name,
      registration.createdAt.toISOString(),
      ...customFields.map((field) => answerByField.get(field.id) ?? ""),
    ];
  });

  const csv = toCsv(headers, rows);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="participants-${event.slug}.csv"`,
    },
  });
}
