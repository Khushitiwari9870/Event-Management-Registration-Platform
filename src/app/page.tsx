import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  LayoutTemplate,
  MailCheck,
  Palette,
  QrCode,
  Ticket,
} from "lucide-react";
import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const FEATURES = [
  {
    icon: LayoutTemplate,
    title: "Landing page builder",
    description:
      "Compose a beautiful event page from sections like schedule, speakers, sponsors and FAQs. Reorder, restyle, preview and publish.",
  },
  {
    icon: ClipboardList,
    title: "Custom registration forms",
    description:
      "Choose from nine field types, mark fields as required, set options for dropdowns and validate on both client and server.",
  },
  {
    icon: Ticket,
    title: "Tickets and capacity",
    description:
      "Create General, Student or VIP passes with per-category limits and event-wide caps. Overbooking is impossible by design.",
  },
  {
    icon: BarChart3,
    title: "Participant dashboard",
    description:
      "Search participants by name, email or phone, filter by ticket and date, and export the full list to CSV in one click.",
  },
  {
    icon: MailCheck,
    title: "Instant confirmations",
    description:
      "Every registration gets a unique ID, a confirmation page with a QR ticket and an email with all the details.",
  },
  {
    icon: Palette,
    title: "On-brand pages",
    description:
      "Set your own colors and fonts, upload banners and logos, and pick between templates until the page feels right.",
  },
];

const STEPS = [
  {
    title: "Create your organization",
    description: "Sign up with your organization details, add a logo and you are ready in under a minute.",
  },
  {
    title: "Build the event page",
    description: "Add event details, design the landing page, shape the registration form and set ticket categories.",
  },
  {
    title: "Publish and manage",
    description: "Share the public link, watch registrations arrive and manage everything from your dashboard.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex">
            <a href="#features" className="transition-colors hover:text-foreground">Features</a>
            <a href="#how-it-works" className="transition-colors hover:text-foreground">How it works</a>
            <a href="#builders" className="transition-colors hover:text-foreground">Page builder</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm">Get started free</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="hero-glow relative overflow-hidden bg-navy">
          <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
            <div className="flex flex-col justify-center">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                Free events, zero payment setup
              </span>
              <h1 className="mt-6 font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Create events people line up for.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
                Eventra gives your organization a beautiful public event page, a custom registration form and a
                complete participant dashboard. No code, no payment gateway, no hassle.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/signup">
                  <Button size="lg" className="w-full sm:w-auto">
                    Create your first event
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <a href="#how-it-works">
                  <Button size="lg" variant="outline" className="w-full border-navy-soft bg-transparent text-white hover:bg-navy-soft sm:w-auto">
                    See how it works
                  </Button>
                </a>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
                {["Landing page builder", "Dynamic forms", "QR tickets", "CSV export"].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-indigo-400" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative hidden lg:block">
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/30 to-accent/20 blur-2xl" />
              <div className="relative overflow-hidden rounded-2xl border border-slate-700/60 bg-card shadow-2xl">
                <div className="bg-gradient-to-r from-primary to-accent px-6 py-8">
                  <Badge className="bg-white/20 text-white">Technology</Badge>
                  <h3 className="mt-3 text-xl font-bold text-white">Campus TechFest 2027</h3>
                  <p className="mt-1 text-sm text-indigo-100">Sat, 14 March 2027, 9:00 AM</p>
                </div>
                <div className="space-y-4 p-6">
                  <div className="flex justify-between gap-4 rounded-lg border border-border p-3">
                    <div>
                      <p className="text-sm font-semibold">General Admission</p>
                      <p className="text-xs text-muted-foreground">Standard entry</p>
                    </div>
                    <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success">Free</span>
                  </div>
                  <div className="flex justify-between gap-4 rounded-lg border border-border p-3">
                    <div>
                      <p className="text-sm font-semibold">VIP Pass</p>
                      <p className="text-xs text-muted-foreground">Front row and swag</p>
                    </div>
                    <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success">Free</span>
                  </div>
                  <div className="rounded-lg bg-muted p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-muted-foreground">Registration form</p>
                      <QrCode className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="mt-2 space-y-2">
                      <div className="h-7 rounded-md border border-border bg-card" />
                      <div className="h-7 rounded-md border border-border bg-card" />
                      <div className="h-7 w-2/3 rounded-md border border-border bg-card" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-2xl">
            <Badge variant="outline">Everything included</Badge>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              One platform, the whole event lifecycle
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              From the first draft to the final participant list, Eventra keeps every piece of your event in one place.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-xl border border-border bg-card p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary-soft transition-colors group-hover:bg-primary">
                  <feature.icon className="h-5 w-5 text-primary transition-colors group-hover:text-white" />
                </div>
                <h3 className="mt-4 text-base font-semibold">{feature.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <div className="max-w-2xl">
              <Badge variant="outline">Simple by design</Badge>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">From sign up to sign ins in three steps</h2>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <div key={step.title} className="relative rounded-xl border border-border bg-background p-6">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-base font-semibold">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="builders" className="mx-auto max-w-6xl px-6 py-20">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Badge variant="outline">The core of Eventra</Badge>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                A landing page builder your team can actually use
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                Add the sections your event needs, reorder them with arrow controls, upload images, pick colors and
                fonts, then preview exactly what participants will see before you publish.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Nine section types from About to FAQs and Gallery",
                  "Two hero templates, custom colors and three font styles",
                  "True-to-output preview before anything goes live",
                  "Readable public URLs like /event/campus-techfest-2027",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="mt-8 inline-block">
                <Button>
                  Start building for free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="space-y-3 rounded-xl border border-border bg-card p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Page sections</p>
              {[
                ["Hero banner", "Custom image, title and highlights", true],
                ["About the Event", "Rich description paragraph", true],
                ["Event Schedule", "5 sessions with times", true],
                ["Speakers and Guests", "4 speakers with photos", true],
                ["Sponsors", "Logos grouped by tier", false],
                ["FAQs", "6 questions and answers", false],
              ].map(([title, meta, visible]) => (
                <div
                  key={String(title)}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium">{title}</p>
                    <p className="text-xs text-muted-foreground">{meta}</p>
                  </div>
                  <span
                    className={
                      visible
                        ? "rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success"
                        : "rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                    }
                  >
                    {visible ? "Visible" : "Hidden"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-20">
          <div className="hero-glow relative overflow-hidden rounded-2xl bg-navy px-6 py-16 text-center">
            <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Your next event deserves more than a Google Form
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-400">
              Create an organization account today and publish a page your participants will actually enjoy filling in.
            </p>
            <Link href="/signup" className="mt-8 inline-block">
              <Button size="lg">
                Get started free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <Logo />
          <p className="text-sm text-muted-foreground">
            Event management and registration, built with Next.js, Prisma and Neon PostgreSQL.
          </p>
          <div className="flex gap-5 text-sm text-muted-foreground">
            <Link href="/login" className="transition-colors hover:text-foreground">Log in</Link>
            <Link href="/signup" className="transition-colors hover:text-foreground">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
