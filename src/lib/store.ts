import { randomUUID } from "node:crypto";
import { sql } from "./db";
import { seedCalendarEvents } from "./calendar-seed";
import {
  SEED_BOTS,
  SEED_GOALS,
  SEED_MARKS,
  SEED_PAGES,
  SEED_VERSION,
} from "./seed-data";
import type {
  CalendarEvent,
  ExamMark,
  Goal,
  GoalStep,
  GrokBot,
  PageDoc,
} from "./types";

type GoalRow = {
  id: string;
  title: string;
  category: string;
  target_percent: number;
  current_percent: number;
  notes: string;
  sort_order: number;
  deadline: string | null;
  unit: string;
  current_value: string | number | null;
  target_value: string | number | null;
  pace: string;
};

type StepRow = {
  id: string;
  goal_id: string;
  title: string;
  done: number;
  due_on: string | null;
  sort_order: number;
};

type MarkRow = {
  id: string;
  subject: string;
  assessment: string;
  mark: string | number | null;
  max_mark: string | number;
  target_mark: string | number | null;
  weight: string | number | null;
  term: string;
  notes: string;
  assessed_on: string | null;
};

type BotRow = {
  id: string;
  name: string;
  role: string;
  url: string;
  status: string;
  notes: string;
  sort_order: number;
};

function mapStep(row: StepRow): GoalStep {
  return {
    id: row.id,
    goalId: row.goal_id,
    title: row.title,
    done: Number(row.done) === 1,
    dueOn: row.due_on,
    sortOrder: Number(row.sort_order),
  };
}

function mapGoal(row: GoalRow, steps: GoalStep[]): Goal {
  const doneCount = steps.filter((s) => s.done).length;
  const unit = row.unit ?? "%";
  const stepPercent =
    steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : null;
  const storedPercent = Number(row.current_percent);
  const currentValue =
    row.current_value === null
      ? unit === "steps"
        ? doneCount
        : null
      : Number(row.current_value);
  const targetValue =
    row.target_value === null
      ? unit === "steps"
        ? steps.length || null
        : null
      : Number(row.target_value);
  const valuePercent =
    currentValue !== null && targetValue
      ? Math.round((currentValue / targetValue) * 100)
      : null;
  // Step-based goals follow checklist progress; session/% keep stored values.
  const percent =
    unit === "steps"
      ? (stepPercent ?? storedPercent)
      : (valuePercent ?? storedPercent);
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    targetPercent: Number(row.target_percent),
    currentPercent: percent,
    notes: row.notes,
    sortOrder: Number(row.sort_order),
    deadline: row.deadline,
    unit,
    currentValue,
    targetValue,
    pace: row.pace ?? "on_track",
    steps,
  };
}

function mapMark(row: MarkRow): ExamMark {
  return {
    id: row.id,
    subject: row.subject,
    assessment: row.assessment,
    mark: row.mark === null ? null : Number(row.mark),
    maxMark: Number(row.max_mark),
    targetMark: row.target_mark === null ? null : Number(row.target_mark),
    weight: row.weight === null ? null : Number(row.weight),
    term: row.term,
    notes: row.notes,
    assessedOn: row.assessed_on,
  };
}

function mapBot(row: BotRow): GrokBot {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    url: row.url,
    status: row.status,
    notes: row.notes,
    sortOrder: Number(row.sort_order),
  };
}

async function reseedIfNeeded(owner: string) {
  const rows = await sql<{ value: string }>(
    "select value from app_meta where key = $1",
    [`seed:${owner}`],
  ).catch(() => [] as { value: string }[]);
  if (rows[0]?.value === SEED_VERSION) return;
  await sql("delete from goal_steps where owner = $1", [owner]);
  await sql("delete from goals where owner = $1", [owner]);
  await sql("delete from exam_marks where owner = $1", [owner]);
  await sql("delete from grok_bots where owner = $1", [owner]);
  await sql("delete from pages where owner = $1", [owner]);
  await sql("delete from calendar_events where owner = $1", [owner]);
  await sql(
    `insert into app_meta (key, value) values ($1, $2)
     on conflict (key) do update set value = excluded.value`,
    [`seed:${owner}`, SEED_VERSION],
  );
}

