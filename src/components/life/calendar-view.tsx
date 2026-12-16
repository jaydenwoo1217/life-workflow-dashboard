"use client";

import { useEffect, useState } from "react";
import { Shell } from "./shell";
import { WeekHint } from "./today-view";
import type { CalendarPayload } from "@/lib/types";

export function CalendarView() {
  const [data, setData] = useState<CalendarPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/calendar?days=7")
      .then(async (res) => {
        if (!res.ok) throw new Error("Could not load calendar.");
        return (await res.json()) as CalendarPayload;
      })
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Shell
      title="My week"
      subtitle="TIMESLOTTING · GYM · Events · EXAMS — one quiet board"
    >
      <div className="orbit-card p-5">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {["Day", "Week", "Month"].map((tab, i) => (
            <span
              key={tab}
              className={`rounded-full px-3 py-1 text-xs ${
                i === 1
                  ? "bg-[var(--espresso)] text-[#fcfaf2]"
                  : "bg-[#efebe4] text-[var(--ink-soft)]"
              }`}
            >
              {tab}
            </span>
          ))}
          {data ? (
            <span className="chip chip-outline ml-auto">
              {data.source === "google" ? "Live Google" : "Sample schedule"}
            </span>
          ) : null}
        </div>
        {loading ? (
          <p className="text-sm text-[var(--ink-soft)]">Loading calendar…</p>
        ) : null}
        {error ? (
          <p className="rounded-2xl bg-[var(--blush)] px-4 py-3 text-sm">
            {error}
          </p>
        ) : null}
        {data?.message ? (
          <p className="mb-4 text-sm text-[var(--ink-soft)]">{data.message}</p>
        ) : null}
        {data ? <WeekHint events={data.events} /> : null}
      </div>
    </Shell>
  );
}
