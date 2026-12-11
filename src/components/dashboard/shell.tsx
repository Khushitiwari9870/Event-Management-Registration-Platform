"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Building2,
  CalendarPlus,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldAlert,
  Ticket,
  UserRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand";
import { cn, initials } from "@/lib/utils";

export type NavItem = { href: string; label: string; icon: LucideIconType; exact?: boolean };

type LucideIconType = React.ComponentType<{ className?: string }>;

const ORG_NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/events", label: "Events", icon: Ticket },
  { href: "/dashboard/events/new", label: "Create Event", icon: CalendarPlus, exact: true },
  { href: "/dashboard/profile", label: "Organization Profile", icon: UserRound, exact: true },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Platform Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/organizations", label: "Organizations", icon: Building2, exact: true },
  { href: "/admin/events", label: "All Events", icon: ShieldAlert, exact: true },
];

type ShellUser = {
  name: string;
  email: string;
  primaryName: string;
  logoUrl: string | null;
};

export function DashboardShell({
  user,
  variant = "organization",
  headerNote,
  logoutAction,
  children,
}: {
  user: ShellUser;
  variant?: "organization" | "admin";
  headerNote: string;
  logoutAction: () => Promise<void>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navItems = variant === "admin" ? ADMIN_NAV : ORG_NAV;

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

  const sidebar = (
    <div className="flex h-full w-64 flex-col bg-navy text-slate-300">
      <div className="flex h-16 items-center border-b border-white/10 px-5">
        <Logo light />
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              isActive(item)
                ? "bg-primary text-white shadow-md shadow-primary/25"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <item.icon className="h-[18px] w-[18px]" />
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          {user.logoUrl ? (
            <img src={user.logoUrl} alt={user.primaryName} className="h-9 w-9 rounded-lg object-cover" />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/20 text-sm font-semibold text-indigo-300">
              {initials(user.primaryName)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.primaryName}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-[18px] w-[18px]" />
            Log out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen shrink-0 lg:block">{sidebar}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy/60" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 h-full">
            {sidebar}
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="absolute -right-11 top-3 rounded-lg bg-navy p-2 text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/85 px-4 backdrop-blur-md sm:px-6">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="hidden text-sm text-muted-foreground lg:block">{headerNote}</p>
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground"
              title={user.name}
            >
              <UserRound className="h-4 w-4" />
            </span>
          </div>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
