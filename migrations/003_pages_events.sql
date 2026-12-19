create table if not exists app_meta (
  key text primary key,
  value text not null
);

create table if not exists pages (
  id text primary key,
  owner text not null,
  title text not null,
  body text not null default '',
  subject text,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists pages_owner_idx on pages (owner, sort_order);

create table if not exists calendar_events (
  id text primary key,
  owner text not null,
  title text not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  all_day integer not null default 0,
  location text,
  calendar text not null,
  description text,
  updated_at timestamptz not null default now()
);

create index if not exists calendar_events_owner_start_idx
  on calendar_events (owner, start_at);