export async function ensureSeeded(owner: string) {
  await reseedIfNeeded(owner);
  const [{ count: goalCount } = { count: "0" }] = await sql<{ count: string }>(
    "select count(*)::text as count from goals where owner = $1",
    [owner],
  );
  if (Number(goalCount) === 0) {
    for (const [index, goal] of SEED_GOALS.entries()) {
      const goalId = randomUUID();
      await sql(
        `insert into goals (id, owner, title, category, target_percent, current_percent, notes, sort_order, deadline, unit, current_value, target_value, pace)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
        [
          goalId,
          owner,
          goal.title,
          goal.category,
          goal.targetPercent,
          goal.currentPercent,
          goal.notes,
          goal.sortOrder ?? index,
          goal.deadline,
          goal.unit,
          goal.currentValue,
          goal.targetValue,
          goal.pace,
        ],
      );
      for (const [si, step] of goal.steps.entries()) {
        await sql(
          `insert into goal_steps (id, goal_id, owner, title, done, due_on, sort_order)
           values ($1,$2,$3,$4,$5,$6,$7)`,
          [
            randomUUID(),
            goalId,
            owner,
            step.title,
            step.done ? 1 : 0,
            step.dueOn ?? null,
            si,
          ],
        );
      }
    }
  }

  const [{ count: markCount } = { count: "0" }] = await sql<{ count: string }>(
    "select count(*)::text as count from exam_marks where owner = $1",
    [owner],
  );
  if (Number(markCount) === 0) {
    for (const mark of SEED_MARKS) {
      await sql(
        `insert into exam_marks (id, owner, subject, assessment, mark, max_mark, target_mark, weight, term, notes, assessed_on)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [
          randomUUID(),
          owner,
          mark.subject,
          mark.assessment,
          mark.mark,
          mark.maxMark,
          mark.targetMark,
          mark.weight,
          mark.term,
          mark.notes,
          mark.assessedOn,
        ],
      );
    }
  }

  const [{ count: botCount } = { count: "0" }] = await sql<{ count: string }>(
    "select count(*)::text as count from grok_bots where owner = $1",
    [owner],
  );
  if (Number(botCount) === 0) {
    for (const [index, bot] of SEED_BOTS.entries()) {
      await sql(
        `insert into grok_bots (id, owner, name, role, url, status, notes, sort_order)
         values ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          randomUUID(),
          owner,
          bot.name,
          bot.role,
          bot.url,
          bot.status,
          bot.notes,
          bot.sortOrder ?? index,
        ],
      );
    }
  }

  const [{ count: pageCount } = { count: "0" }] = await sql<{ count: string }>(
    "select count(*)::text as count from pages where owner = $1",
    [owner],
  );
  if (Number(pageCount) === 0) {
    for (const [index, page] of SEED_PAGES.entries()) {
      await sql(
        `insert into pages (id, owner, title, body, subject, sort_order)
         values ($1,$2,$3,$4,$5,$6)`,
        [randomUUID(), owner, page.title, page.body, page.subject, index],
      );
    }
  } else {
    const existing = await sql<{ title: string }>(
      "select title from pages where owner = $1",
      [owner],
    );
    const titles = new Set(existing.map((row) => row.title));
    for (const page of SEED_PAGES) {
      if (titles.has(page.title)) continue;
      await sql(
        `insert into pages (id, owner, title, body, subject, sort_order)
         values ($1,$2,$3,$4,$5,$6)`,
        [
          randomUUID(),
          owner,
          page.title,
          page.body,
          page.subject,
          titles.size,
        ],
      );
    }
  }

  const [{ count: eventCount } = { count: "0" }] = await sql<{ count: string }>(
    "select count(*)::text as count from calendar_events where owner = $1",
    [owner],
  );
  if (Number(eventCount) === 0) {
    for (const event of seedCalendarEvents()) {
      await sql(
        `insert into calendar_events
          (id, owner, title, start_at, end_at, all_day, location, calendar, description)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          `${owner}:${event.id}`,
          owner,
          event.title,
          event.start,
          event.end,
          event.allDay ? 1 : 0,
          event.location ?? null,
          event.calendar,
          event.description ?? null,
        ],
      );
    }
  }
}

