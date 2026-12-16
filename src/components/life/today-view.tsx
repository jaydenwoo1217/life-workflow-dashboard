"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { parseISO } from "date-fns";
import { Shell } from "./shell";
import {
  eventDayKey,
  formatClock,
  formatDayHeading,
  formatEventRange,
  shortTitle,
  sydneyTodayKey,
  dayLabel,
} from "@/lib/format";
import {
  calendarTint,
  goalHeadline,
  nextStep,
  paceChip,
  paceLabel,
} from "@/lib/progress";
import type { CalendarEvent, CalendarPayload, Goal, GrokBot } from "@/lib/types";

export function TodayView() {
  const [clock, setClock] = useState("");
  const [day, setDay] = useState("");
  const [todayKey, setTodayKey] = useState("");
  const [calendar, setCalendar] = useState<CalendarPayload | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [bots, setBots] = useState<GrokBot[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const tick = () => {
      setClock(formatClock());
      setDay(formatDayHeading());
      setTodayKey(sydneyTodayKey());
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [calRes, goalRes, botRes] = await Promise.all([
          fetch("/api/calendar?days=7"),
          fetch("/api/goals"),
          fetch("/api/bots"),
        ]);
        if (!calRes.ok || !goalRes.ok || !botRes.ok) {
          throw new Error("Could not load your Orbit data.");
        }
        const calJson = (await calRes.json()) as CalendarPayload;
        const goalJson = (await goalRes.json()) as { goals: Goal[] };
        const botJson = (await botRes.json()) as { bots: GrokBot[] };
        if (cancelled) return;
        setCalendar(calJson);
        setGoals(goalJson.goals);
        setBots(botJson.bots);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Something went wrong.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const todayEvents = useMemo(() => {
    if (!todayKey) return [];
    return (calendar?.events ?? []).filter(
      (e) => eventDayKey(e.start) === todayKey,
    );
  }, [calendar, todayKey]);

  const nextUp = useMemo(() => {
    const now = Date.now();
    return (
      todayEvents.find((e) => parseISO(e.end).getTime() > now) ??
      todayEvents[0] ??
      null
    );
  }, [todayEvents]);

  const openGoals = goals.filter((g) => nextStep(g)).slice(0, 3);

  return (
    <Shell
      title={day || "Today"}
      subtitle={
        clock
          ? `${clock} · Australia/Sydney · school, goals, coaches`
          : "School blocks, goals, and coaches"
      }
    >
      {loading ? (
        <p className="text-sm text-[var(--ink-soft)]">Loading your orbit…</p>
      ) : null}
      {error ? (
        <p className="mb-4 rounded-2xl bg-[var(--blush)] px-4 py-3 text-sm">
          {error}
        </p>
      ) : null}

      {!loading && !error ? (
        <div className="space-y-5">
          <section className="orbit-card grid gap-5 p-5 lg:grid-cols-[1.2fr_0.8fr] animate-rise">
            <div>
              <p className="section-label">Next up</p>
              {nextUp ? (
                <>
                  <h2 className="font-display mt-2 text-4xl tracking-tight">
                    {shortTitle(nextUp.title)}
                  </h2>
                  <p className="mt-2 text-sm text-[var(--ink-soft)]">
                    {formatEventRange(nextUp.start, nextUp.end, nextUp.allDay)}
                    {nextUp.location ? ` · ${nextUp.location}` : ""}
                  </p>
                  <span className={`chip mt-3 ${calendarTint(nextUp.calendar)}`}>
                    {nextUp.calendar}
                  </span>
                </>
              ) : (
                <h2 className="font-display mt-2 text-4xl">Clear afternoon</h2>
              )}
              {calendar?.source === "sample" ? (
                <p className="mt-4 text-xs text-[var(--ink-soft)]">
                  Sample schedule from your calendars. Live Google sync when
                  secrets are set.
                </p>
              ) : null}
            </div>
            <div className="rounded-2xl bg-[#efebe4] p-4">
              <p className="section-label mb-3">Top priorities</p>
              <ul className="space-y-2">
                {openGoals.map((goal) => {
                  const next = nextStep(goal)!;
                  return (
                    <li key={goal.id} className="task-pill bg-white">
                      <span className="check-circle" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {next.title}
                        </p>
                        <p className="truncate text-[11px] text-[var(--ink-soft)]">
                          {goal.title}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <Link
                href="/goals"
                className="mt-3 inline-block text-sm underline-offset-2 hover:underline"
              >
                Check goals →
              </Link>
            </div>
          </section>

          <div className="grid gap-5 lg:grid-cols-12">
            <section className="orbit-card p-5 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-3xl">Today’s plan</h2>
                  <p className="text-sm text-[var(--ink-soft)]">
                    School blocks, rituals, evening
                  </p>
                </div>
                <Link href="/calendar" className="text-sm underline-offset-2 hover:underline">
                  Full week
                </Link>
              </div>
              <ol className="space-y-2">
                {todayEvents.map((event) => (
                  <li
                    key={event.id}
                    className={`flex gap-3 rounded-2xl px-3 py-2.5 ${
                      nextUp?.id === event.id ? "bg-[#efebe4]" : ""
                    }`}
                  >
                    <span className="w-28 shrink-0 text-xs tabular-nums text-[var(--ink-soft)]">
                      {formatEventRange(event.start, event.end, event.allDay)}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        {shortTitle(event.title)}
                      </p>
                      <p className="text-xs text-[var(--ink-soft)]">
                        {[event.location, event.calendar]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <div className="flex flex-col gap-5 lg:col-span-5">
              <section className="orbit-card p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-2xl">Goals pulse</h2>
                  <Link href="/goals" className="text-sm underline-offset-2 hover:underline">
                    Open
                  </Link>
                </div>
                <ul className="space-y-4">
                  {goals.slice(0, 4).map((goal) => (
                    <li key={goal.id}>
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium">
                          {goal.title}
                        </p>
                        <span className={paceChip(goal.pace)}>
                          {paceLabel(goal.pace)}
                        </span>
                      </div>
                      <p className="font-display text-xl">
                        {goalHeadline(goal)}
                      </p>
                      <div className="progress-thin mt-1.5">
                        <span style={{ width: `${goal.currentPercent}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="orbit-card p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-2xl">Coaches</h2>
                  <Link href="/bots" className="text-sm underline-offset-2 hover:underline">
                    Manage
                  </Link>
                </div>
                <ul className="space-y-2">
                  {bots.map((bot) => (
                    <li
                      key={bot.id}
                      className="flex items-center justify-between gap-2 rounded-2xl bg-[#efebe4] px-3 py-2.5"
                    >
                      <div>
                        <p className="text-sm font-medium">{bot.name}</p>
                        <p className="text-xs text-[var(--ink-soft)]">
                          {bot.role}
                        </p>
                      </div>
                      <span className="chip chip-outline capitalize">
                        {bot.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      ) : null}
    </Shell>
  );
}

export function WeekHint({ events }: { events: CalendarEvent[] }) {
  const grouped = events.reduce<Record<string, CalendarEvent[]>>((acc, e) => {
    const key = eventDayKey(e.start);
    (acc[key] ??= []).push(e);
    return acc;
  }, {});
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {Object.entries(grouped).map(([key, list]) => (
        <div key={key} className="rounded-2xl bg-[#efebe4] p-3.5">
          <p className="section-label mb-2">{dayLabel(list[0]!.start)}</p>
          <ul className="space-y-2">
            {list.map((event) => (
              <li key={event.id} className="text-sm">
                <span className="text-xs text-[var(--ink-soft)]">
                  {formatEventRange(event.start, event.end, event.allDay)}
                </span>
                <p className="font-medium">{shortTitle(event.title)}</p>
                <span className={`chip mt-1 ${calendarTint(event.calendar)}`}>
                  {event.calendar}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
