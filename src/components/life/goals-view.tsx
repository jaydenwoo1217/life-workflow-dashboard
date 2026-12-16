"use client";

import { useEffect, useMemo, useState } from "react";
import { Shell, PageAction } from "./shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  goalHeadline,
  milestoneSegments,
  monthBars,
  nextStep,
  paceChip,
  paceLabel,
} from "@/lib/progress";
import { formatMarkDate } from "@/lib/format";
import type { Goal } from "@/lib/types";

export function GoalsView() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [stepTitle, setStepTitle] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const res = await fetch("/api/goals");
    if (!res.ok) throw new Error("Could not load goals.");
    const json = (await res.json()) as { goals: Goal[] };
    setGoals(json.goals);
    setActiveId((prev) => prev ?? json.goals[0]?.id ?? null);
  }

  useEffect(() => {
    refresh()
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  }, []);

  const active = useMemo(
    () => goals.find((g) => g.id === activeId) ?? goals[0] ?? null,
    [goals, activeId],
  );

  async function addGoal() {
    if (!title.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: title.trim(), category: "study" }),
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

  async function toggleStep(stepId: string, done: boolean) {
    setBusy(true);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "toggle_step", stepId, done }),
      });
      if (!res.ok) throw new Error("Could not update step.");
      const json = (await res.json()) as { goal: Goal };
      setGoals((prev) => prev.map((g) => (g.id === json.goal.id ? json.goal : g)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function addStep() {
    if (!active || !stepTitle.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "add_step",
          goalId: active.id,
          title: stepTitle.trim(),
        }),
      });
      if (!res.ok) throw new Error("Could not add step.");
      const json = (await res.json()) as { goal: Goal };
      setGoals((prev) => prev.map((g) => (g.id === json.goal.id ? json.goal : g)));
      setStepTitle("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell
      title="Goals"
      subtitle="Three to five is plenty. Small steps count."
      action={<PageAction>+ Add a goal</PageAction>}
    >
      {loading ? (
        <p className="text-sm text-[var(--ink-soft)]">Loading goals…</p>
      ) : null}
      {error ? (
        <p className="mb-4 rounded-2xl bg-[var(--blush)] px-4 py-3 text-sm">
          {error}
        </p>
      ) : null}

      <div className="mb-6 flex flex-wrap gap-2">
        <Input
          className="max-w-xs bg-white"
          placeholder="New goal title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Button
          className="rounded-full bg-[var(--espresso)] text-[#fcfaf2]"
          onClick={addGoal}
          disabled={busy || !title.trim()}
        >
          Add
        </Button>
      </div>

      {active ? (
        <div className="orbit-card mb-6 p-5 animate-rise">
          <div className="mb-4 flex flex-wrap gap-2">
            {goals.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveId(g.id)}
                className={`rounded-full px-3 py-1.5 text-xs ${
                  g.id === active.id
                    ? "bg-[var(--espresso)] text-[#fcfaf2]"
                    : "bg-[#efebe4] text-[var(--ink-soft)]"
                }`}
              >
                {g.title}
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip chip-outline capitalize">{active.category}</span>
                {active.deadline ? (
                  <span className="chip chip-outline">
                    By {formatMarkDate(active.deadline)}
                  </span>
                ) : null}
                <span className={paceChip(active.pace)}>
                  {paceLabel(active.pace)}
                </span>
              </div>
              <p className="font-display mt-3 text-4xl tracking-tight">
                {goalHeadline(active)}
              </p>
              <p className="mt-1 text-sm text-[var(--ink-soft)]">
                {active.currentPercent}% complete · next step keeps you moving
              </p>

              <div className="mt-5">
                <p className="section-label mb-2">Milestones</p>
                <div className="milestone-track">
                  {milestoneSegments(active).map((seg, i) => (
                    <div key={i} className="text-center">
                      <div
                        className={`milestone-seg ${
                          seg.done
                            ? "milestone-seg-done"
                            : seg.next
                              ? "milestone-seg-next"
                              : ""
                        }`}
                      />
                      <p className="mt-1 text-[10px] text-[var(--ink-soft)]">
                        {seg.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <p className="section-label mb-2">Next steps</p>
                <ul className="space-y-2">
                  {active.steps.map((step) => (
                    <li key={step.id}>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => toggleStep(step.id, !step.done)}
                        className={`task-pill w-full text-left ${
                          step.done ? "task-pill-done" : ""
                        }`}
                      >
                        <span
                          className={`check-circle ${
                            step.done ? "check-circle-done" : ""
                          }`}
                        />
                        <span className="flex-1">{step.title}</span>
                        {step.dueOn ? (
                          <span className="text-[11px] opacity-70">
                            {formatMarkDate(step.dueOn)}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex gap-2">
                  <Input
                    className="bg-white"
                    placeholder="Add a step"
                    value={stepTitle}
                    onChange={(e) => setStepTitle(e.target.value)}
                  />
                  <Button
                    variant="outline"
                    className="rounded-full"
                    onClick={addStep}
                    disabled={busy || !stepTitle.trim()}
                  >
                    Add
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl bg-[#efebe4] p-4">
                <p className="section-label mb-3">Each month</p>
                <div className="month-bars">
                  {monthBars(active).map((bar) => (
                    <div key={bar.label} className="flex h-full flex-1 flex-col justify-end">
                      <div
                        className={`month-bar ${
                          bar.kind === "current"
                            ? "month-bar-current"
                            : bar.kind === "ghost"
                              ? "month-bar-ghost"
                              : ""
                        }`}
                        style={{
                          height: `${
                            bar.kind === "ghost"
                              ? 40
                              : Math.min(100, Math.max(12, bar.value))
                          }%`,
                        }}
                      />
                      <p className="mt-1 text-center text-[10px] text-[var(--ink-soft)]">
                        {bar.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl bg-[#efebe4] p-4">
                <p className="section-label mb-2">Notes</p>
                <p className="text-sm text-[var(--ink-soft)]">{active.notes}</p>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <p className="section-label mb-3">All goals</p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {goals.map((goal) => {
          const next = nextStep(goal);
          return (
            <button
              key={goal.id}
              type="button"
              onClick={() => setActiveId(goal.id)}
              className="orbit-card p-4 text-left transition hover:-translate-y-0.5"
            >
              <div className="flex flex-wrap gap-1.5">
                <span className="chip chip-outline capitalize">{goal.category}</span>
                <span className={paceChip(goal.pace)}>{paceLabel(goal.pace)}</span>
              </div>
              <h3 className="mt-2 font-medium text-[var(--ink)]">{goal.title}</h3>
              <p className="font-display mt-2 text-2xl">{goalHeadline(goal)}</p>
              <div className="progress-thin mt-2">
                <span style={{ width: `${goal.currentPercent}%` }} />
              </div>
              <p className="mt-2 text-xs text-[var(--ink-soft)]">
                {goal.currentPercent}% · {goalHeadline(goal)}
                {goal.unit !== "steps" && goal.steps.length > 0
                  ? ` · ${goal.steps.filter((s) => s.done).length}/${goal.steps.length} checklist`
                  : ""}
              </p>
              {next ? (
                <p className="mt-3 text-sm text-[var(--ink)]">
                  <span className="text-[var(--ink-soft)]">Next step · </span>
                  {next.title}
                </p>
              ) : (
                <p className="mt-3 text-sm text-[var(--ink-soft)]">All steps done</p>
              )}
            </button>
          );
        })}
      </div>
    </Shell>
  );
}
