"use client";

import { useEffect, useMemo, useState } from "react";
import { Shell } from "./shell";
import { CALENDAR_COLORS } from "@/lib/calendar-seed";
import { useClientValue } from "@/lib/client-store";
import { eventInSpace, useSpace } from "@/lib/space";
import { eventDayKey, formatEventTime, sydneyTodayKey } from "@/lib/format";
import type { CalendarEvent, CalendarPayload } from "@/lib/types";

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6);
const PX = 48;

function mondayOf(dayKey: string) {
  const d = new Date(`${dayKey}T12:00:00+11:00`);
  const wd = d.getUTCDay();
  const diff = wd === 0 ? -6 : 1 - wd;
  d.setUTCDate(d.getUTCDate() + diff);
  return d.toISOString().slice(0, 10);
}

function addDays(day: string, n: number) {
  const d = new Date(`${day}T12:00:00+11:00`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function minutesFrom6(iso: string) {
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat("en-AU", {
    timeZone: "Australia/Sydney",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return hour * 60 + minute - 6 * 60;
}

function isRoutine(title: string) {
  return /^(sleep|get ready|wind down)$/i.test(title);
}

function layoutDay(events: CalendarEvent[]) {
  const sorted = [...events].sort((a, b) => a.start.localeCompare(b.start));
  const placed: { event: CalendarEvent; col: number; cols: number }[] = [];
  for (const event of sorted) {
    const start = new Date(event.start).getTime();
    const end = new Date(event.end).getTime();
    const overlapping = placed.filter((p) => {
      const ps = new Date(p.event.start).getTime();
      const pe = new Date(p.event.end).getTime();
      return ps < end && pe > start;
    });
    const used = new Set(overlapping.map((p) => p.col));
    let col = 0;
    while (used.has(col)) col += 1;
    placed.push({ event, col, cols: 1 });
    const group = placed.filter((p) => {
      const ps = new Date(p.event.start).getTime();
      const pe = new Date(p.event.end).getTime();
      return ps < end && pe > start;
    });
    const cols = Math.max(...group.map((p) => p.col)) + 1;
    for (const p of group) p.cols = Math.max(p.cols, cols);
  }
  return placed;
}

export function CalendarView() {
  const today = useClientValue(sydneyTodayKey, "");
  const [weekOffset, setWeekOffset] = useState(0);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loadedWeek, setLoadedWeek] = useState("");
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [routines, setRoutines] = useState(false);
  const [selected, setSelected] = useState<CalendarEvent | null>(null);
  const { space } = useSpace();
  const weekStart = today ? addDays(mondayOf(today), weekOffset * 7) : "";
  const loading = Boolean(weekStart) && loadedWeek !== weekStart;

  useEffect(() => {
    if (!weekStart) return;
    let cancelled = false;
    fetch(`/api/calendar?days=7&start=${weekStart}T00:00:00%2B11:00`)
      .then((r) => r.json())
      .then((json: CalendarPayload) => {
        if (cancelled) return;
        setEvents(json.events ?? []);
        setLoadedWeek(weekStart);
      })
      .catch(() => {
        if (!cancelled) setLoadedWeek(weekStart);
      });
    return () => {
      cancelled = true;
    };
  }, [weekStart]);

  const days = useMemo(
    () => (weekStart ? Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)) : []),
    [weekStart],
  );

  const visible = events.filter((e) => {
    if (!eventInSpace(e, space)) return false;
    if (hidden[e.calendar]) return false;
    if (!routines && isRoutine(e.title)) return false;
    return true;
  });

  async function save(event: CalendarEvent) {
    setSelected(event);
    setEvents((prev) => prev.map((e) => (e.id === event.id ? event : e)));
    await fetch("/api/calendar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(event),
    });
  }

  return (
    <Shell>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="rounded-full border border-[var(--border)] px-3 py-1 text-sm"
          onClick={() => setWeekOffset(0)}
        >
          Today
        </button>
        <button
          type="button"
          className="rounded-full px-2 py-1 text-lg"
          onClick={() => setWeekOffset((offset) => offset - 1)}
        >
          ‹
        </button>
        <button
          type="button"
          className="rounded-full px-2 py-1 text-lg"
          onClick={() => setWeekOffset((offset) => offset + 1)}
        >
          ›
        </button>
        <p className="text-lg font-medium">
          {weekStart
            ? new Date(`${weekStart}T12:00:00+11:00`).toLocaleDateString("en-AU", {
                month: "long",
                year: "numeric",
                timeZone: "Australia/Sydney",
              })
            : ""}
        </p>
        <label className="ml-auto flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
          <input
            type="checkbox"
            checked={routines}
            onChange={(e) => setRoutines(e.target.checked)}
          />
          Routines
        </label>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {Object.entries(CALENDAR_COLORS)
          .filter(([name]) =>
            events.some((e) => e.calendar === name && eventInSpace(e, space)),
          )
          .map(([name, color]) => (
          <button
            key={name}
            type="button"
            onClick={() =>
              setHidden((h) => ({ ...h, [name]: !h[name] }))
            }
            className="flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs"
            style={{ opacity: hidden[name] ? 0.35 : 1 }}
          >
            <span
              className="size-2.5 rounded-sm"
              style={{ background: color }}
            />
            {name}
          </button>
        ))}
      </div>

      {loading ? <p className="text-sm text-[var(--muted-foreground)]">Loading</p> : null}

      <div className="overflow-auto rounded-xl border border-[var(--border)] bg-white">
        <div className="grid min-w-[720px]" style={{ gridTemplateColumns: "56px repeat(7, 1fr)" }}>
          <div className="border-b border-[var(--border)]" />
          {days.map((day) => {
            const label = new Date(`${day}T12:00:00+11:00`).toLocaleDateString("en-AU", {
              weekday: "short",
              day: "numeric",
              timeZone: "Australia/Sydney",
            });
            return (
              <div
                key={day}
                className={`border-b border-l border-[var(--border)] px-2 py-2 text-center text-sm ${
                  day === today ? "font-medium text-[#1a73e8]" : ""
                }`}
              >
                {label}
              </div>
            );
          })}

          <div className="border-b border-[var(--border)]" />
          {days.map((day) => (
            <div key={`all-${day}`} className="min-h-8 border-b border-l border-[var(--border)] p-1">
              {visible
                .filter((e) => e.allDay && eventDayKey(e.start) === day)
                .map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => setSelected(e)}
                    className="mb-1 block w-full truncate rounded px-1 text-left text-[11px] text-white"
                    style={{ background: CALENDAR_COLORS[e.calendar] ?? "#1a73e8" }}
                  >
                    {e.title}
                  </button>
                ))}
            </div>
          ))}

          <div className="relative" style={{ height: HOURS.length * PX }}>
            {HOURS.map((h) => (
              <div
                key={h}
                className="absolute right-1 text-[10px] text-[var(--muted-foreground)]"
                style={{ top: (h - 6) * PX - 6 }}
              >
                {h === 12 ? "12 pm" : h > 12 ? `${h - 12} pm` : `${h} am`}
              </div>
            ))}
          </div>
          {days.map((day) => (
            <div
              key={`col-${day}`}
              className="relative border-l border-[var(--border)]"
              style={{ height: HOURS.length * PX }}
            >
              {HOURS.map((h) => (
                <div
                  key={h}
                  className="absolute inset-x-0 border-t border-[#f1f3f4]"
                  style={{ top: (h - 6) * PX }}
                />
              ))}
              {layoutDay(
                visible.filter((e) => !e.allDay && eventDayKey(e.start) === day),
              ).map(({ event: e, col, cols }) => {
                  const top = Math.max(0, minutesFrom6(e.start));
                  const end = Math.max(top + 20, minutesFrom6(e.end));
                  const width = 100 / cols;
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => setSelected(e)}
                      className="absolute overflow-hidden rounded px-1 py-0.5 text-left text-[11px] leading-tight text-white"
                      style={{
                        top: (top / 60) * PX,
                        height: Math.max(18, ((end - top) / 60) * PX - 2),
                        left: `calc(${col * width}% + 1px)`,
                        width: `calc(${width}% - 2px)`,
                        background: CALENDAR_COLORS[e.calendar] ?? "#1a73e8",
                      }}
                    >
                      <span className="font-medium">{e.title}</span>
                      <span className="block opacity-90">
                        {formatEventTime(e.start, false)}
                      </span>
                    </button>
                  );
                })}
            </div>
          ))}
        </div>
      </div>

      {selected ? (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/20 p-4 sm:items-center">
          <div className="w-full max-w-md rounded-2xl bg-white p-4 shadow-xl">
            <input
              className="w-full border-0 text-xl font-medium outline-none"
              value={selected.title}
              onChange={(e) => setSelected({ ...selected, title: e.target.value })}
              onBlur={() => save(selected)}
            />
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              {selected.calendar}
              {selected.location ? ` · ${selected.location}` : ""}
            </p>
            <textarea
              className="mt-3 min-h-24 w-full resize-none rounded-lg bg-[#f8f9fa] p-2 text-sm outline-none"
              placeholder="Notes"
              value={selected.description ?? ""}
              onChange={(e) =>
                setSelected({ ...selected, description: e.target.value })
              }
              onBlur={() => save(selected)}
            />
            <button
              type="button"
              className="mt-3 text-sm text-[#1a73e8]"
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </Shell>
  );
}
