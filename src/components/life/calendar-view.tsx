"use client";

import { useEffect, useState } from "react";
import { Shell } from "./shell";
import { Section } from "./section";
import { WeekHint } from "./today-view";
import { Badge } from "@/components/ui/badge";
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
      subtitle="TIMESLOTTING · GYM · Events · EXAMS"
    >
      <Section
        title="Week ahead"
        chip="Calendar"
        action={
          data ? (
            <Badge variant="secondary">
              {data.source === "google" ? "Live Google" : "Sample schedule"}
            </Badge>
          ) : null
        }
      >
        {loading ? (
          <p className="text-sm text-[var(--ink-soft)]">Loading calendar…</p>
        ) : null}
        {error ? (
          <p className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </p>
        ) : null}
        {data?.message ? (
          <p className="mb-5 text-sm text-[var(--ink-soft)]">{data.message}</p>
        ) : null}
        <div className="mb-4 flex flex-wrap gap-2">
          {["Work", "School", "Gym", "Goals", "Life"].map((tag) => (
            <span key={tag} className="pill-chip">
              {tag}
            </span>
          ))}
        </div>
        {data ? <WeekHint events={data.events} /> : null}
        {!loading && data && data.events.length === 0 ? (
          <p className="text-sm text-[var(--ink-soft)]">No events this week.</p>
        ) : null}
      </Section>
    </Shell>
  );
}
