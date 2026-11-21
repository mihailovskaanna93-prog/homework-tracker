-- ============================================================
-- Homework Tracker — начальная миграция
-- Выполнить в Supabase Dashboard → SQL Editor
-- ============================================================

-- ---------- Профили ----------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null default 'User',
  theme text not null default 'light' check (theme in ('light', 'dark')),
  language text not null default 'ru' check (language in ('ru', 'en')),
  date_format text not null default 'dd.mm.yyyy'
    check (date_format in ('dd.mm.yyyy', 'mm/dd/yyyy', 'yyyy-mm-dd')),
  created_at timestamptz not null default now()
);

-- Профиль создаётся автоматически при регистрации.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Предметы ----------

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0),
  color text not null default '#2563EB',
  icon text not null default 'Book',
  created_at timestamptz not null default now()
);

create index if not exists subjects_user_id_idx on public.subjects (user_id);

-- ---------- Домашние задания ----------

create table if not exists public.homework (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject_id uuid references public.subjects (id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  description text,
  due_date timestamptz not null,
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'completed')),
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high')),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists homework_user_id_idx on public.homework (user_id);
create index if not exists homework_due_date_idx on public.homework (due_date);
create index if not exists homework_subject_id_idx on public.homework (subject_id);

-- updated_at обновляется автоматически.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists homework_touch_updated_at on public.homework;
create trigger homework_touch_updated_at
  before update on public.homework
  for each row execute function public.touch_updated_at();

-- ---------- Row Level Security ----------

alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.homework enable row level security;

-- profiles: пользователь видит и меняет только свой профиль.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- subjects: только собственные предметы.
drop policy if exists "subjects_select_own" on public.subjects;
create policy "subjects_select_own"
  on public.subjects for select
  using (auth.uid() = user_id);

drop policy if exists "subjects_insert_own" on public.subjects;
create policy "subjects_insert_own"
  on public.subjects for insert
  with check (auth.uid() = user_id);

drop policy if exists "subjects_update_own" on public.subjects;
create policy "subjects_update_own"
  on public.subjects for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "subjects_delete_own" on public.subjects;
create policy "subjects_delete_own"
  on public.subjects for delete
  using (auth.uid() = user_id);

-- homework: только собственные задания; subject_id обязан принадлежать
-- тому же пользователю (или быть пустым).
drop policy if exists "homework_select_own" on public.homework;
create policy "homework_select_own"
  on public.homework for select
  using (auth.uid() = user_id);

drop policy if exists "homework_insert_own" on public.homework;
create policy "homework_insert_own"
  on public.homework for insert
  with check (
    auth.uid() = user_id
    and (
      subject_id is null
      or exists (
        select 1 from public.subjects s
        where s.id = subject_id and s.user_id = auth.uid()
      )
    )
  );

drop policy if exists "homework_update_own" on public.homework;
create policy "homework_update_own"
  on public.homework for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and (
      subject_id is null
      or exists (
        select 1 from public.subjects s
        where s.id = subject_id and s.user_id = auth.uid()
      )
    )
  );

drop policy if exists "homework_delete_own" on public.homework;
create policy "homework_delete_own"
  on public.homework for delete
  using (auth.uid() = user_id);

-- ---------- Удаление аккаунта ----------

-- Пользователь удаляет сам себя: запись в auth.users каскадно удаляет
-- профиль, предметы и задания (все FK ссылаются на auth.users ON DELETE CASCADE).
-- Вызывается из приложения: select supabase.rpc('delete_my_account').
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on function public.delete_my_account() from public;
revoke all on function public.delete_my_account() from anon;
grant execute on function public.delete_my_account() to authenticated;
