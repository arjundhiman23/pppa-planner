-- Run this once in Supabase → SQL Editor → New query → Run

create table if not exists public.plan_items (
  user_id     uuid not null references auth.users(id) on delete cascade,
  item_id     text not null,              -- catalogue course id, or a random id for custom courses
  course_id   text,                       -- null for custom courses
  name        text not null,
  credits     integer not null check (credits between 1 and 30),
  category    text not null,
  kind        text not null,              -- compulsory | lab | choice | thesis | free | activity
  year        smallint not null check (year in (1, 2)),
  term        smallint check (term in (1, 2, 3)),   -- null = not scheduled yet
  status      text not null default 'planned' check (status in ('planned', 'attending', 'passed')),
  grade       smallint check (grade between 18 and 30),
  laude       boolean not null default false,
  needs_approval boolean not null default false,  -- waiting on PPPA / lecturer confirmation
  notes       text,
  route       text,                               -- approval procedure (external | lab | italian | internship | recognition)
  steps       jsonb not null default '[]'::jsonb,  -- ids of completed approval steps
  updated_at  timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists public.user_settings (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  display_name  text,
  student_number text,
  min_credits   integer not null default 30,
  goal_credits  integer not null default 35,
  updated_at    timestamptz not null default now()
);

-- Row-level security: each person can only ever touch their own rows
alter table public.plan_items enable row level security;
alter table public.user_settings enable row level security;

drop policy if exists "own plan items" on public.plan_items;
create policy "own plan items" on public.plan_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own settings" on public.user_settings;
create policy "own settings" on public.user_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Newer Supabase projects don't expose new tables to the API automatically
grant select, insert, update, delete on public.plan_items, public.user_settings to service_role, authenticated;

-- If you created the tables before the approval assistant existed, these bring them up to date (safe to re-run)
alter table public.plan_items add column if not exists needs_approval boolean not null default false;
alter table public.plan_items add column if not exists notes text;
alter table public.plan_items add column if not exists route text;
alter table public.plan_items add column if not exists steps jsonb not null default '[]'::jsonb;
alter table public.user_settings add column if not exists student_number text;
