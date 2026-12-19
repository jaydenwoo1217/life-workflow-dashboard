export type SummerSpace = "academics" | "personal";

export type SummerGoalStep = {
  id: string;
  title: string;
  done: boolean;
};

export type SummerGoal = {
  id: string;
  space: SummerSpace;
  title: string;
  notes: string;
  done: boolean;
  deadline: string | null;
  current: number | null;
  target: number | null;
  unit: string | null;
  steps: SummerGoalStep[];
};

export const SUMMER_GOALS_KEY = "orbit-summer-goals-2026-27";
export const SUMMER_GOALS_EVENT = "orbit-summer-goals";

export const SEED_SUMMER_GOALS: SummerGoal[] = [
  {
    id: "acad-prince",
    space: "academics",
    title: "Finish reading The Prince (Tim Parks trans.)",
    notes: "Read the Tim Parks translation over summer.",
    done: false,
    deadline: "2027-02-01",
    current: null,
    target: null,
    unit: null,
    steps: [
      { id: "acad-prince-1", title: "Finish the remaining chapters", done: false },
      { id: "acad-prince-2", title: "Write a short summary of key ideas", done: false },
    ],
  },
  {
    id: "acad-3u-errors",
    space: "academics",
    title: "Clear 10+ 3U Error Questions",
    notes: "Work through Extension 1 error questions and keep a running count.",
    done: false,
    deadline: "2027-02-01",
    current: 0,
    target: 10,
    unit: "questions",
    steps: [],
  },
  {
    id: "acad-4u-sets",
    space: "academics",
    title: "Complete 4U Complex Numbers & Proofs sets",
    notes: "Extension 2 summer sets for Complex Numbers and Proofs.",
    done: false,
    deadline: "2027-02-01",
    current: null,
    target: null,
    unit: null,
    steps: [
      { id: "acad-4u-1", title: "Complex Numbers set", done: false },
      { id: "acad-4u-2", title: "Proofs set", done: false },
    ],
  },
  {
    id: "acad-physics",
    space: "academics",
    title: "Physics Mod 5–7 mastery",
    notes: "Master Modules 5, 6, and 7 before Term 1.",
    done: false,
    deadline: "2027-02-01",
    current: null,
    target: null,
    unit: null,
    steps: [
      { id: "acad-phys-5", title: "Module 5 mastery", done: false },
      { id: "acad-phys-6", title: "Module 6 mastery", done: false },
      { id: "acad-phys-7", title: "Module 7 mastery", done: false },
    ],
  },
  {
    id: "acad-legal",
    space: "academics",
    title: "Legal Studies Crime Core + World Order notes",
    notes: "Finish Crime core notes and World Order notes.",
    done: false,
    deadline: "2027-02-01",
    current: null,
    target: null,
    unit: null,
    steps: [
      { id: "acad-legal-crime", title: "Crime Core notes", done: false },
      { id: "acad-legal-world", title: "World Order notes", done: false },
    ],
  },
  {
    id: "acad-sat",
    space: "academics",
    title: "SAT prep for Sat 6 March 2027",
    notes: "Sit the SAT on Saturday 6 March 2027.",
    done: false,
    deadline: "2027-03-06",
    current: null,
    target: null,
    unit: null,
    steps: [
      { id: "acad-sat-1", title: "Diagnostic / practice test", done: false },
      { id: "acad-sat-2", title: "Weekly practice through February", done: false },
      { id: "acad-sat-3", title: "Sit SAT on 6 March 2027", done: false },
    ],
  },
  {
    id: "acad-doe",
    space: "academics",
    title: "Duke of Ed Gold completion",
    notes: "Finish remaining Gold Award requirements.",
    done: false,
    deadline: null,
    current: null,
    target: null,
    unit: null,
    steps: [],
  },
  {
    id: "acad-uni",
    space: "academics",
    title: "Uni applications & essays prep",
    notes: "Draft applications and essays over summer.",
    done: false,
    deadline: "2027-03-01",
    current: null,
    target: null,
    unit: null,
    steps: [
      { id: "acad-uni-1", title: "Shortlist courses and deadlines", done: false },
      { id: "acad-uni-2", title: "Draft essays", done: false },
      { id: "acad-uni-3", title: "Review applications", done: false },
    ],
  },
  {
    id: "pers-gradient",
    space: "personal",
    title: "Build out Gradient HSC maths site",
    notes: "Keep shipping lessons, practice, and polish.",
    done: false,
    deadline: null,
    current: null,
    target: null,
    unit: null,
    steps: [],
  },
  {
    id: "pers-site",
    space: "personal",
    title: "Build Personal Website",
    notes: "Personal site for projects, writing, and applications.",
    done: false,
    deadline: null,
    current: null,
    target: null,
    unit: null,
    steps: [],
  },
  {
    id: "pers-apex",
    space: "personal",
    title: "Fully launch Apex Speaking website",
    notes: "Finish and launch the Apex Speaking site.",
    done: false,
    deadline: null,
    current: null,
    target: null,
    unit: null,
    steps: [],
  },
  {
    id: "pers-nsb",
    space: "personal",
    title: "Start NSB AI Hackathon",
    notes: "Kick off the NSB AI Hackathon project.",
    done: false,
    deadline: null,
    current: null,
    target: null,
    unit: null,
    steps: [],
  },
  {
    id: "pers-gym",
    space: "personal",
    title: "Gym targets (60kg, sub-22 min 5k)",
    notes: "Hit 60 kg and run a sub-22 minute 5 km.",
    done: false,
    deadline: null,
    current: null,
    target: null,
    unit: null,
    steps: [
      { id: "pers-gym-60", title: "Hit 60 kg", done: false },
      { id: "pers-gym-5k", title: "Sub-22 min 5k", done: false },
    ],
  },
  {
    id: "pers-savings",
    space: "personal",
    title: "Holiday savings/income target",
    notes: "Track holiday savings and income against the target.",
    done: false,
    deadline: null,
    current: null,
    target: null,
    unit: null,
    steps: [],
  },
  {
    id: "pers-plates",
    space: "personal",
    title: "P plates",
    notes: "Get P plates.",
    done: false,
    deadline: null,
    current: null,
    target: null,
    unit: null,
    steps: [],
  },
];

