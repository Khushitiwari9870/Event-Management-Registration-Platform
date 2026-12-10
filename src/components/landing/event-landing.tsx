import {
  CalendarDays,
  Clock,
  HelpCircle,
  ImageOff,
  Link2,
  Mail,
  MapPin,
  Monitor,
  Phone,
  Sparkles,
  UserRound,
  Video,
  Globe,
} from "lucide-react";
import { formatDate, formatTime, initials } from "@/lib/utils";
import type { Event, TicketCategory, RegistrationField } from "@prisma/client";
import type { LandingConfig } from "@/lib/landing";
import { PublicRegistrationForm } from "./public-registration-form";
import { getRegistrationStatus, remainingSeats } from "@/lib/registration";

type LandingSection = {
  id: string;
  type: string;
  title: string;
  content: unknown;
  isVisible: boolean;
};

const FONT_FAMILIES = {
  inter: "var(--font-inter)",
  poppins: "var(--font-poppins)",
  playfair: "var(--font-serif)",
} as const;

export function EventLandingView({
  event,
  config,
  sections,
  fields,
  tickets,
  organization,
  mode,
}: {
  event: Event;
  config: LandingConfig;
  sections: LandingSection[];
  fields: RegistrationField[];
  tickets: TicketCategory[];
  organization: { name: string; logoUrl: string | null };
  mode: "public" | "preview";
}) {
  const status = getRegistrationStatus(event);
  const visibleSections = sections.filter((section) => section.isVisible);

  return (
    <div
      style={
        {
          "--event-primary": config.primaryColor,
          "--event-accent": config.accentColor,
          fontFamily: FONT_FAMILIES[config.fontFamily] ?? FONT_FAMILIES.inter,
        } as React.CSSProperties
      }
      className="min-h-screen bg-white text-[#172033]"
    >
      {mode === "preview" && (
        <div className="sticky top-0 z-50 bg-navy px-4 py-2.5 text-center text-sm font-medium text-white">
          Preview mode. This is exactly how the page looks once published.
        </div>
      )}

      {config.template === "split" ? (
        <SplitHero event={event} config={config} organization={organization} />
      ) : (
        <ClassicHero event={event} config={config} organization={organization} />
      )}

      {config.promoVideoUrl && <PromoVideo url={config.promoVideoUrl} />}

      {visibleSections.length > 0 && (
        <div className="mx-auto max-w-5xl divide-y divide-slate-200 px-5 sm:px-8">
          {visibleSections.map((section) => (
            <section key={section.id} id={section.id} className="landing-section-anchor py-14">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: config.primaryColor }}>
                {section.title}
              </h2>
              <div className="mt-6">
                <SectionBody type={section.type} content={section.content} config={config} />
              </div>
            </section>
          ))}
        </div>
      )}

      <RegistrationArea
        event={event}
        statusOpen={status.open}
        statusReason={status.reason}
        fields={fields}
        tickets={tickets}
        config={config}
      />

      <footer className="border-t border-slate-200 bg-slate-50 px-5 py-10 text-center sm:px-8">
        <p className="text-sm text-slate-500">
          Organized by <span className="font-semibold text-slate-700">{organization.name}</span>
        </p>
        <p className="mt-1.5 text-xs text-slate-400">
          Powered by Eventra, free event registration
        </p>
      </footer>
    </div>
  );
}

