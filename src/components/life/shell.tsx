"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  CalendarDays,
  GraduationCap,
  Home,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: typeof Home;
};

const GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Plan",
    items: [
      { href: "/", label: "Today", icon: Home },
      { href: "/calendar", label: "My week", icon: CalendarDays },
    ],
  },
  {
    label: "Vision",
    items: [{ href: "/goals", label: "Goals", icon: Target }],
  },
  {
    label: "School",
    items: [{ href: "/exams", label: "Exams", icon: GraduationCap }],
  },
  {
    label: "Coaches",
    items: [{ href: "/bots", label: "Grok bots", icon: Bot }],
  },
];

const FLAT: NavItem[] = GROUPS.flatMap((g) => g.items);

export function Shell({
  children,
  title,
  subtitle,
  action,
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="relative min-h-full lg:flex">
      <aside className="orbit-sidebar sticky top-0 hidden h-screen w-56 shrink-0 flex-col px-3 py-5 lg:flex">
        <div className="mb-6 px-2">
          <p className="font-display text-2xl tracking-tight text-[#fcfaf2]">
            Orbit
          </p>
          <p className="mt-1 text-[11px] text-white/55">Life OS · Sydney</p>
        </div>
        <div className="mb-4 px-1">
          <div className="rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs text-white/55">
            Catch a thought — sort it later
          </div>
        </div>
        <nav className="flex-1 space-y-5 overflow-y-auto px-1" aria-label="Primary">
          {GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-2 rounded-full px-2.5 py-2 text-sm transition-colors",
                          active
                            ? "bg-[var(--dust)] text-[var(--espresso)]"
                            : "text-white/75 hover:bg-white/8 hover:text-white",
                        )}
                      >
                        <Icon className="size-4" aria-hidden />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="mt-auto px-2 pt-4 text-[11px] text-white/40">
          TIMESLOTTING · GYM · EXAMS
        </div>
      </aside>

      <div className="min-w-0 flex-1 px-4 py-5 sm:px-7 sm:py-7 pb-24 lg:pb-7">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-3 animate-rise">
          <div>
            <h1 className="font-display text-4xl tracking-tight text-[var(--ink)] sm:text-5xl">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-1.5 max-w-xl text-sm text-[var(--ink-soft)]">
                {subtitle}
              </p>
            ) : null}
          </div>
          {action}
        </header>

        {children}
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--espresso)]/10 bg-[color-mix(in_oklab,var(--page)_92%,white)] backdrop-blur-md lg:hidden"
        aria-label="Mobile"
      >
        <ul className="mx-auto flex max-w-lg justify-between px-2 py-2">
          {FLAT.map((item) => {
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
                      ? "text-[var(--espresso)]"
                      : "text-[var(--ink-soft)]",
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                  {item.href === "/calendar"
                    ? "Week"
                    : item.href === "/bots"
                      ? "Bots"
                      : item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

export function PageAction({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-[var(--espresso)] px-4 py-2 text-sm font-medium text-[#fcfaf2]">
      {children}
    </div>
  );
}