function cloneGoals(goals: SummerGoal[]): SummerGoal[] {
  return goals.map((goal) => ({
    ...goal,
    steps: goal.steps.map((step) => ({ ...step })),
  }));
}

export function seedSummerGoals(): SummerGoal[] {
  return cloneGoals(SEED_SUMMER_GOALS);
}

const SERVER_SUMMER_GOALS = seedSummerGoals();

function isSpace(value: unknown): value is SummerSpace {
  return value === "academics" || value === "personal";
}

function parseGoal(value: unknown): SummerGoal | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (typeof row.id !== "string" || typeof row.title !== "string") return null;
  if (!isSpace(row.space)) return null;
  const steps = Array.isArray(row.steps)
    ? row.steps
        .map((step) => {
          if (!step || typeof step !== "object") return null;
          const item = step as Record<string, unknown>;
          if (typeof item.id !== "string" || typeof item.title !== "string") {
            return null;
          }
          return {
            id: item.id,
            title: item.title,
            done: Boolean(item.done),
          };
        })
        .filter((step): step is SummerGoalStep => step !== null)
    : [];
  return {
    id: row.id,
    space: row.space,
    title: row.title,
    notes: typeof row.notes === "string" ? row.notes : "",
    done: Boolean(row.done),
    deadline: typeof row.deadline === "string" ? row.deadline : null,
    current: typeof row.current === "number" ? row.current : null,
    target: typeof row.target === "number" ? row.target : null,
    unit: typeof row.unit === "string" ? row.unit : null,
    steps,
  };
}

