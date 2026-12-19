"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Shell } from "./shell";
import { CALENDAR_COLORS } from "@/lib/calendar-seed";
import { useClientSnapshot, useClientValue } from "@/lib/client-store";
import {
  eventDayKey,
  formatDayHeading,
  formatEventRange,
  sydneyTodayKey,
} from "@/lib/format";
import { eventInSpace, useSpace } from "@/lib/space";
import {
  getSummerGoalsServerSnapshot,
  getSummerGoalsSnapshot,
  isGoalComplete,
  subscribeSummerGoals,
} from "@/lib/summer-goals";
import type { CalendarPayload } from "@/lib/types";

function isRoutine(title: string) {
  return /^(sleep|get ready|wind down)$/i.test(title);
}

export function TodayView() {
  const day = useClientValue(formatDayHeading, "Today");
  const todayKey = useClientValue(sydneyTodayKey, "");
  const [events, setEvents] = useState<CalendarPayload["events"]>([]);
  const { space } = useSpace();
  const goals = useClientSnapshot(
    subscribeSummerGoals,
    getSummerGoalsSnapshot,
    getSummerGoalsServerSnapshot,
  );

  useEffect(() => {
    if (!todayKey) return;
    let cancelled = false;
    fetch(`/api/calendar?days=2&start=${todayKey}T00:00:00%2B11:00`)
      .then((r) => r.json())
      .then((cal: CalendarPayload) => {
        if (!cancelled) setEvents(cal.events ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, [todayKey]);

  const todayEvents = useMemo(
    () =>
      events.filter(
        (e) =>
          eventDayKey(e.start) === todayKey &&
          !isRoutine(e.title) &&
          eventInSpace(e, space),
      ),
    [events, todayKey, space],
  );

  const nextSteps = goals
    .filter((goal) => goal.space === space && !isGoalComplete(goal))
    .slice(0, 6);

  return (
    <Shell title={day || "Today"}>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-[var(--border)] bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-medium">Today</h2>
            <Link href="/calendar" className="text-sm text-[#1a73e8]">
              Calendar
            </Link>
          </div>
          {todayEvents.length === 0 ? (
            <p className="text-sm text-[var(--muted-foreground)]">Nothing else today.</p>
          ) : (
            <ul className="space-y-2">
              {todayEvents.map((event) => (
                <li key={event.id} className="flex gap-3">
                  <span
                    className="mt-1.5 size-2.5 shrink-0 rounded-sm"
                    style={{ background: CALENDAR_COLORS[event.calendar] ?? "#1a73e8" }}
                  />
                  <div>
                    <p className="text-sm font-medium">{event.title}</p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {formatEventRange(event.start, event.end, event.allDay)}
                      {event.location ? ` · ${event.location}` : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-medium">Next up</h2>
            <Link href="/goals" className="text-sm text-[#1a73e8]">
              Goals
            </Link>
          </div>
          <ul className="space-y-2">
            {nextSteps.map((goal) => (
              <li key={goal.id}>
                <p className="text-sm">{goal.title}</p>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Summer 2026–27
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Shell>
  );
}
