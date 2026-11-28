-- CourseLocker (FISD 4-Year Planner): run once in Supabase → SQL Editor.

-- Each student's plan. Row-level security: a student reads and writes only their own row.
create table if not exists public.plans (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.plans enable row level security;
drop policy if exists "own plan: read" on public.plans;
drop policy if exists "own plan: add" on public.plans;
drop policy if exists "own plan: change" on public.plans;
create policy "own plan: read" on public.plans for select to authenticated using (auth.uid() = user_id);
create policy "own plan: add" on public.plans for insert to authenticated with check (auth.uid() = user_id);
create policy "own plan: change" on public.plans for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Publik's record for each student (holds their secret publik key). Row-level security with no
-- policies: only the server's service-role key can read or write it; students never can.
create table if not exists public.publik_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  record jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.publik_users enable row level security;
revoke all on public.publik_users from anon, authenticated;
