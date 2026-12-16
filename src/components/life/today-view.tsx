"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { parseISO } from "date-fns";
import { Shell } from "./shell";
import { Section } from "./section";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  dayLabel,
  eventDayKey,
  formatClock,
  formatDayHeading,
  formatEventRange,
  shortTitle,
  sydneyTodayKey,
} from "@/lib/format";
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
    const events = calendar?.events ?? [];
    return events.filter((e) => eventDayKey(e.start) === todayKey);
  }, [calendar, todayKey]);

  const nextUp = useMemo(() => {
    const now = Date.now();
    return (
      todayEvents.find((e) => parseISO(e.end).getTime() > now) ??
      todayEvents[0] ??
      null
    );
  }, [todayEvents]);

  const avgProgress =
    goals.length === 0
      ? 0
      : Math.round(
          goals.reduce((sum, g) => sum + g.currentPercent, 0) / goals.length,
        );

  return (
    <Shell
      title="Today"
      subtitle="School blocks, rituals, coaches — your glass planner"
      brandAside={
        <div className="glass-card px-4 py-3 text-right">
          <p className="led-number text-2xl">{clock || "––:––"}</p>
          <p className="text-sm text-[var(--ink-soft)]">{day}</p>
          <p className="mt-0.5 text-[11px] text-[var(--pink)]">Australia/Sydney</p>
        </div>
      }
    >
      {loading ? (
        <p className="text-sm text-[var(--ink-soft)]">Loading your orbit…</p>
      ) : null}
      {error ? (
        <p className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      {!loading && !error ? (
        <div className="grid gap-4 lg:grid-cols-12">
          <section className="glass-card animate-rise p-5 sm:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--pink)]">
                Next up
              </p>
              <span className="pill-chip">AI day coach</span>
            </div>
            {nextUp ? (
              <div className="mt-3">
                <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
                  {shortTitle(nextUp.title)}
                </h2>
                <p className="mt-2 text-[var(--ink-soft)]">
                  {formatEventRange(nextUp.start, nextUp.end, nextUp.allDay)}
                  {nextUp.location ? ` · ${nextUp.location}` : ""}
                  {` · ${nextUp.calendar}`}
                </p>
                <div className="mt-5 inline-flex rounded-full pink-cta px-5 py-2 text-sm">
                  Getting there ↑
                </div>
              </div>
            ) : (
              <h2 className="mt-3 text-3xl font-semibold text-white">
                Clear sky — nothing left today
              </h2>
            )}
            {calendar?.source === "sample" ? (
              <p className="mt-4 text-xs text-[var(--ink-soft)]">
                Sample schedule from your calendars. Live Google sync unlocks
                when Calendar secrets are set.
              </p>
            ) : (
              <p className="mt-4 text-xs text-[var(--pink)]">Live from Google Calendar</p>
            )}
          </section>

          <section className="glass-card animate-rise-delay p-5 sm:p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink-soft)]">
                Goals pulse
              </p>
              <span className="pill-chip">AI goals coach</span>
            </div>
            <p className="led-number mt-3 text-5xl">{avgProgress}%</p>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              average · {goals.length} active
            </p>
            <div className="mt-5 space-y-3">
              {goals.slice(0, 3).map((goal) => (
                <div key={goal.id}>
                  <div className="mb-1 flex justify-between gap-2 text-xs">
                    <span className="truncate text-white/90">{goal.title}</span>
                    <span className="tabular-nums text-[var(--ink-soft)]">
                      {goal.currentPercent}%
                    </span>
                  </div>
                  <Progress value={goal.currentPercent} className="h-1.5" />
                </div>
              ))}
            </div>
            <Link
              href="/goals"
              className="mt-4 inline-block text-sm text-[var(--pink)] underline-offset-2 hover:underline"
            >
              Open goals
            </Link>
          </section>

          <div className="lg:col-span-7">
            <Section
              title="Today’s timeline"
              subtitle="School blocks, rituals, and evening plans"
              chip="TIMESLOTTING"
              action={
                <Link
                  href="/calendar"
                  className="text-sm text-[var(--pink)] underline-offset-2 hover:underline"
                >
                  Full week
                </Link>
              }
            >
              {todayEvents.length === 0 ? (
                <p className="text-sm text-[var(--ink-soft)]">No events for today yet.</p>
              ) : (
                <ol className="timeline">
                  {todayEvents.map((event, index) => (
                    <TimelineRow
                      key={event.id}
                      event={event}
                      active={nextUp?.id === event.id}
                      delay={index}
                    />
                  ))}
                </ol>
              )}
            </Section>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-5">
            <Section
              title="Coaches"
              subtitle="Grok bots wired into this workflow"
              chip="AI coaches"
              action={
                <Link
                  href="/bots"
                  className="text-sm text-[var(--pink)] underline-offset-2 hover:underline"
                >
                  Manage
                </Link>
              }
            >
              <ul className="space-y-3">
                {bots.map((bot) => (
                  <li
                    key={bot.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5"
                  >
                    <div>
                      <p className="font-medium text-white">{bot.name}</p>
                      <p className="text-xs text-[var(--ink-soft)]">{bot.role}</p>
                    </div>
                    <Badge
                      variant="secondary"
                      className="shrink-0 capitalize"
                    >
                      {bot.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            </Section>

            <Section
              title="Exams & marks"
              subtitle="Separate space for assessment scores"
              chip="Marks"
              action={
                <Link
                  href="/exams"
                  className="text-sm text-[var(--pink)] underline-offset-2 hover:underline"
                >
                  Open marks
                </Link>
              }
            >
              <p className="text-sm text-[var(--ink-soft)]">
                Block 1 subjects are ready for scores — English, Ext Maths,
                Physics, Legal.
              </p>
              <div className="mt-4 inline-flex rounded-full pink-cta px-4 py-2 text-sm">
                Drop marks in
              </div>
            </Section>
          </div>
        </div>
      ) : null}
    </Shell>
  );
}

function TimelineRow({
  event,
  active,
  delay,
}: {
  event: CalendarEvent;
  active: boolean;
  delay: number;
}) {
  return (
    <li
      className="timeline-row"
      style={{ animationDelay: `${80 + delay * 40}ms` }}
    >
      <div className="timeline-time">
        {formatEventRange(event.start, event.end, event.allDay)}
      </div>
      <div className={`timeline-dot ${active ? "timeline-dot-active" : ""}`} />
      <div>
        <p
          className={`text-sm font-medium ${
            active ? "text-[var(--pink)]" : "text-white"
          }`}
        >
          {shortTitle(event.title)}
        </p>
        <p className="text-xs text-[var(--ink-soft)]">
          {[event.location, event.calendar].filter(Boolean).join(" · ")}
        </p>
      </div>
    </li>
  );
}

export function WeekHint({ events }: { events: CalendarEvent[] }) {
  const grouped = events.reduce<Record<string, CalendarEvent[]>>((acc, e) => {
    const key = eventDayKey(e.start);
    (acc[key] ??= []).push(e);
    return acc;
  }, {});
  return (
    <div className="space-y-5">
      {Object.entries(grouped).map(([key, list]) => (
        <div
          key={key}
          className="rounded-2xl border border-white/10 bg-white/5 p-3.5"
        >
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--pink)]">
            {dayLabel(list[0]!.start)}
          </p>
          <ul className="space-y-2">
            {list.map((event) => (
              <li key={event.id} className="flex gap-3 text-sm">
                <span className="w-28 shrink-0 tabular-nums text-[var(--ink-soft)]">
                  {formatEventRange(event.start, event.end, event.allDay)}
                </span>
                <span>
                  <span className="font-medium text-white">
                    {shortTitle(event.title)}
                  </span>
                  <span className="text-[var(--ink-soft)]">
                    {" "}
                    · {event.calendar}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
