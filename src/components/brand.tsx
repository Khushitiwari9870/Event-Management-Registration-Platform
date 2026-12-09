import Link from "next/link";
import { CalendarRange } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ href = "/", light, className }: { href?: string; light?: boolean; className?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-md shadow-primary/30">
        <CalendarRange className="h-5 w-5 text-white" />
      </span>
      <span className={cn("text-xl font-bold tracking-tight", light ? "text-white" : "text-foreground")}>
        Eventra
      </span>
    </Link>
  );
}
