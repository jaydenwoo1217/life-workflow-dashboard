import { randomUUID } from "node:crypto";
import { sql } from "./db";
import { SEED_BOTS, SEED_GOALS, SEED_MARKS } from "./seed-data";
import type { ExamMark, Goal, GrokBot } from "./types";

type GoalRow = {
  id: string;
  title: string;
  category: string;
  target_percent: number;
  current_percent: number;
  notes: string;
  sort_order: number;
};

type MarkRow = {
  id: string;
  subject: string;
  assessment: string;
  mark: string | number | null;
  max_mark: string | number;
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

function mapGoal(row: GoalRow): Goal {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    targetPercent: Number(row.target_percent),
    currentPercent: Number(row.current_percent),
    notes: row.notes,
    sortOrder: Number(row.sort_order),
  };
}

function mapMark(row: MarkRow): ExamMark {
  return {
    id: row.id,
    subject: row.subject,
    assessment: row.assessment,
    mark: row.mark === null ? null : Number(row.mark),
    maxMark: Number(row.max_mark),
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

export async function ensureSeeded(owner: string) {
  const [{ count: goalCount } = { count: "0" }] = await sql<{ count: string }>(
    "select count(*)::text as count from goals where owner = $1",
    [owner],
  );
  if (Number(goalCount) === 0) {
    for (const [index, goal] of SEED_GOALS.entries()) {
      await sql(
        `insert into goals (id, owner, title, category, target_percent, current_percent, notes, sort_order)
         values ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          randomUUID(),
          owner,
          goal.title,
          goal.category,
          goal.targetPercent,
          goal.currentPercent,
          goal.notes,
          goal.sortOrder ?? index,
        ],
      );
    }
  }

  const [{ count: markCount } = { count: "0" }] = await sql<{ count: string }>(
    "select count(*)::text as count from exam_marks where owner = $1",
    [owner],
  );
  if (Number(markCount) === 0) {
    for (const mark of SEED_MARKS) {
      await sql(
        `insert into exam_marks (id, owner, subject, assessment, mark, max_mark, weight, term, notes, assessed_on)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [
          randomUUID(),
          owner,
          mark.subject,
          mark.assessment,
          mark.mark,
          mark.maxMark,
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
}

export async function listGoals(owner: string): Promise<Goal[]> {
  await ensureSeeded(owner);
  const rows = await sql<GoalRow>(
    "select * from goals where owner = $1 order by sort_order asc, created_at asc",
    [owner],
  );
  return rows.map(mapGoal);
}

export async function upsertGoal(
  owner: string,
  input: Partial<Goal> & { title?: string },
): Promise<Goal> {
  await ensureSeeded(owner);
  if (input.id) {
    const rows = await sql<GoalRow>(
      `update goals set
        title = coalesce($3, title),
        category = coalesce($4, category),
        target_percent = coalesce($5, target_percent),
        current_percent = coalesce($6, current_percent),
        notes = coalesce($7, notes),
        updated_at = now()
       where id = $1 and owner = $2
       returning *`,
      [
        input.id,
        owner,
        input.title ?? null,
        input.category ?? null,
        input.targetPercent ?? null,
        input.currentPercent ?? null,
        input.notes ?? null,
      ],
    );
    if (!rows[0]) throw new Error("goal_not_found");
    return mapGoal(rows[0]);
  }
  const id = randomUUID();
  const rows = await sql<GoalRow>(
    `insert into goals (id, owner, title, category, target_percent, current_percent, notes, sort_order)
     values ($1,$2,$3,$4,$5,$6,$7,
       (select coalesce(max(sort_order), -1) + 1 from goals where owner = $2))
     returning *`,
    [
      id,
      owner,
      input.title ?? "New goal",
      input.category ?? "life",
      input.targetPercent ?? 100,
      input.currentPercent ?? 0,
      input.notes ?? "",
    ],
  );
  return mapGoal(rows[0]!);
}

export async function deleteGoal(owner: string, id: string) {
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
        mark = coalesce($5, mark),
        max_mark = coalesce($6, max_mark),
        weight = coalesce($7, weight),
        term = coalesce($8, term),
        notes = coalesce($9, notes),
        assessed_on = coalesce($10, assessed_on),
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
        input.weight ?? null,
        input.term ?? null,
        input.notes ?? null,
        input.assessedOn ?? null,
      ],
    );
    if (!rows[0]) throw new Error("mark_not_found");
    return mapMark(rows[0]);
  }
  const rows = await sql<MarkRow>(
    `insert into exam_marks (id, owner, subject, assessment, mark, max_mark, weight, term, notes, assessed_on)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
     returning *`,
    [
      randomUUID(),
      owner,
      input.subject ?? "Subject",
      input.assessment ?? "Assessment",
      input.mark ?? null,
      input.maxMark ?? 100,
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
