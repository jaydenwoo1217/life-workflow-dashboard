"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Today", icon: LayoutDashboard },
  { href: "/calendar", label: "My week", icon: CalendarDays },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/bots", label: "Coaches", icon: Bot },
  { href: "/exams", label: "Exams", icon: GraduationCap },
] as const;

export function Shell({
  children,
  brandAside,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  brandAside?: React.ReactNode;
  title?: string;
  subtitle?: string;
}) {
  const pathname = usePathname();

  return (
    <div className="relative min-h-full">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="atmosphere-blob atmosphere-blob-a" />
        <div className="atmosphere-blob atmosphere-blob-b" />
        <div className="grain" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl gap-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        <aside className="glass-sidebar sticky top-6 hidden h-[calc(100vh-3rem)] w-52 shrink-0 flex-col p-3 lg:flex">
          <div className="px-3 pb-5 pt-3">
            <p className="text-2xl font-semibold tracking-tight text-white">Orbit</p>
            <p className="mt-1 text-xs text-[var(--ink-soft)]">Life OS · Sydney</p>
          </div>
          <nav className="flex flex-1 flex-col gap-1" aria-label="Primary">
            {NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm transition-all",
                    active
                      ? "bg-[color-mix(in_oklab,var(--pink)_28%,transparent)] text-white shadow-[0_0_24px_color-mix(in_oklab,var(--pink)_25%,transparent)]"
                      : "text-[var(--ink-soft)] hover:bg-white/5 hover:text-white",
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--ink-soft)]">
              Coaches
            </p>
            <p className="mt-1 text-xs text-white/90">
              Study · English · Week planner
            </p>
          </div>
        </aside>

        <div className="min-w-0 flex-1 pb-24 lg:pb-4">
          <header className="mb-5 flex flex-wrap items-end justify-between gap-4 animate-rise">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--pink)]">
                Orbit
              </p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {title ?? "Today"}
              </h1>
              <p className="mt-1 max-w-md text-sm text-[var(--ink-soft)]">
                {subtitle ??
                  "Your day, goals, coaches, and marks — glass planner energy."}
              </p>
            </div>
            {brandAside}
          </header>

          <nav
            className="mb-5 flex gap-1 overflow-x-auto pb-1 lg:hidden"
            aria-label="Mobile sections"
          >
            {NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs",
                    active
                      ? "bg-[var(--pink)] text-[#3a1024]"
                      : "border border-white/15 bg-white/5 text-[var(--ink-soft)]",
                  )}
                >
                  <Icon className="size-3.5" aria-hidden />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {children}
        </div>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-[#160b28ee] backdrop-blur-xl lg:hidden"
        aria-label="Mobile"
      >
        <ul className="mx-auto flex max-w-lg items-stretch justify-between px-2 py-2">
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href} className="flex-1">
                <Link
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-medium",
                    active ? "text-[var(--pink)]" : "text-[var(--ink-soft)]",
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
