alter table goals add column if not exists deadline date;
alter table goals add column if not exists unit text not null default '%';
alter table goals add column if not exists current_value numeric;
alter table goals add column if not exists target_value numeric;
alter table goals add column if not exists pace text not null default 'on_track';

create table if not exists goal_steps (
  id text primary key,
  goal_id text not null,
  owner text not null,
  title text not null,
  done integer not null default 0,
  due_on date,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists goal_steps_goal_idx on goal_steps (goal_id, sort_order);

alter table exam_marks add column if not exists target_mark numeric;
