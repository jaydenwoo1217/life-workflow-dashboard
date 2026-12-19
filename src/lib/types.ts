export type GoalStep = {
  id: string;
  goalId: string;
  title: string;
  done: boolean;
  dueOn: string | null;
  sortOrder: number;
};

export type Goal = {
  id: string;
  title: string;
  category: string;
  targetPercent: number;
  currentPercent: number;
  notes: string;
  sortOrder: number;
  deadline: string | null;
  unit: string;
  currentValue: number | null;
  targetValue: number | null;
  pace: "ahead" | "on_track" | "behind" | string;
  steps: GoalStep[];
};

export type ExamMark = {
  id: string;
  subject: string;
  assessment: string;
  mark: number | null;
  maxMark: number;
  targetMark: number | null;
  weight: number | null;
  term: string;
  notes: string;
  assessedOn: string | null;
};

export type GrokBot = {
  id: string;
  name: string;
  role: string;
  url: string;
  status: string;
  notes: string;
  sortOrder: number;
};

export type PageDoc = {
  id: string;
  title: string;
  body: string;
  subject: string | null;
  sortOrder: number;
  updatedAt: string;
};

export type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  location?: string;
  calendar: string;
  description?: string;
};

export type CalendarPayload = {
  source: "google" | "saved";
  timeZone: string;
  events: CalendarEvent[];
  calendars: string[];
  message?: string;
};
