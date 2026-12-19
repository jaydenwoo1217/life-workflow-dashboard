"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  Home,
  StickyNote,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSpace } from "@/lib/space";

const NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/exams", label: "Subjects", icon: GraduationCap },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/notes", label: "Notes", icon: StickyNote },
] as const;

export function Shell({
  children,
  title,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return <ShellInner title={title}>{children}</ShellInner>;
}

function ShellInner({
  children,
  title,
}: {
  children: React.ReactNode;
  title?: string;
}) {
  const pathname = usePathname();
  const { space, setSpace } = useSpace();
  const nav = NAV.filter((item) => space === "academics" || item.href !== "/exams");

  return (
    <div className="min-h-full lg:flex">
      <aside className="sticky top-0 hidden h-screen w-52 shrink-0 flex-col border-r border-[var(--border)] bg-white px-2 py-4 lg:flex">
        <div className="mb-3 flex items-center gap-2 px-2">
          <BookOpen className="size-5 text-[var(--primary)]" />
          <p className="text-lg font-medium">Orbit</p>
        </div>
        <div className="mb-4 grid grid-cols-2 gap-1 rounded-full bg-[#f1f3f4] p-1">
          {(["academics", "personal"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSpace(item)}
              className={cn(
                "rounded-full px-2 py-1 text-xs capitalize",
                space === item
                  ? "bg-white font-medium text-[#1967d2] shadow-sm"
                  : "text-[#5f6368]",
              )}
            >
              {item}
            </button>
          ))}
        </div>
        <nav className="space-y-0.5" aria-label="Primary">
          {nav.map((item) => {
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
                  "flex items-center gap-3 rounded-full px-3 py-2 text-sm",
                  active
                    ? "bg-[#e8f0fe] font-medium text-[#1967d2]"
                    : "text-[#3c4043] hover:bg-[#f1f3f4]",
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0 flex-1 px-4 py-4 pb-24 lg:px-8 lg:py-6 lg:pb-6">
        <div className="mb-3 grid grid-cols-2 gap-1 rounded-full bg-[#f1f3f4] p-1 lg:hidden">
          {(["academics", "personal"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSpace(item)}
              className={cn(
                "rounded-full px-2 py-1.5 text-sm capitalize",
                space === item
                  ? "bg-white font-medium text-[#1967d2] shadow-sm"
                  : "text-[#5f6368]",
              )}
            >
              {item}
            </button>
          ))}
        </div>
        {title ? (
          <h1 className="mb-4 text-2xl font-medium tracking-tight">{title}</h1>
        ) : null}
        {children}
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--border)] bg-white lg:hidden">
        <ul className="flex justify-between px-1 py-1.5">
          {nav.map((item) => {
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
                    "flex flex-col items-center gap-0.5 py-1 text-[10px]",
                    active ? "text-[#1967d2]" : "text-[#5f6368]",
                  )}
                >
                  <Icon className="size-5" />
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

export function PageAction({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
