-- APERTE A CINTURA — Supabase PostgreSQL Schema & Row Level Security
-- Execute this script in the Supabase SQL Editor when connecting a live Supabase project.

create extension if not exists "pgcrypto";

-- 1. profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  first_name text not null,
  role text not null default 'user' check (role in ('user', 'admin')),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  last_active_at timestamptz not null default now()
);

-- 2. user_preferences
create table if not exists public.user_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  age_confirmed boolean not null default false,
  gender text,
  height_cm numeric(5, 1),
  initial_waist_cm numeric(5, 1),
  fitness_level text not null default 'Iniciante' check (fitness_level in ('Iniciante', 'Intermédio', 'Avançado')),
  main_objective text not null,
  workout_duration_min integer not null default 20 check (workout_duration_min in (10, 20, 30)),
  dietary_preferences text[] not null default '{}',
  food_restrictions text not null default '',
  is_pregnant boolean not null default false,
  is_postpartum boolean not null default false,
  is_breastfeeding boolean not null default false,
  has_medical_condition boolean not null default false,
  medical_clearance_required boolean not null default false,
  hide_waist_numbers boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 3. program_progress
create table if not exists public.program_progress (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  current_day integer not null default 1 check (current_day between 1 and 20),
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. daily_tasks
create table if not exists public.daily_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  program_day integer not null check (program_day between 1 and 20),
  nutrition_done boolean not null default false,
  activity_done boolean not null default false,
  hydration_done boolean not null default false,
  habit_done boolean not null default false,
  day_completed boolean not null default false,
  completed_at timestamptz,
  unique (user_id, program_day)
);

-- 5. recipes
create table if not exists public.recipes (
  id text primary key,
  name text not null,
  category text not null check (category in ('Pequeno-almoço', 'Almoço e Jantar')),
  prep_time_min integer not null,
  image_url text,
  summary text not null,
  ingredients jsonb not null default '[]'::jsonb,
  steps jsonb not null default '[]'::jsonb,
  portion_guidance text not null,
  nutritional_tips text not null,
  local_highlights text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- 6. saved_recipes
create table if not exists public.saved_recipes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  recipe_id text not null references public.recipes (id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

-- 7. workouts
create table if not exists public.workouts (
  id text primary key,
  code text not null check (code in ('A', 'B', 'C')),
  name text not null,
  subtitle text not null,
  focus text not null,
  base_duration_min integer not null,
  image_url text,
  exercises jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 8. workout_history
create table if not exists public.workout_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  workout_id text not null references public.workouts (id),
  level text not null check (level in ('Iniciante', 'Intermédio', 'Avançado')),
  duration_sec integer not null,
  completed_exercises integer not null,
  total_exercises integer not null,
  program_day integer not null check (program_day between 1 and 20),
  completed_at timestamptz not null default now()
);

-- 9. waist_measurements
create table if not exists public.waist_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  program_day integer not null check (program_day in (1, 6, 11, 16, 20)),
  waist_cm numeric(5, 1),
  energy_level integer not null check (energy_level between 1 and 5),
  sleep_hours numeric(3, 1) not null check (sleep_hours between 0 and 24),
  notes text default '',
  recorded_at timestamptz not null default now(),
  unique (user_id, program_day)
);

-- 10. daily_tips
create table if not exists public.daily_tips (
  id text primary key,
  day_number integer,
  category text not null check (category in ('Nutrição', 'Hidratação', 'Movimento', 'Sono', 'Motivação')),
  title text not null,
  content text not null,
  practical_step text not null,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.program_progress enable row level security;
alter table public.daily_tasks enable row level security;
alter table public.recipes enable row level security;
alter table public.saved_recipes enable row level security;
alter table public.workouts enable row level security;
alter table public.workout_history enable row level security;
alter table public.waist_measurements enable row level security;
alter table public.daily_tips enable row level security;

-- Helper function for admin checks
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Personal data policies (users only access their own records)
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "preferences_own" on public.user_preferences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "progress_own" on public.program_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "tasks_own" on public.daily_tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "saved_recipes_own" on public.saved_recipes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "workout_history_own" on public.workout_history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "measurements_own" on public.waist_measurements
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Content catalog policies (public read, admin write)
create policy "recipes_read_all" on public.recipes for select using (true);
create policy "recipes_admin_write" on public.recipes for all using (public.is_admin()) with check (public.is_admin());

create policy "workouts_read_all" on public.workouts for select using (true);
create policy "workouts_admin_write" on public.workouts for all using (public.is_admin()) with check (public.is_admin());

create policy "tips_read_all" on public.daily_tips for select using (true);
create policy "tips_admin_write" on public.daily_tips for all using (public.is_admin()) with check (public.is_admin());