export function mergeSummerGoals(saved: SummerGoal[]): SummerGoal[] {
  const byId = new Map(saved.map((goal) => [goal.id, goal]));
  const merged = seedSummerGoals().map((seed) => {
    const existing = byId.get(seed.id);
    if (!existing) return seed;
    byId.delete(seed.id);
    return {
      ...seed,
      ...existing,
      space: seed.space,
      steps:
        existing.steps.length > 0
          ? existing.steps
          : seed.steps.map((step) => ({ ...step })),
    };
  });
  return [...merged, ...byId.values()];
}

export function parseSummerGoals(raw: string | null): SummerGoal[] {
  if (!raw) return seedSummerGoals();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return seedSummerGoals();
    const goals = parsed
      .map(parseGoal)
      .filter((goal): goal is SummerGoal => goal !== null);
    return goals.length > 0 ? mergeSummerGoals(goals) : seedSummerGoals();
  } catch {
    return seedSummerGoals();
  }
}

export function goalProgress(goal: SummerGoal): number {
  if (goal.done) return 100;
  if (goal.target && goal.target > 0 && goal.current !== null) {
    return Math.max(0, Math.min(100, Math.round((goal.current / goal.target) * 100)));
  }
  if (goal.steps.length === 0) return 0;
  const done = goal.steps.filter((step) => step.done).length;
  return Math.round((done / goal.steps.length) * 100);
}

export function isGoalComplete(goal: SummerGoal): boolean {
  if (goal.done) return true;
  if (goal.target && goal.target > 0 && goal.current !== null) {
    return goal.current >= goal.target;
  }
  if (goal.steps.length > 0) return goal.steps.every((step) => step.done);
  return false;
}

let memory: SummerGoal[] | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeSummerGoals(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  if (typeof window !== "undefined") {
    try {
      if (!window.localStorage.getItem(SUMMER_GOALS_KEY)) {
        window.localStorage.setItem(
          SUMMER_GOALS_KEY,
          JSON.stringify(seedSummerGoals()),
        );
      }
    } catch {
      // Private mode can block localStorage; the in-memory seed still works.
    }
    window.addEventListener("storage", onStoreChange);
    window.addEventListener(SUMMER_GOALS_EVENT, onStoreChange);
  }
  return () => {
    listeners.delete(onStoreChange);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStoreChange);
      window.removeEventListener(SUMMER_GOALS_EVENT, onStoreChange);
    }
  };
}

export function getSummerGoalsSnapshot(): SummerGoal[] {
  if (typeof window === "undefined") return seedSummerGoals();
  if (!memory) {
    memory = parseSummerGoals(window.localStorage.getItem(SUMMER_GOALS_KEY));
  }
  return memory;
}

export function getSummerGoalsServerSnapshot(): SummerGoal[] {
  return SERVER_SUMMER_GOALS;
}

export function writeSummerGoals(next: SummerGoal[]) {
  memory = cloneGoals(next);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SUMMER_GOALS_KEY, JSON.stringify(memory));
    } catch {
      // Ignore quota / private-mode write failures; in-memory state still updates.
    }
    window.dispatchEvent(new Event(SUMMER_GOALS_EVENT));
  }
  emit();
}

export function updateSummerGoal(
  id: string,
  patch: Partial<SummerGoal> | ((goal: SummerGoal) => SummerGoal),
) {
  const current = getSummerGoalsSnapshot();
  writeSummerGoals(
    current.map((goal) => {
      if (goal.id !== id) return goal;
      return typeof patch === "function" ? patch(goal) : { ...goal, ...patch };
    }),
  );
}

export function addSummerGoal(space: SummerSpace, title: string) {
  const trimmed = title.trim();
  if (!trimmed) return;
  const current = getSummerGoalsSnapshot();
  writeSummerGoals([
    ...current,
    {
      id: `custom-${Date.now()}`,
      space,
      title: trimmed,
      notes: "",
      done: false,
      deadline: null,
      current: null,
      target: null,
      unit: null,
      steps: [],
    },
  ]);
}

export function resetSummerGoals() {
  writeSummerGoals(seedSummerGoals());
}