async function stepsForGoals(owner: string, goalIds: string[]) {
  if (goalIds.length === 0) return new Map<string, GoalStep[]>();
  const placeholders = goalIds.map((_, i) => `$${i + 2}`).join(",");
  const rows = await sql<StepRow>(
    `select * from goal_steps where owner = $1 and goal_id in (${placeholders}) order by sort_order asc`,
    [owner, ...goalIds],
  );
  const map = new Map<string, GoalStep[]>();
  for (const row of rows) {
    const list = map.get(row.goal_id) ?? [];
    list.push(mapStep(row));
    map.set(row.goal_id, list);
  }
  return map;
}

export async function listGoals(owner: string): Promise<Goal[]> {
  await ensureSeeded(owner);
  const rows = await sql<GoalRow>(
    "select * from goals where owner = $1 order by sort_order asc, created_at asc",
    [owner],
  );
  const stepMap = await stepsForGoals(
    owner,
    rows.map((r) => r.id),
  );
  return rows.map((r) => mapGoal(r, stepMap.get(r.id) ?? []));
}

export async function upsertGoal(
  owner: string,
  input: Partial<Goal> & { title?: string },
): Promise<Goal> {
  await ensureSeeded(owner);
  if (input.id) {
    await sql(
      `update goals set
        title = coalesce($3, title),
        category = coalesce($4, category),
        notes = coalesce($5, notes),
        deadline = coalesce($6, deadline),
        pace = coalesce($7, pace),
        current_percent = coalesce($8, current_percent),
        updated_at = now()
       where id = $1 and owner = $2`,
      [
        input.id,
        owner,
        input.title ?? null,
        input.category ?? null,
        input.notes ?? null,
        input.deadline ?? null,
        input.pace ?? null,
        input.currentPercent ?? null,
      ],
    );
    const goals = await listGoals(owner);
    const found = goals.find((g) => g.id === input.id);
    if (!found) throw new Error("goal_not_found");
    return found;
  }
  const id = randomUUID();
  await sql(
    `insert into goals (id, owner, title, category, target_percent, current_percent, notes, sort_order, unit, pace)
     values ($1,$2,$3,$4,100,0,$5,
       (select coalesce(max(sort_order), -1) + 1 from goals where owner = $2),
       'steps','on_track')`,
    [id, owner, input.title ?? "New goal", input.category ?? "life", input.notes ?? ""],
  );
  const goals = await listGoals(owner);
  return goals.find((g) => g.id === id)!;
}

export async function toggleGoalStep(
  owner: string,
  stepId: string,
  done: boolean,
): Promise<Goal> {
  await ensureSeeded(owner);
  const updated = await sql<StepRow>(
    `update goal_steps set done = $3
     where id = $1 and owner = $2
     returning *`,
    [stepId, owner, done ? 1 : 0],
  );
  if (!updated[0]) throw new Error("step_not_found");
  const goalId = updated[0].goal_id;
  const steps = await sql<StepRow>(
    "select * from goal_steps where goal_id = $1 order by sort_order",
    [goalId],
  );
  const doneCount = steps.filter((s) => Number(s.done) === 1).length;
  const percent =
    steps.length === 0 ? 0 : Math.round((doneCount / steps.length) * 100);
  const [goalMeta] = await sql<{ unit: string }>(
    "select unit from goals where id = $1",
    [goalId],
  );
  if ((goalMeta?.unit ?? "steps") === "steps") {
    await sql(
      `update goals set current_percent = $2, current_value = $3, target_value = $4, updated_at = now()
       where id = $1`,
      [goalId, percent, doneCount, steps.length],
    );
  } else {
    // Keep session/% counters; checklist is supporting evidence only.
    await sql(`update goals set updated_at = now() where id = $1`, [goalId]);
  }
  const goals = await listGoals(owner);
  return goals.find((g) => g.id === goalId)!;
}

export async function addGoalStep(
  owner: string,
  goalId: string,
  title: string,
): Promise<Goal> {
  await sql(
    `insert into goal_steps (id, goal_id, owner, title, done, sort_order)
     values ($1,$2,$3,$4,0,
       (select coalesce(max(sort_order), -1) + 1 from goal_steps where goal_id = $2))`,
    [randomUUID(), goalId, owner, title],
  );
  const goals = await listGoals(owner);
  const found = goals.find((g) => g.id === goalId);
  if (!found) throw new Error("goal_not_found");
  return found;
}

