import Link from "next/link";
import { Logo } from "@/components/brand";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <div className="hero-glow relative hidden w-[44%] flex-col justify-between bg-navy p-10 lg:flex">
        <Logo light />
        <div>
          <h2 className="font-display text-3xl font-bold leading-tight text-white">
            Events that people remember start here.
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            Publish a beautiful landing page, build your registration form with drag-free simplicity, and
            manage every participant from one dashboard.
          </p>
          <div className="mt-8 space-y-4">
            {[
              ["Landing page builder", "Sections, colors and fonts without code"],
              ["Smart registration forms", "Nine field types with validation"],
              ["Tickets and capacity", "Automatic seat limits, zero overbooking"],
            ].map(([title, description]) => (
              <div key={title} className="flex gap-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent" />
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="text-xs text-slate-400">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-500">Trusted by campus clubs, communities and companies.</p>
      </div>

      <div className="flex flex-1 flex-col bg-background">
        <div className="flex items-center justify-between p-6 lg:justify-end">
          <span className="lg:hidden">
            <Logo />
          </span>
          <Link
            href="/"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Back to home
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 pb-16">
          <div className="w-full max-w-md">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
            <div className="mt-8">{children}</div>
            <div className="mt-6 text-sm text-muted-foreground">{footer}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
