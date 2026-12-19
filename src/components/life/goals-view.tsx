"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Shell } from "./shell";
import { Progress } from "@/components/ui/progress";
import { useClientSnapshot } from "@/lib/client-store";
import { useSpace } from "@/lib/space";
import {
  addSummerGoal,
  getSummerGoalsServerSnapshot,
  getSummerGoalsSnapshot,
  goalProgress,
  isGoalComplete,
  resetSummerGoals,
  subscribeSummerGoals,
  updateSummerGoal,
  type SummerGoal,
} from "@/lib/summer-goals";

function formatDeadline(value: string | null) {
  if (!value) return null;
  return new Date(`${value}T12:00:00+11:00`).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Australia/Sydney",
  });
}

export function GoalsView() {
  const { space } = useSpace();
  const goals = useClientSnapshot(
    subscribeSummerGoals,
    getSummerGoalsSnapshot,
    getSummerGoalsServerSnapshot,
  );
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const titleRef = useRef<HTMLTextAreaElement>(null);

  const visible = useMemo(
    () => goals.filter((goal) => goal.space === space),
    [goals, space],
  );
  const completed = visible.filter((goal) => isGoalComplete(goal)).length;
  const overall =
    visible.length === 0
      ? 0
      : Math.round(
          visible.reduce((sum, goal) => sum + goalProgress(goal), 0) /
            visible.length,
        );
  const active = visible.find((goal) => goal.id === openId) ?? visible[0] ?? null;

  useEffect(() => {
    const node = titleRef.current;
    if (!node) return;
    const fit = () => {
      node.style.height = "auto";
      node.style.height = `${node.scrollHeight}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [active?.id, active?.title]);

  function patch(goal: SummerGoal, next: Partial<SummerGoal>) {
    updateSummerGoal(goal.id, next);
  }

  return (
    <Shell>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
            Summer 2026–27
          </p>
          <h1 className="text-2xl font-medium tracking-tight">Goals</h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            {space === "academics" ? "Academics" : "Personal"} · {completed}/
            {visible.length} complete · saved on this device
          </p>
        </div>
        <button
          type="button"
          className="rounded-full border border-[var(--border)] px-3 py-1.5 text-sm hover:bg-white"
          onClick={() => {
            if (
              window.confirm(
                "Reset every summer goal on this device back to the original seed list?",
              )
            ) {
              resetSummerGoals();
            }
          }}
        >
          Reset to seed
        </button>
      </div>

      <div className="mb-5 rounded-xl border border-[var(--border)] bg-white p-4">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span>Season progress</span>
          <span className="text-[var(--muted-foreground)]">{overall}%</span>
        </div>
        <Progress value={overall} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <div className="order-2 space-y-2 lg:order-1">
          {visible.map((goal) => {
            const selected = goal.id === active?.id;
            const progress = goalProgress(goal);
            return (
              <button
                key={goal.id}
                type="button"
                onClick={() => setOpenId(goal.id)}
                className={`block w-full rounded-xl border px-3 py-3 text-left ${
                  selected
                    ? "border-[#d2e3fc] bg-[#e8f0fe]"
                    : "border-[var(--border)] bg-white hover:bg-[#f8f9fa]"
                }`}
              >
                <span
                  className={`block text-sm ${
                    isGoalComplete(goal)
                      ? "text-[var(--muted-foreground)] line-through"
                      : "font-medium"
                  }`}
                >
                  {goal.title}
                </span>
                <span className="mt-1 block text-xs text-[var(--muted-foreground)]">
                  {progress}%
                  {goal.deadline ? ` · ${formatDeadline(goal.deadline)}` : ""}
                </span>
              </button>
            );
          })}

          <form
            className="flex gap-2 pt-1"
            onSubmit={(event) => {
              event.preventDefault();
              addSummerGoal(space, draft);
              setDraft("");
            }}
          >
            <input
              className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm"
              placeholder={
                space === "academics" ? "Add academic goal" : "Add personal goal"
              }
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button
              type="submit"
              className="rounded-lg bg-[#1a73e8] px-3 py-2 text-sm text-white"
            >
              Add
            </button>
          </form>
        </div>

        {active ? (
          <article className="order-1 rounded-xl border border-[var(--border)] bg-white p-5 lg:order-2">
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                className="mt-2"
                checked={isGoalComplete(active)}
                onChange={() => {
                  if (isGoalComplete(active)) {
                    patch(active, {
                      done: false,
                      current:
                        active.target !== null ? 0 : active.current,
                      steps: active.steps.map((step) => ({
                        ...step,
                        done: false,
                      })),
                    });
                    return;
                  }
                  patch(active, { done: true });
                }}
              />
              <textarea
                ref={titleRef}
                className="doc-title min-h-0 resize-none overflow-hidden text-[1.35rem] leading-tight sm:text-[1.6rem]"
                rows={1}
                value={active.title}
                onChange={(event) =>
                  patch(active, { title: event.target.value })
                }
              />
            </label>
            <textarea
              className="mt-3 w-full resize-none rounded-lg bg-[#f8f9fa] p-3 text-sm text-[var(--muted-foreground)] outline-none"
              rows={3}
              value={active.notes}
              onChange={(event) => patch(active, { notes: event.target.value })}
            />
            {active.deadline ? (
              <p className="mt-3 text-sm text-[var(--muted-foreground)]">
                Target date · {formatDeadline(active.deadline)}
              </p>
            ) : null}

            {active.target ? (
              <div className="mt-4 rounded-lg bg-[#f8f9fa] p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm">
                    {active.current ?? 0}/{active.target} {active.unit}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="rounded-full border border-[var(--border)] bg-white px-2 py-0.5 text-sm"
                      onClick={() =>
                        patch(active, {
                          current: Math.max(0, (active.current ?? 0) - 1),
                          done: false,
                        })
                      }
                    >
                      −
                    </button>
                    <button
                      type="button"
                      className="rounded-full border border-[var(--border)] bg-white px-2 py-0.5 text-sm"
                      onClick={() => {
                        const current = (active.current ?? 0) + 1;
                        patch(active, {
                          current,
                          done: current >= (active.target ?? 0),
                        });
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="mt-2">
                  <Progress value={goalProgress(active)} />
                </div>
              </div>
            ) : null}

            {active.steps.length > 0 ? (
              <ul className="mt-4 space-y-1">
                {active.steps.map((step) => (
                  <li key={step.id}>
                    <label className="flex cursor-pointer items-start gap-2 rounded-lg px-1 py-1.5 hover:bg-[#f8f9fa]">
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={step.done}
                        onChange={() =>
                          updateSummerGoal(active.id, (goal) => {
                            const steps = goal.steps.map((item) =>
                              item.id === step.id
                                ? { ...item, done: !item.done }
                                : item,
                            );
                            return {
                              ...goal,
                              steps,
                              done: steps.every((item) => item.done),
                            };
                          })
                        }
                      />
                      <input
                        className={`w-full bg-transparent text-sm outline-none ${
                          step.done
                            ? "text-[var(--muted-foreground)] line-through"
                            : ""
                        }`}
                        value={step.title}
                        onChange={(event) =>
                          updateSummerGoal(active.id, (goal) => ({
                            ...goal,
                            steps: goal.steps.map((item) =>
                              item.id === step.id
                                ? { ...item, title: event.target.value }
                                : item,
                            ),
                          }))
                        }
                      />
                    </label>
                  </li>
                ))}
              </ul>
            ) : null}

            <form
              className="mt-3"
              onSubmit={(event) => {
                event.preventDefault();
                const form = event.currentTarget;
                const input = form.elements.namedItem("step") as HTMLInputElement;
                const title = input.value.trim();
                if (!title) return;
                updateSummerGoal(active.id, (goal) => ({
                  ...goal,
                  done: false,
                  steps: [
                    ...goal.steps,
                    { id: `${goal.id}-${Date.now()}`, title, done: false },
                  ],
                }));
                input.value = "";
              }}
            >
              <input
                name="step"
                className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm"
                placeholder="Add a step"
              />
            </form>
          </article>
        ) : (
          <p className="text-sm text-[var(--muted-foreground)]">
            No goals in this space yet.
          </p>
        )}
      </div>
    </Shell>
  );
}