export async function deleteGoal(owner: string, id: string) {
  await sql("delete from goal_steps where goal_id = $1 and owner = $2", [
    id,
    owner,
  ]);
  await sql("delete from goals where id = $1 and owner = $2", [id, owner]);
}

export async function listMarks(owner: string): Promise<ExamMark[]> {
  await ensureSeeded(owner);
  const rows = await sql<MarkRow>(
    "select * from exam_marks where owner = $1 order by assessed_on desc nulls last, subject asc",
    [owner],
  );
  return rows.map(mapMark);
}

export async function upsertMark(
  owner: string,
  input: Partial<ExamMark> & { subject?: string; assessment?: string },
): Promise<ExamMark> {
  await ensureSeeded(owner);
  if (input.id) {
    const rows = await sql<MarkRow>(
      `update exam_marks set
        subject = coalesce($3, subject),
        assessment = coalesce($4, assessment),
        mark = case when $12 then $5 else mark end,
        max_mark = coalesce($6, max_mark),
        target_mark = case when $13 then $7 else target_mark end,
        weight = coalesce($8, weight),
        term = coalesce($9, term),
        notes = coalesce($10, notes),
        assessed_on = coalesce($11, assessed_on),
        updated_at = now()
       where id = $1 and owner = $2
       returning *`,
      [
        input.id,
        owner,
        input.subject ?? null,
        input.assessment ?? null,
        input.mark ?? null,
        input.maxMark ?? null,
        input.targetMark ?? null,
        input.weight ?? null,
        input.term ?? null,
        input.notes ?? null,
        input.assessedOn ?? null,
        input.mark !== undefined,
        input.targetMark !== undefined,
      ],
    );
    if (!rows[0]) throw new Error("mark_not_found");
    return mapMark(rows[0]);
  }
  const rows = await sql<MarkRow>(
    `insert into exam_marks (id, owner, subject, assessment, mark, max_mark, target_mark, weight, term, notes, assessed_on)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     returning *`,
    [
      randomUUID(),
      owner,
      input.subject ?? "Subject",
      input.assessment ?? "Assessment",
      input.mark ?? null,
      input.maxMark ?? 100,
      input.targetMark ?? null,
      input.weight ?? null,
      input.term ?? "",
      input.notes ?? "",
      input.assessedOn ?? null,
    ],
  );
  return mapMark(rows[0]!);
}

export async function deleteMark(owner: string, id: string) {
  await sql("delete from exam_marks where id = $1 and owner = $2", [id, owner]);
}

export async function listBots(owner: string): Promise<GrokBot[]> {
  await ensureSeeded(owner);
  const rows = await sql<BotRow>(
    "select * from grok_bots where owner = $1 order by sort_order asc, created_at asc",
    [owner],
  );
  return rows.map(mapBot);
}

export async function upsertBot(
  owner: string,
  input: Partial<GrokBot> & { name?: string },
): Promise<GrokBot> {
  await ensureSeeded(owner);
  if (input.id) {
    const rows = await sql<BotRow>(
      `update grok_bots set
        name = coalesce($3, name),
        role = coalesce($4, role),
        url = coalesce($5, url),
        status = coalesce($6, status),
        notes = coalesce($7, notes),
        updated_at = now()
       where id = $1 and owner = $2
       returning *`,
      [
        input.id,
        owner,
        input.name ?? null,
        input.role ?? null,
        input.url ?? null,
        input.status ?? null,
        input.notes ?? null,
      ],
    );
    if (!rows[0]) throw new Error("bot_not_found");
    return mapBot(rows[0]);
  }
  const rows = await sql<BotRow>(
    `insert into grok_bots (id, owner, name, role, url, status, notes, sort_order)
     values ($1,$2,$3,$4,$5,$6,$7,
       (select coalesce(max(sort_order), -1) + 1 from grok_bots where owner = $2))
     returning *`,
    [
      randomUUID(),
      owner,
      input.name ?? "New bot",
      input.role ?? "",
      input.url ?? "",
      input.status ?? "planned",
      input.notes ?? "",
    ],
  );
  return mapBot(rows[0]!);
}

export async function deleteBot(owner: string, id: string) {
  await sql("delete from grok_bots where id = $1 and owner = $2", [id, owner]);
}

