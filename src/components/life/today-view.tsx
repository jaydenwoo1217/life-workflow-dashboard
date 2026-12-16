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
      brandAside={
        <div>
          <p className="font-display text-3xl text-[var(--ink)]">{clock}</p>
          <p className="text-sm text-[var(--ink-soft)]">{day}</p>
          <p className="mt-1 text-xs text-[var(--moss)]">Australia/Sydney</p>
        </div>
      }
    >
      {loading ? (
        <p className="text-sm text-[var(--ink-soft)]">Loading your orbit…</p>
      ) : null}
      {error ? (
        <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      ) : null}

      {!loading && !error ? (
        <div className="space-y-12">
          <section className="animate-rise">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--moss)]">
              Next up
            </p>
            {nextUp ? (
              <div className="mt-3">
                <h1 className="font-display text-3xl leading-tight text-[var(--ink)] sm:text-4xl">
                  {shortTitle(nextUp.title)}
                </h1>
                <p className="mt-2 text-[var(--ink-soft)]">
                  {formatEventRange(nextUp.start, nextUp.end, nextUp.allDay)}
                  {nextUp.location ? ` · ${nextUp.location}` : ""}
                  {` · ${nextUp.calendar}`}
                </p>
              </div>
            ) : (
              <h1 className="mt-3 font-display text-3xl text-[var(--ink)]">
                Clear sky — nothing left today
              </h1>
            )}
            {calendar?.source === "sample" ? (
              <p className="mt-4 text-xs text-[var(--ink-soft)]">
                Sample schedule from your calendars. Live Google sync unlocks
                when Calendar secrets are set.
              </p>
            ) : (
              <p className="mt-4 text-xs text-[var(--moss)]">Live from Google Calendar</p>
            )}
          </section>

          <Section
            title="Today’s timeline"
            subtitle="School blocks, rituals, and evening plans"
            action={
              <Link
                href="/calendar"
                className="text-sm text-[var(--ink-soft)] hover:text-[var(--ink)]"
              >
                Full week
              </Link>
            }
          >
            {todayEvents.length === 0 ? (
              <EmptyLine text="No events for today yet." />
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

          <Section
            title="Goals pulse"
            subtitle={`${avgProgress}% average · ${goals.length} active`}
            action={
              <Link
                href="/goals"
                className="text-sm text-[var(--ink-soft)] hover:text-[var(--ink)]"
              >
                Open goals
              </Link>
            }
          >
            <div className="space-y-4">
              {goals.slice(0, 4).map((goal) => (
                <div key={goal.id} className="group">
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <p className="text-sm font-medium text-[var(--ink)]">
                      {goal.title}
                    </p>
                    <span className="text-xs tabular-nums text-[var(--ink-soft)]">
                      {goal.currentPercent}%
                    </span>
                  </div>
                  <Progress value={goal.currentPercent} className="h-1.5" />
                </div>
              ))}
            </div>
          </Section>

          <Section
            title="Grok bots"
            subtitle="Agents wired into this workflow"
            action={
              <Link
                href="/bots"
                className="text-sm text-[var(--ink-soft)] hover:text-[var(--ink)]"
              >
                Manage
              </Link>
            }
          >
            <ul className="divide-y divide-black/6">
              {bots.map((bot) => (
                <li
                  key={bot.id}
                  className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="font-medium text-[var(--ink)]">{bot.name}</p>
                    <p className="text-sm text-[var(--ink-soft)]">{bot.role}</p>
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
            action={
              <Link
                href="/exams"
                className="text-sm text-[var(--ink-soft)] hover:text-[var(--ink)]"
              >
                Open marks
              </Link>
            }
          >
            <p className="text-sm text-[var(--ink-soft)]">
              Block 1 subjects are ready for scores — English, Ext Maths,
              Physics, Legal. Drop marks in when results land.
            </p>
          </Section>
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
        <p className={`text-sm font-medium ${active ? "text-[var(--moss)]" : "text-[var(--ink)]"}`}>
          {shortTitle(event.title)}
        </p>
        <p className="text-xs text-[var(--ink-soft)]">
          {[event.location, event.calendar].filter(Boolean).join(" · ")}
        </p>
      </div>
    </li>
  );
}

function EmptyLine({ text }: { text: string }) {
  return <p className="text-sm text-[var(--ink-soft)]">{text}</p>;
}

export function WeekHint({ events }: { events: CalendarEvent[] }) {
  const grouped = events.reduce<Record<string, CalendarEvent[]>>((acc, e) => {
    const key = eventDayKey(e.start);
    (acc[key] ??= []).push(e);
    return acc;
  }, {});
  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([key, list]) => (
        <div key={key}>
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--moss)]">
            {dayLabel(list[0]!.start)}
          </p>
          <ul className="space-y-2">
            {list.map((event) => (
              <li key={event.id} className="flex gap-4 text-sm">
                <span className="w-28 shrink-0 tabular-nums text-[var(--ink-soft)]">
                  {formatEventRange(event.start, event.end, event.allDay)}
                </span>
                <span>
                  <span className="font-medium text-[var(--ink)]">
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
