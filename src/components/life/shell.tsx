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
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/exams", label: "Exams", icon: GraduationCap },
  { href: "/bots", label: "Bots", icon: Bot },
] as const;

export function Shell({
  children,
  brandAside,
}: {
  children: React.ReactNode;
  brandAside?: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="relative min-h-full flex flex-col">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="atmosphere-blob atmosphere-blob-a" />
        <div className="atmosphere-blob atmosphere-blob-b" />
        <div className="grain" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-end justify-between gap-4 px-5 pt-8 pb-4 sm:px-8 sm:pt-10">
        <div className="animate-rise">
          <p className="font-display text-4xl tracking-tight text-[var(--ink)] sm:text-5xl">
            Orbit
          </p>
          <p className="mt-1 max-w-sm text-sm text-[var(--ink-soft)]">
            Your day, goals, bots, and marks — one quiet command centre.
          </p>
        </div>
        {brandAside ? (
          <div className="animate-rise-delay hidden text-right sm:block">
            {brandAside}
          </div>
        ) : null}
      </header>

      <nav
        className="relative z-10 mx-auto hidden w-full max-w-5xl gap-1 px-5 sm:flex sm:px-8"
        aria-label="Primary"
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
                "inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm transition-colors",
                active
                  ? "bg-[var(--ink)] text-[var(--paper)]"
                  : "text-[var(--ink-soft)] hover:bg-black/5 hover:text-[var(--ink)]",
              )}
            >
              <Icon className="size-4" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-5 pb-28 pt-6 sm:px-8 sm:pb-16">
        {children}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-20 border-t border-black/8 bg-[color-mix(in_oklab,var(--paper)_88%,transparent)] backdrop-blur-md sm:hidden"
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
                    active
                      ? "text-[var(--moss)]"
                      : "text-[var(--ink-soft)]",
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