type PageRow = {
  id: string;
  title: string;
  body: string;
  subject: string | null;
  sort_order: number;
  updated_at: string;
};

function mapPage(row: PageRow): PageDoc {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    subject: row.subject,
    sortOrder: Number(row.sort_order),
    updatedAt: String(row.updated_at),
  };
}

export async function listPages(owner: string): Promise<PageDoc[]> {
  await ensureSeeded(owner);
  const rows = await sql<PageRow>(
    "select * from pages where owner = $1 order by sort_order asc",
    [owner],
  );
  return rows.map(mapPage);
}

export async function upsertPage(
  owner: string,
  input: Partial<PageDoc> & { title?: string },
): Promise<PageDoc> {
  await ensureSeeded(owner);
  if (input.id) {
    const rows = await sql<PageRow>(
      `update pages set
        title = coalesce($3, title),
        body = coalesce($4, body),
        subject = coalesce($5, subject),
        updated_at = now()
       where id = $1 and owner = $2
       returning *`,
      [
        input.id,
        owner,
        input.title ?? null,
        input.body ?? null,
        input.subject ?? null,
      ],
    );
    if (!rows[0]) throw new Error("page_not_found");
    return mapPage(rows[0]);
  }
  const rows = await sql<PageRow>(
    `insert into pages (id, owner, title, body, subject, sort_order)
     values ($1,$2,$3,$4,$5,
       (select coalesce(max(sort_order), -1) + 1 from pages where owner = $2))
     returning *`,
    [
      randomUUID(),
      owner,
      input.title ?? "Untitled",
      input.body ?? "",
      input.subject ?? null,
    ],
  );
  return mapPage(rows[0]!);
}

type EventRow = {
  id: string;
  title: string;
  start_at: string;
  end_at: string;
  all_day: number;
  location: string | null;
  calendar: string;
  description: string | null;
};

function mapEvent(row: EventRow): CalendarEvent {
  return {
    id: row.id,
    title: row.title,
    start: new Date(row.start_at).toISOString(),
    end: new Date(row.end_at).toISOString(),
    allDay: Number(row.all_day) === 1,
    location: row.location ?? undefined,
    calendar: row.calendar,
    description: row.description ?? undefined,
  };
}

export async function listCalendarEvents(
  owner: string,
  fromIso: string,
  toIso: string,
): Promise<CalendarEvent[]> {
  await ensureSeeded(owner);
  const rows = await sql<EventRow>(
    `select * from calendar_events
     where owner = $1 and start_at < $3 and end_at > $2
     order by start_at asc`,
    [owner, fromIso, toIso],
  );
  return rows.map(mapEvent);
}

export async function upsertCalendarEvent(
  owner: string,
  input: Partial<CalendarEvent> & { title?: string },
): Promise<CalendarEvent> {
  await ensureSeeded(owner);
  if (input.id) {
    const rows = await sql<EventRow>(
      `update calendar_events set
        title = coalesce($3, title),
        start_at = coalesce($4, start_at),
        end_at = coalesce($5, end_at),
        location = coalesce($6, location),
        calendar = coalesce($7, calendar),
        description = coalesce($8, description),
        updated_at = now()
       where id = $1 and owner = $2
       returning *`,
      [
        input.id,
        owner,
        input.title ?? null,
        input.start ?? null,
        input.end ?? null,
        input.location ?? null,
        input.calendar ?? null,
        input.description ?? null,
      ],
    );
    if (!rows[0]) throw new Error("event_not_found");
    return mapEvent(rows[0]);
  }
  const id = randomUUID();
  const rows = await sql<EventRow>(
    `insert into calendar_events
      (id, owner, title, start_at, end_at, all_day, location, calendar, description)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     returning *`,
    [
      id,
      owner,
      input.title ?? "New event",
      input.start ?? new Date().toISOString(),
      input.end ?? new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      input.allDay ? 1 : 0,
      input.location ?? null,
      input.calendar ?? "TIMESLOTTING",
      input.description ?? null,
    ],
  );
  return mapEvent(rows[0]!);
}

export async function deleteCalendarEvent(owner: string, id: string) {
  await sql("delete from calendar_events where id = $1 and owner = $2", [
    id,
    owner,
  ]);
}
