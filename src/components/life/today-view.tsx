"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Shell } from "./shell";
import { CALENDAR_COLORS } from "@/lib/calendar-seed";
import {
  eventDayKey,
  formatDayHeading,
  formatEventRange,
  sydneyTodayKey,
} from "@/lib/format";
import { eventInSpace, goalInSpace, useSpace } from "@/lib/space";
import type { CalendarPayload, Goal } from "@/lib/types";

function isRoutine(title: string) {
  return /^(sleep|get ready|wind down)$/i.test(title);
}

export function TodayView() {
  const [day, setDay] = useState("");
  const [todayKey, setTodayKey] = useState("");
  const [events, setEvents] = useState<CalendarPayload["events"]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const { space } = useSpace();

  useEffect(() => {
    setDay(formatDayHeading());
    setTodayKey(sydneyTodayKey());
  }, []);

  useEffect(() => {
    if (!todayKey) return;
    Promise.all([
      fetch(`/api/calendar?days=2&start=${todayKey}T00:00:00%2B11:00`).then((r) => r.json()),
      fetch("/api/goals").then((r) => r.json()),
    ]).then(([cal, g]) => {
      setEvents(cal.events ?? []);
      setGoals(g.goals ?? []);
    });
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
    .filter((g) => goalInSpace(g, space))
    .flatMap((g) => {
      const step = g.steps.find((s) => !s.done);
      return step ? [{ goal: g, step }] : [];
    })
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
            {nextSteps.map(({ goal, step }) => (
              <li key={step.id}>
                <p className="text-sm">{step.title}</p>
                <p className="text-xs text-[var(--muted-foreground)]">{goal.category}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Shell>
  );
}