function ClassicHero({
  event,
  config,
  organization,
}: {
  event: Event;
  config: LandingConfig;
  organization: { name: string; logoUrl: string | null };
}) {
  return (
    <header className="relative overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={
          event.bannerUrl
            ? { backgroundImage: `url(${event.bannerUrl})` }
            : { background: `linear-gradient(135deg, ${config.primaryColor}, ${config.accentColor})` }
        }
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-slate-900/70 to-slate-900/85" />
      <div className="relative mx-auto flex max-w-5xl flex-col items-center px-5 py-20 text-center sm:px-8 sm:py-28">
        <div className="flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
          {organization.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={organization.logoUrl} alt={organization.name} className="h-4 w-4 rounded-full object-cover" />
          ) : null}
          {organization.name}
        </div>
        <span
          className="mt-5 rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-white"
          style={{ backgroundColor: config.accentColor }}
        >
          {event.category}
        </span>
        <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
          {config.heroTitle || event.name}
        </h1>
        {config.heroSubtitle && (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">{config.heroSubtitle}</p>
        )}
        {!config.heroSubtitle && (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
            {event.description.slice(0, 160)}
            {event.description.length > 160 ? "..." : ""}
          </p>
        )}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 text-sm text-white">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 backdrop-blur-sm">
            <CalendarDays className="h-4 w-4" />
            {formatDate(event.eventDate)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 backdrop-blur-sm">
            <Clock className="h-4 w-4" />
            {formatTime(event.startTime)} to {formatTime(event.endTime)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 backdrop-blur-sm">
            {event.isOnline ? <Monitor className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
            {event.isOnline ? "Online event" : event.venue || "Venue to be announced"}
          </span>
        </div>
        {config.highlights.filter(Boolean).length > 0 && (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
            {config.highlights.filter(Boolean).map((highlight) => (
              <span
                key={highlight}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3 py-1.5 text-xs text-white"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {highlight}
              </span>
            ))}
          </div>
        )}
        <a
          href="#register"
          className="mt-9 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-7 text-base font-semibold shadow-lg transition-transform hover:scale-[1.03]"
          style={{ color: config.primaryColor }}
        >
          Register for free
        </a>
      </div>
    </header>
  );
}

function SplitHero({
  event,
  config,
  organization,
}: {
  event: Event;
  config: LandingConfig;
  organization: { name: string; logoUrl: string | null };
}) {
  return (
    <header className="bg-slate-900">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.2fr_0.8fr] lg:py-20">
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            {organization.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={organization.logoUrl} alt={organization.name} className="h-5 w-5 rounded-full object-cover" />
            ) : null}
            {organization.name}
            <span className="text-slate-600">/</span>
            <span className="rounded-full px-2.5 py-0.5 font-semibold text-white" style={{ backgroundColor: config.accentColor }}>
              {event.category}
            </span>
          </div>
          <h1 className="mt-4 text-4xl font-bold leading-tight text-white sm:text-5xl">
            {config.heroTitle || event.name}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
            {config.heroSubtitle || event.description.slice(0, 180)}
          </p>
          {config.highlights.filter(Boolean).length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {config.highlights.filter(Boolean).map((highlight) => (
                <span
                  key={highlight}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs text-slate-200"
                >
                  <Sparkles className="h-3.5 w-3.5" style={{ color: config.accentColor }} />
                  {highlight}
                </span>
              ))}
            </div>
          )}
          <div className="mt-7 space-y-2 text-sm text-slate-300">
            <p className="flex items-center gap-2.5">
              <CalendarDays className="h-4 w-4" style={{ color: config.accentColor }} />
              {formatDate(event.eventDate)} · {formatTime(event.startTime)} to {formatTime(event.endTime)}
            </p>
            <p className="flex items-center gap-2.5">
              {event.isOnline ? <Monitor className="h-4 w-4" style={{ color: config.accentColor }} /> : <MapPin className="h-4 w-4" style={{ color: config.accentColor }} />}
              {event.isOnline ? `Online · ${event.meetingLink ? "link shared after registration" : "meeting details shared later"}` : [event.venue, event.location].filter(Boolean).join(", ") || "Venue to be announced"}
            </p>
          </div>
        </div>
        <div className="flex items-center">
          <div className="w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
            {event.bannerUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={event.bannerUrl} alt={event.name} className="aspect-[4/3] w-full object-cover" />
            ) : (
              <div
                className="flex aspect-[4/3] w-full items-center justify-center"
                style={{ background: `linear-gradient(135deg, ${config.primaryColor}, ${config.accentColor})` }}
              >
                <CalendarDays className="h-14 w-14 text-white/80" />
              </div>
            )}
            <div className="bg-white p-5">
              <p className="text-sm font-semibold text-slate-900">Free registration</p>
              <p className="mt-1 text-xs text-slate-500">
                {event.registrationsOpen ? "Seats are limited. Reserve yours now." : "Registrations are currently closed."}
              </p>
              <a
                href="#register"
                className="mt-4 flex h-11 items-center justify-center rounded-xl text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
                style={{ backgroundColor: config.primaryColor }}
              >
                Register for free
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function PromoVideo({ url }: { url: string }) {
  const videoId = url.includes("youtu.be/")
    ? url.split("youtu.be/")[1]?.split(/[?&#]/)[0]
    : url.includes("v=")
      ? url.split("v=")[1]?.split(/[?&#]/)[0]
      : null;
  if (!videoId) return null;
  return (
    <div className="bg-slate-900 px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <p className="mb-4 flex items-center justify-center gap-2 text-sm font-semibold text-slate-300">
          <Video className="h-4 w-4" />
          Watch the promo
        </p>
        <div className="aspect-video overflow-hidden rounded-2xl border border-white/10">
          <iframe
            src={`https://www.youtube.com/embed/${videoId}`}
            title="Event promotional video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full"
          />
        </div>
      </div>
    </div>
  );
}

function SectionBody({ type, content, config }: { type: string; content: unknown; config: LandingConfig }) {
  const data = (content ?? {}) as Record<string, unknown>;

  if (type === "ABOUT") {
    return (
      <div className="max-w-3xl">
        <p className="whitespace-pre-line text-base leading-relaxed text-slate-600">{String(data.text ?? "")}</p>
        {data.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={String(data.imageUrl)} alt="Event" className="mt-6 w-full rounded-2xl object-cover" />
        ) : null}
      </div>
    );
  }

  if (type === "CUSTOM") {
    return (
      <div className="grid gap-6 sm:grid-cols-2">
        <p className="whitespace-pre-line text-base leading-relaxed text-slate-600">{String(data.text ?? "")}</p>
        {data.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={String(data.imageUrl)} alt="Section" className="h-full w-full rounded-2xl object-cover" />
        ) : null}
      </div>
    );
  }

  if (type === "SCHEDULE") {
    const items = (data.items as { time: string; title: string; description?: string }[] | undefined) ?? [];
    if (items.length === 0) return <EmptySectionLabel />;
    return (
      <ol className="relative max-w-3xl space-y-6 border-l-2 border-slate-200 pl-6">
        {items.map((item, index) => (
          <li key={index} className="relative">
            <span
              className="absolute -left-[31px] flex h-5 w-5 items-center justify-center rounded-full ring-4 ring-white"
              style={{ backgroundColor: config.primaryColor }}
            />
            <p className="text-sm font-semibold" style={{ color: config.primaryColor }}>
              {item.time}
            </p>
            <p className="mt-0.5 text-base font-semibold text-slate-900">{item.title}</p>
            {item.description && <p className="mt-0.5 text-sm text-slate-500">{item.description}</p>}
          </li>
        ))}
      </ol>
    );
  }

  if (type === "SPEAKERS") {
    const items = (data.items as { name: string; role?: string; imageUrl?: string }[] | undefined) ?? [];
    if (items.length === 0) return <EmptySectionLabel />;
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, index) => (
          <div key={index} className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-center shadow-sm transition-shadow hover:shadow-md">
            {item.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.imageUrl} alt={item.name} className="aspect-square w-full object-cover" />
            ) : (
              <div
                className="flex aspect-square w-full items-center justify-center text-3xl font-bold text-white"
                style={{ background: `linear-gradient(135deg, ${config.primaryColor}, ${config.accentColor})` }}
              >
                {initials(item.name)}
              </div>
            )}
            <div className="p-4">
              <p className="text-sm font-semibold text-slate-900">{item.name}</p>
              {item.role && <p className="mt-0.5 text-xs text-slate-500">{item.role}</p>}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === "SPONSORS") {
    const items = (data.items as { name: string; tier?: string; logoUrl?: string }[] | undefined) ?? [];
    if (items.length === 0) return <EmptySectionLabel />;
    const tiers = ["Platinum", "Gold", "Silver", "Partner"];
    return (
      <div className="space-y-8">
        {tiers.map((tier) => {
          const tierSponsors = items.filter((item) => (item.tier ?? "Partner") === tier);
          if (tierSponsors.length === 0) return null;
          return (
            <div key={tier}>
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">{tier}</p>
              <div className="flex flex-wrap gap-4">
                {tierSponsors.map((sponsor, index) => (
                  <div
                    key={index}
                    className="flex h-20 w-44 items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4"
                  >
                    {sponsor.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={sponsor.logoUrl} alt={sponsor.name} className="max-h-10 object-contain" />
                    ) : (
                      <span className="text-sm font-semibold text-slate-600">{sponsor.name}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (type === "VENUE") {
    return (
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <p className="text-lg font-semibold text-slate-900">{String(data.name ?? "")}</p>
          {data.address ? (
            <p className="mt-2 flex items-start gap-2 text-sm text-slate-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: config.primaryColor }} />
              {String(data.address)}
            </p>
          ) : null}
          {data.description ? <p className="mt-3 text-sm leading-relaxed text-slate-500">{String(data.description)}</p> : null}
          {data.mapUrl ? (
            <a
              href={String(data.mapUrl)}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
              style={{ color: config.primaryColor }}
            >
              <Link2 className="h-4 w-4" />
              Open in maps
            </a>
          ) : null}
        </div>
        <div
          className="flex min-h-44 items-center justify-center rounded-2xl"
          style={{ background: `linear-gradient(135deg, ${config.primaryColor}18, ${config.accentColor}28)` }}
        >
          <div className="text-center">
            <MapPin className="mx-auto h-8 w-8" style={{ color: config.primaryColor }} />
            <p className="mt-2 text-sm font-medium text-slate-600">{String(data.name ?? "Venue")}</p>
          </div>
        </div>
      </div>
    );
  }

  if (type === "FAQS") {
    const items = (data.items as { question: string; answer: string }[] | undefined) ?? [];
    if (items.length === 0) return <EmptySectionLabel />;
    return (
      <div className="max-w-3xl space-y-3">
        {items.map((item, index) => (
          <details key={index} className="group rounded-xl border border-slate-200 bg-slate-50 open:bg-white open:shadow-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2.5">
                <HelpCircle className="h-4 w-4 shrink-0" style={{ color: config.primaryColor }} />
                {item.question}
              </span>
              <span className="text-lg text-slate-400 transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="px-5 pb-4 text-sm leading-relaxed text-slate-600">{item.answer}</p>
          </details>
        ))}
      </div>
    );
  }

  if (type === "CONTACT") {
    const contacts = [
      { icon: UserRound, label: "Contact person", value: String(data.personName ?? "") },
      { icon: Mail, label: "Email", value: String(data.email ?? "") },
      { icon: Phone, label: "Phone", value: String(data.phone ?? "") },
      { icon: Globe, label: "Website", value: String(data.website ?? "") },
    ].filter((contact) => contact.value);
    if (contacts.length === 0) return <EmptySectionLabel />;
    return (
      <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
        {contacts.map((contact) => (
          <div key={contact.label} className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white"
              style={{ backgroundColor: config.primaryColor }}
            >
              <contact.icon className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-slate-500">{contact.label}</p>
              <p className="truncate text-sm font-semibold text-slate-900">{contact.value}</p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === "GALLERY") {
    const images = (data.images as { url: string; caption?: string }[] | undefined) ?? [];
    if (images.length === 0) return <EmptySectionLabel />;
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((image, index) => (
          <figure key={index} className="overflow-hidden rounded-2xl border border-slate-200">
            {image.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image.url} alt={image.caption || "Event image"} className="aspect-[4/3] w-full object-cover transition-transform hover:scale-105" />
            ) : (
              <div className="flex aspect-[4/3] w-full items-center justify-center bg-slate-100">
                <ImageOff className="h-6 w-6 text-slate-400" />
              </div>
            )}
            {image.caption && (
              <figcaption className="bg-white px-4 py-2.5 text-xs text-slate-500">{image.caption}</figcaption>
            )}
          </figure>
        ))}
      </div>
    );
  }

  return null;
}

function EmptySectionLabel() {
  return <p className="text-sm text-slate-400">Content coming soon.</p>;
}

function RegistrationArea({
  event,
  statusOpen,
  statusReason,
  fields,
  tickets,
  config,
}: {
  event: Event;
  statusOpen: boolean;
  statusReason: string;
  fields: RegistrationField[];
  tickets: TicketCategory[];
  config: LandingConfig;
}) {
  const ticketsWithSeats = tickets.map((ticket) => ({ ticket, seats: remainingSeats(ticket, event) }));
  const anySeats = ticketsWithSeats.some((entry) => entry.seats > 0);

  return (
    <section id="register" className="landing-section-anchor bg-slate-50 px-5 py-16 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: config.primaryColor }}>
          Register for this event
        </h2>
        <p className="mt-2 text-center text-sm text-slate-500">
          Entry is free. Fill in the form below and get your confirmation instantly.
        </p>

        {!statusOpen && (
          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-center text-sm font-medium text-amber-700">
            {statusReason}
          </div>
        )}

        {statusOpen && !anySeats && (
          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-center text-sm font-medium text-red-600">
            All seats are full. Registration is closed for this event.
          </div>
        )}

        {statusOpen && anySeats && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <PublicRegistrationForm
              slug={event.slug}
              fields={fields.map((field) => ({
                id: field.id,
                label: field.label,
                type: field.type,
                required: field.required,
                options: field.options,
                placeholder: field.placeholder,
              }))}
              tickets={ticketsWithSeats.map(({ ticket, seats }) => ({
                id: ticket.id,
                name: ticket.name,
                description: ticket.description,
                seats,
              }))}
              primaryColor={config.primaryColor}
            />
          </div>
        )}
      </div>
    </section>
  );
}
