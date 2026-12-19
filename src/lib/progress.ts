import type { ExamMark, Goal } from "./types";

export function paceLabel(pace: string) {
  if (pace === "ahead") return "Ahead";
  if (pace === "behind") return "Behind";
  if (pace === "awaiting") return "Awaiting";
  return "On track";
}

export function paceChip(pace: string) {
  if (pace === "ahead") return "chip chip-ahead";
  if (pace === "behind") return "chip chip-blush";
  if (pace === "awaiting") return "chip chip-sky";
  return "chip chip-dust";
}

export function goalHeadline(goal: Goal) {
  const done = goal.steps.filter((s) => s.done).length;
  const total = goal.steps.length;
  if (goal.unit === "%" && goal.currentValue !== null && goal.targetValue) {
    return `${goal.currentValue}% of ${goal.targetValue}%`;
  }
  if (
    goal.unit === "sessions" &&
    goal.currentValue !== null &&
    goal.targetValue
  ) {
    return `${goal.currentValue} of ${goal.targetValue} sessions`;
  }
  if (total > 0) return `${done} of ${total} steps`;
  if (goal.currentValue !== null && goal.targetValue) {
    return `${goal.currentValue} of ${goal.targetValue}`;
  }
  return `${goal.currentPercent}% complete`;
}

export function nextStep(goal: Goal) {
  return goal.steps.find((s) => !s.done) ?? null;
}

export function milestoneSegments(goal: Goal) {
  const steps = goal.steps;
  if (steps.length === 0) {
    const pct = goal.currentPercent;
    return [20, 40, 60, 80, 100].map((n) => ({
      label: `${n}`,
      done: pct >= n,
      next: pct < n && pct >= n - 20,
    }));
  }
  return steps.map((step, i) => ({
    label: step.done ? "✓" : `${i + 1}`,
    done: step.done,
    next: !step.done && steps.slice(0, i).every((s) => s.done),
  }));
}

/** Stable monthly bars derived from current progress (past ramp → current → future ghost). */
export function monthBars(goal: Goal) {
  const pct = Math.max(8, Math.min(100, goal.currentPercent || 8));
  const labels = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb"];
  const pastFactors = [0.35, 0.55, 0.75, 1];
  return labels.map((label, i) => {
    if (i > 3) return { label, value: 0, kind: "ghost" as const };
    const value = Math.round(pct * pastFactors[i]!);
    return {
      label,
      value: Math.max(8, value),
      kind: i === 3 ? ("current" as const) : ("past" as const),
    };
  });
}

export function subjectSummary(marks: ExamMark[]) {
  const bySubject = new Map<string, ExamMark[]>();
  for (const m of marks) {
    const list = bySubject.get(m.subject) ?? [];
    list.push(m);
    bySubject.set(m.subject, list);
  }
  return [...bySubject.entries()].map(([subject, list]) => {
    const scored = list.filter((m) => m.mark !== null);
    const latest = scored[0] ?? list[0] ?? null;
    const avg =
      scored.length === 0
        ? null
        : Math.round(
            (scored.reduce((s, m) => s + (m.mark! / m.maxMark) * 100, 0) /
              scored.length) *
              10,
          ) / 10;
    const target = latest?.targetMark ?? null;
    let pace: string = "awaiting";
    if (avg !== null && target !== null) {
      if (avg >= target) pace = "ahead";
      else if (avg < target - 8) pace = "behind";
      else pace = "on_track";
    } else if (avg !== null) {
      pace = "on_track";
    }
    return { subject, list, latest, avg, target, pace };
  });
}

export function calendarTint(calendar: string) {
  const c = calendar.toLowerCase();
  if (c.includes("gym")) return "chip-butter";
  if (c.includes("exam")) return "chip-sky";
  if (c.includes("event")) return "chip-blush";
  return "chip-sage";
}
