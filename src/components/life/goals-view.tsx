"use client";

import { useEffect, useState } from "react";
import { Shell } from "./shell";
import { Section } from "./section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import type { Goal } from "@/lib/types";

export function GoalsView() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("study");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const res = await fetch("/api/goals");
    if (!res.ok) throw new Error("Could not load goals.");
    const json = (await res.json()) as { goals: Goal[] };
    setGoals(json.goals);
  }

  useEffect(() => {
    refresh()
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  }, []);

  async function addGoal() {
    if (!title.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: title.trim(), category, currentPercent: 0 }),
      });
      if (!res.ok) throw new Error("Could not add goal.");
      setTitle("");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function patchGoal(goal: Goal, patch: Partial<Goal>) {
    setBusy(true);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: goal.id, ...patch }),
      });
      if (!res.ok) throw new Error("Could not update goal.");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function removeGoal(id: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/goals?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Could not delete goal.");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell
      title="Goals"
      subtitle="Clean progress — study, body, and life"
    >
      <Section title="Your pillars" chip="AI goals coach">
        {loading ? (
          <p className="text-sm text-[var(--ink-soft)]">Loading goals…</p>
        ) : null}
        {error ? (
          <p className="mb-4 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </p>
        ) : null}

        <div className="mb-8 space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-sm font-medium text-white">Add a goal</p>
          <Input
            placeholder="What are you building toward?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            {["study", "body", "life"].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-full px-3 py-1 text-xs capitalize ${
                  category === c
                    ? "pink-cta"
                    : "border border-white/15 bg-white/5 text-[var(--ink-soft)]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <Button className="pink-cta border-0" onClick={addGoal} disabled={busy || !title.trim()}>
            Add goal
          </Button>
        </div>

        <ul className="grid gap-4 md:grid-cols-2">
          {goals.map((goal) => (
            <li
              key={goal.id}
              className="rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--pink)]">
                    {goal.category}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-white">
                    {goal.title}
                  </h3>
                </div>
                <button
                  type="button"
                  className="text-xs text-[var(--ink-soft)] hover:text-red-300"
                  onClick={() => removeGoal(goal.id)}
                  disabled={busy}
                >
                  Remove
                </button>
              </div>
              <p className="led-number mt-3 text-3xl">{goal.currentPercent}%</p>
              <div className="mt-3 flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={goal.currentPercent}
                  onChange={(e) =>
                    patchGoal(goal, {
                      currentPercent: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[var(--pink)]"
                  disabled={busy}
                />
              </div>
              <Progress value={goal.currentPercent} className="mt-2 h-1.5" />
              <Textarea
                className="mt-3 border-white/15 bg-white/5"
                value={goal.notes}
                onChange={(e) =>
                  setGoals((prev) =>
                    prev.map((g) =>
                      g.id === goal.id ? { ...g, notes: e.target.value } : g,
                    ),
                  )
                }
                onBlur={() => patchGoal(goal, { notes: goal.notes })}
                rows={2}
              />
            </li>
          ))}
          {!loading && goals.length === 0 ? (
            <p className="text-sm text-[var(--ink-soft)]">
              No goals yet — add your first above.
            </p>
          ) : null}
        </ul>
      </Section>
    </Shell>
  );
}
