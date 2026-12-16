create table if not exists goals (
  id text primary key,
  owner text not null,
  title text not null,
  category text not null default 'life',
  target_percent integer not null default 100,
  current_percent integer not null default 0,
  notes text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists exam_marks (
  id text primary key,
  owner text not null,
  subject text not null,
  assessment text not null,
  mark numeric,
  max_mark numeric not null default 100,
  weight numeric,
  term text not null default '',
  notes text not null default '',
  assessed_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists grok_bots (
  id text primary key,
  owner text not null,
  name text not null,
  role text not null default '',
  url text not null default '',
  status text not null default 'idle',
  notes text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists goals_owner_idx on goals (owner, sort_order);
create index if not exists exam_marks_owner_idx on exam_marks (owner, subject);
create index if not exists grok_bots_owner_idx on grok_bots (owner, sort_order);
