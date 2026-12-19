"use client";

import { useEffect, useMemo, useState } from "react";
import { Shell } from "./shell";
import { goalInSpace, useSpace } from "@/lib/space";
import type { Goal } from "@/lib/types";

export function GoalsView() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const { space } = useSpace();

  async function refresh() {
    const res = await fetch("/api/goals");
    const json = (await res.json()) as { goals: Goal[] };
    setGoals(json.goals);
    setOpenId((id) => id ?? json.goals[0]?.id ?? null);
  }

  useEffect(() => {
    refresh();
  }, []);

  const groups = useMemo(() => {
    const map = new Map<string, Goal[]>();
    for (const g of goals) {
      if (!goalInSpace(g, space)) continue;
      const list = map.get(g.category) ?? [];
      list.push(g);
      map.set(g.category, list);
    }
    return [...map.entries()];
  }, [goals, space]);

  const visibleGoals = goals.filter((g) => goalInSpace(g, space));
  const active =
    visibleGoals.find((g) => g.id === openId) ?? visibleGoals[0] ?? null;

  async function toggle(stepId: string, done: boolean) {
    const res = await fetch("/api/goals", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "toggle_step", stepId, done }),
    });
    const json = (await res.json()) as { goal: Goal };
    setGoals((prev) => prev.map((g) => (g.id === json.goal.id ? json.goal : g)));
  }

  async function saveGoal(goal: Goal) {
    await fetch("/api/goals", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: goal.id, title: goal.title, notes: goal.notes }),
    });
  }

  async function addStep(goal: Goal, title: string) {
    if (!title.trim()) return;
    const res = await fetch("/api/goals", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "add_step", goalId: goal.id, title: title.trim() }),
    });
    const json = (await res.json()) as { goal: Goal };
    setGoals((prev) => prev.map((g) => (g.id === json.goal.id ? json.goal : g)));
  }

  return (
    <Shell>
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <div className="space-y-4">
          {groups.map(([category, list]) => (
            <div key={category}>
              <p className="mb-1 px-2 text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
                {category}
              </p>
              {list.map((goal) => (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => setOpenId(goal.id)}
                  className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${
                    goal.id === openId ? "bg-[#e8f0fe] text-[#1967d2]" : "hover:bg-white"
                  }`}
                >
                  {goal.title}
                  <span className="mt-0.5 block text-xs text-[var(--muted-foreground)]">
                    {goal.steps.filter((s) => s.done).length}/{goal.steps.length}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>

        {active ? (
          <div className="rounded-xl border border-[var(--border)] bg-white p-5">
            <input
              className="doc-title text-[1.6rem]"
              value={active.title}
              onChange={(e) =>
                setGoals((prev) =>
                  prev.map((g) =>
                    g.id === active.id ? { ...g, title: e.target.value } : g,
                  ),
                )
              }
              onBlur={() => active && saveGoal(active)}
            />
            <textarea
              className="mt-2 w-full resize-none border-0 bg-transparent text-sm text-[var(--muted-foreground)] outline-none"
              rows={2}
              value={active.notes}
              onChange={(e) =>
                setGoals((prev) =>
                  prev.map((g) =>
                    g.id === active.id ? { ...g, notes: e.target.value } : g,
                  ),
                )
              }
              onBlur={() => active && saveGoal(active)}
            />
            <ul className="mt-4 space-y-1">
              {active.steps.map((step) => (
                <li key={step.id}>
                  <label className="flex cursor-pointer items-start gap-2 rounded-lg px-1 py-1.5 hover:bg-[#f8f9fa]">
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={step.done}
                      onChange={() => toggle(step.id, !step.done)}
                    />
                    <span className={step.done ? "text-[var(--muted-foreground)] line-through" : ""}>
                      {step.title}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <input
              className="mt-3 w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm"
              placeholder="Add a step"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const value = e.currentTarget.value;
                  e.currentTarget.value = "";
                  addStep(active, value);
                }
              }}
            />
          </div>
        ) : null}
      </div>
    </Shell>
  );
}
