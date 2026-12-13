-- =====================================================================
-- Adheesh Guitar Academy: database schema and security rules
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Safe to re-run: it drops and recreates policies and functions.
-- Every table has Row Level Security (RLS) switched on, so the public
-- "anon" key in the website can only do what these policies allow.
-- =====================================================================

-- ---------- Tables ----------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  username      text not null,
  display_name  text not null,
  role          text not null default 'student' check (role in ('student', 'admin')),
  approved      boolean not null default true,
  banned        boolean not null default false,
  grade         text not null default 'debut' check (grade in ('debut','g1','g2','g3','g4','g5','g6','g7','g8')),
  guitar        text check (guitar in ('electric', 'acoustic', 'classical')),
  created_at    timestamptz not null default now(),
  last_seen     timestamptz,
  constraint username_format check (username ~ '^[a-z0-9_]{3,20}$'),
  constraint display_name_len check (char_length(display_name) between 2 and 30)
);
create unique index if not exists profiles_username_lower on public.profiles (lower(username));

create table if not exists public.settings (
  key        text primary key check (key ~ '^[a-z_]{2,40}$'),
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.faq (
  id         bigint generated always as identity primary key,
  question   text not null check (char_length(question) between 3 and 200),
  answer     text not null check (char_length(answer) between 1 and 1500),
  keywords   text not null default '' check (char_length(keywords) <= 300),
  created_at timestamptz not null default now()
);

create table if not exists public.results (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  kind       text not null check (kind in ('package', 'grade_check', 'test', 'practice', 'game', 'assignment')),
  ref        text not null check (char_length(ref) between 1 and 80),
  score      int  not null,
  max_score  int  not null,
  created_at timestamptz not null default now(),
  constraint score_range check (score >= 0 and max_score between 1 and 200 and score <= max_score)
);
create index if not exists results_user_idx on public.results (user_id, created_at desc);

create table if not exists public.progress (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  key        text not null check (key ~ '^[a-z0-9-]{3,30}$'),
  stars      int  not null check (stars between 0 and 3),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

create table if not exists public.points (
  id          bigint generated always as identity primary key,
  student_id  uuid not null references public.profiles (id) on delete cascade,
  awarded_by  uuid default auth.uid() references public.profiles (id) on delete set null,
  points      int  not null check (points between -100 and 100 and points <> 0),
  category    text not null check (char_length(category) between 1 and 30),
  reason      text not null default '' check (char_length(reason) <= 200),
  lesson_date date not null default current_date,
  created_at  timestamptz not null default now()
);
create index if not exists points_student_idx on public.points (student_id);

-- Only the chatbot server function writes here (to rate-limit AI questions).
create table if not exists public.chat_usage (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists chat_usage_user_idx on public.chat_usage (user_id, created_at desc);

-- ---------- Helper functions ----------
-- Admin check. If the admin has switched on two-step login (an authenticator app),
-- admin powers only work after the 6-digit code has been entered (session level aal2).
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and not banned)
     and (not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified')
          or coalesce(auth.jwt() ->> 'aal', '') = 'aal2');
$$;

create or replace function public.is_active() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and approved and not banned);
$$;

create or replace function public.setting(k text) returns jsonb
language sql stable security definer set search_path = public as $$
  select value from public.settings where key = k;
$$;

-- New sign-up -> create profile. Role is ALWAYS 'student' (metadata cannot make an admin).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  uname text := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
  dname text := btrim(coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  need_approval boolean := coalesce((public.setting('require_approval'))::boolean, false);
begin
  if uname !~ '^[a-z0-9_]{3,20}$' or exists (select 1 from public.profiles where lower(username) = uname) then
    uname := 'student_' || substr(replace(new.id::text, '-', ''), 1, 8);
  end if;
  dname := regexp_replace(dname, '[<>]', '', 'g');
  if char_length(dname) < 2 or char_length(dname) > 30 then dname := uname; end if;
  insert into public.profiles (id, username, display_name, approved)
  values (new.id, uname, left(dname, 30), not need_approval);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Students cannot change their own role, approval, ban status or id.
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.role is distinct from old.role or new.approved is distinct from old.approved
       or new.banned is distinct from old.banned or new.grade is distinct from old.grade or new.id is distinct from old.id
       or new.created_at is distinct from old.created_at then
      raise exception 'You are not allowed to change that field';
    end if;
  end if;
  new.display_name := regexp_replace(btrim(new.display_name), '[<>]', '', 'g');
  new.username := lower(new.username);
  return new;
end $$;
drop trigger if exists protect_profile on public.profiles;
create trigger protect_profile before update on public.profiles
  for each row execute function public.protect_profile();

-- Anti-spam: at most 60 results per student per 10 minutes.
create or replace function public.limit_results() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.results where user_id = new.user_id and created_at > now() - interval '10 minutes') >= 60 then
    raise exception 'Too many results saved in a short time. Please wait a few minutes.';
  end if;
  return new;
end $$;
drop trigger if exists limit_results on public.results;
create trigger limit_results before insert on public.results
  for each row execute function public.limit_results();

-- ---------- Row Level Security ----------
alter table public.profiles   enable row level security;
alter table public.settings   enable row level security;
alter table public.faq        enable row level security;
alter table public.results    enable row level security;
alter table public.progress   enable row level security;
alter table public.points     enable row level security;
alter table public.chat_usage enable row level security;

drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "profiles: update own or admin" on public.profiles;
create policy "profiles: update own or admin" on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()))
  with check (id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "settings: anyone can read" on public.settings;
create policy "settings: anyone can read" on public.settings for select to anon, authenticated using (true);
drop policy if exists "settings: admin writes" on public.settings;
create policy "settings: admin writes" on public.settings for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "faq: members read" on public.faq;
create policy "faq: members read" on public.faq for select to authenticated using (true);
drop policy if exists "faq: admin writes" on public.faq;
create policy "faq: admin writes" on public.faq for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "results: read own or admin" on public.results;
create policy "results: read own or admin" on public.results for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "results: insert own" on public.results;
create policy "results: insert own" on public.results for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.is_active()));
drop policy if exists "results: admin deletes" on public.results;
create policy "results: admin deletes" on public.results for delete to authenticated
  using ((select public.is_admin()));

drop policy if exists "progress: read own or admin" on public.progress;
create policy "progress: read own or admin" on public.progress for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "progress: insert own" on public.progress;
create policy "progress: insert own" on public.progress for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.is_active()));
drop policy if exists "progress: update own" on public.progress;
create policy "progress: update own" on public.progress for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and (select public.is_active()));

drop policy if exists "points: read own or admin" on public.points;
create policy "points: read own or admin" on public.points for select to authenticated
  using (student_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "points: admin writes" on public.points;
create policy "points: admin writes" on public.points for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
-- chat_usage: no policies on purpose. Only the server (service role) can touch it.

-- ---------- Safe functions the website can call ----------
-- Leaderboard: only display names and totals, never emails.
create or replace function public.leaderboard()
returns table (rank bigint, display_name text, grade text, total_points bigint, is_me boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.is_active() then
    raise exception 'Please log in';
  end if;
  if not public.is_admin() and coalesce((public.setting('leaderboard_enabled'))::boolean, true) = false then
    return;
  end if;
  return query
    select rank() over (order by coalesce(sum(pt.points), 0) desc) as rank,
           p.display_name, p.grade, coalesce(sum(pt.points), 0)::bigint as total_points, p.id = auth.uid()
    from public.profiles p left join public.points pt on pt.student_id = p.id
    where p.role = 'student' and p.approved and not p.banned
    group by p.id
    order by total_points desc, p.display_name;
end $$;

-- Admin-only list of students with their email (emails live in auth.users).
create or replace function public.admin_students()
returns table (id uuid, email text, username text, display_name text, role text, approved boolean, banned boolean,
               grade text, guitar text, created_at timestamptz, last_seen timestamptz, total_points bigint, results_count bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  return query
    select p.id, u.email::text, p.username, p.display_name, p.role, p.approved, p.banned, p.grade, p.guitar, p.created_at, p.last_seen,
           (select coalesce(sum(x.points), 0) from public.points x where x.student_id = p.id)::bigint,
           (select count(*) from public.results r where r.user_id = p.id)::bigint
    from public.profiles p join auth.users u on u.id = p.id
    order by p.created_at desc;
end $$;

-- Record "last seen" without giving students a general update right on other columns.
create or replace function public.touch_last_seen() returns void
language sql security definer set search_path = public as $$
  update public.profiles set last_seen = now() where id = auth.uid();
$$;

revoke all on function public.leaderboard() from public, anon;
revoke all on function public.admin_students() from public, anon;
revoke all on function public.touch_last_seen() from public, anon;
grant execute on function public.leaderboard() to authenticated;
grant execute on function public.admin_students() to authenticated;
grant execute on function public.touch_last_seen() to authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.protect_profile() from public, anon, authenticated;
revoke all on function public.limit_results() from public, anon, authenticated;

-- ---------- Default settings (edit them from the Admin page) ----------
insert into public.settings (key, value) values
  ('require_approval',    'false'),
  ('leaderboard_enabled', 'true'),
  ('ai_enabled',          'false'),
  ('announcement',        '""'),
  ('welcome',             '"Learn guitar from Debut to Grade 8 with Adheesh: lessons, songs, quizzes and a studio, all in one place."'),
  ('point_categories',    '["Attendance","Practice","Performance","Theory","Effort","Bonus"]')
on conflict (key) do nothing;


-- =====================================================================
-- VERSION 2: teacher content tools (question bank, quizzes, tasks,
-- class scores, videos, lesson notes, look and feel). Safe to re-run.
-- =====================================================================
alter table public.results drop constraint if exists results_kind_check;
alter table public.results add constraint results_kind_check check (kind in ('package', 'grade_check', 'test', 'practice', 'game', 'assignment'));

-- Your own quiz questions.
create table if not exists public.questions (
  id          bigint generated always as identity primary key,
  grade       text not null check (grade in ('debut','g1','g2','g3','g4','g5','g6','g7','g8')),
  topic       text not null default '' check (char_length(topic) <= 60),
  pkg         text check (pkg is null or pkg ~ '^(debut|g[1-8])-([1-9]|1[0-3])$'),
  question    text not null check (char_length(question) between 3 and 300),
  answer      text not null check (char_length(answer) between 1 and 120),
  wrongs      text[] not null check (array_length(wrongs, 1) between 1 and 5 and char_length(array_to_string(wrongs, '|')) <= 600),
  explanation text not null default '' check (char_length(explanation) <= 500),
  image_url   text check (image_url is null or (image_url ~ '^https://[^\s"''<>()]+$' and char_length(image_url) <= 500)),
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);
create index if not exists questions_grade_idx on public.questions (grade);

-- Quizzes you build from the question pool. items = [{"b":"g1-3-0"} built-in, {"c":12} your question, {"g":"note","n":5,"lvl":1} auto]
create table if not exists public.quizzes (
  id          bigint generated always as identity primary key,
  title       text not null check (char_length(title) between 2 and 80),
  description text not null default '' check (char_length(description) <= 300),
  items       jsonb not null default '[]' check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) <= 100),
  shuffle     boolean not null default true,
  created_at  timestamptz not null default now()
);

-- Tasks you give to one student, a grade, or the whole class.
create table if not exists public.assignments (
  id          bigint generated always as identity primary key,
  student_id  uuid references public.profiles (id) on delete cascade,
  grade       text check (grade is null or grade in ('debut','g1','g2','g3','g4','g5','g6','g7','g8')),
  kind        text not null check (kind in ('quiz', 'game', 'video', 'package', 'task')),
  title       text not null check (char_length(title) between 2 and 100),
  note        text not null default '' check (char_length(note) <= 500),
  ref         jsonb not null default '{}' check (jsonb_typeof(ref) = 'object' and char_length(ref::text) <= 2000),
  due_date    date,
  active      boolean not null default true,
  created_by  uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists assignments_student_idx on public.assignments (student_id);

-- Marks you give in class (for example a performance out of 20).
create table if not exists public.class_scores (
  id          bigint generated always as identity primary key,
  student_id  uuid not null references public.profiles (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 80),
  category    text not null default 'Class' check (char_length(category) between 1 and 30),
  score       numeric(6,1) not null check (score >= 0),
  max_score   numeric(6,1) not null check (max_score > 0 and max_score <= 1000),
  comment     text not null default '' check (char_length(comment) <= 300),
  lesson_date date not null default current_date,
  awarded_by  uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now(),
  constraint class_score_range check (score <= max_score)
);
create index if not exists class_scores_student_idx on public.class_scores (student_id);

-- Practice videos you add (YouTube or any https link).
create table if not exists public.videos (
  id          bigint generated always as identity primary key,
  title       text not null check (char_length(title) between 2 and 120),
  url         text not null check (url ~ '^https://[^\s"''<>]+$' and char_length(url) <= 500),
  board       text not null default 'Any' check (board in ('Rockschool', 'Trinity', 'Any')),
  gtype       text not null default 'Any' check (gtype in ('Electric', 'Acoustic', 'Classical', 'Any')),
  grade       text check (grade is null or grade in ('debut','g1','g2','g3','g4','g5','g6','g7','g8')),
  pkg         text check (pkg is null or pkg ~ '^(debut|g[1-8])-([1-9]|1[0-3])$'),
  song_key    text check (song_key is null or char_length(song_key) <= 200),
  note        text not null default '' check (char_length(note) <= 300),
  created_at  timestamptz not null default now()
);

-- Lesson notes, game choices per package and hidden built-in questions.
create table if not exists public.content (
  key         text primary key check (key ~ '^[a-z0-9_:-]{2,60}$'),
  value       jsonb not null check (char_length(value::text) <= 20000),
  updated_at  timestamptz not null default now()
);

alter table public.questions    enable row level security;
alter table public.quizzes      enable row level security;
alter table public.assignments  enable row level security;
alter table public.class_scores enable row level security;
alter table public.videos       enable row level security;
alter table public.content      enable row level security;

drop policy if exists "questions: members read" on public.questions;
create policy "questions: members read" on public.questions for select to authenticated using (public.is_active() and (active or public.is_admin()));
drop policy if exists "questions: admin writes" on public.questions;
create policy "questions: admin writes" on public.questions for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "quizzes: members read" on public.quizzes;
create policy "quizzes: members read" on public.quizzes for select to authenticated using (public.is_active());
drop policy if exists "quizzes: admin writes" on public.quizzes;
create policy "quizzes: admin writes" on public.quizzes for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "assignments: read mine or admin" on public.assignments;
create policy "assignments: read mine or admin" on public.assignments for select to authenticated using (
  public.is_admin() or (public.is_active() and active and (student_id = auth.uid() or (student_id is null and (grade is null or grade = (select p.grade from public.profiles p where p.id = auth.uid()))))));
drop policy if exists "assignments: admin writes" on public.assignments;
create policy "assignments: admin writes" on public.assignments for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "class_scores: read own or admin" on public.class_scores;
create policy "class_scores: read own or admin" on public.class_scores for select to authenticated using (student_id = auth.uid() or public.is_admin());
drop policy if exists "class_scores: admin writes" on public.class_scores;
create policy "class_scores: admin writes" on public.class_scores for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "videos: members read" on public.videos;
create policy "videos: members read" on public.videos for select to authenticated using (public.is_active());
drop policy if exists "videos: admin writes" on public.videos;
create policy "videos: admin writes" on public.videos for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "content: members read" on public.content;
create policy "content: members read" on public.content for select to authenticated using (public.is_active());
drop policy if exists "content: admin writes" on public.content;
create policy "content: admin writes" on public.content for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- The teacher can correct any saved result.
drop policy if exists "results: admin updates" on public.results;
create policy "results: admin updates" on public.results for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- New default settings (look and feel). Edit them on the Admin page.
insert into public.settings (key, value) values
  ('theme',      '{"accent":"","bg":"","panel":"","ink":"","mode":"auto","bg_image":"","font_scale":100,"radius":18}'),
  ('site_name',  '""'),
  ('tagline',    '""'),
  ('note_names', '"us"'),
  ('show_class_scores', 'true')
on conflict (key) do nothing;

-- =====================================================================
-- v3: Looper recordings (audio files in Storage, details in a table)
-- =====================================================================
create table if not exists public.recordings (
  id uuid primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'My loop' check (char_length(title) <= 80),
  path text not null check (char_length(path) <= 200),
  bpm int check (bpm between 20 and 400),
  beats int check (beats between 1 and 12),
  bars int check (bars between 1 and 256),
  seconds numeric check (seconds >= 0 and seconds <= 900),
  bytes int check (bytes >= 0 and bytes <= 15000000),
  tracks text check (char_length(tracks) <= 400),
  teacher_note text check (char_length(teacher_note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists recordings_user_idx on public.recordings (user_id, updated_at desc);
alter table public.recordings enable row level security;

-- Students keep up to 60 recordings each; only the teacher can write teacher_note.
create or replace function public.recordings_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    if tg_op = 'INSERT' then
      new.teacher_note := null;
      if (select count(*) from public.recordings where user_id = new.user_id) >= 60 then
        raise exception 'You have 60 recordings saved. Delete some old ones first.';
      end if;
    else
      new.teacher_note := old.teacher_note; new.user_id := old.user_id; new.path := old.path;
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists recordings_guard on public.recordings;
create trigger recordings_guard before insert or update on public.recordings for each row execute function public.recordings_guard();

drop policy if exists "recordings: own or admin read" on public.recordings;
create policy "recordings: own or admin read" on public.recordings for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "recordings: own insert" on public.recordings;
create policy "recordings: own insert" on public.recordings for insert to authenticated with check (user_id = (select auth.uid()) and (select public.is_active()) and path like (select auth.uid())::text || '/%');
drop policy if exists "recordings: own or admin update" on public.recordings;
create policy "recordings: own or admin update" on public.recordings for update to authenticated using (user_id = (select auth.uid()) or (select public.is_admin())) with check (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "recordings: own or admin delete" on public.recordings;
create policy "recordings: own or admin delete" on public.recordings for delete to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));

-- Private storage bucket: 10 MB per file, MP3 only. Each student writes only inside their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recordings', 'recordings', false, 10485760, array['audio/mpeg'])
on conflict (id) do update set public = false, file_size_limit = 10485760, allowed_mime_types = array['audio/mpeg'];

drop policy if exists "rec files: own or admin read" on storage.objects;
create policy "rec files: own or admin read" on storage.objects for select to authenticated
  using (bucket_id = 'recordings' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin())));
drop policy if exists "rec files: own insert" on storage.objects;
create policy "rec files: own insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'recordings' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.is_active()));
drop policy if exists "rec files: own update" on storage.objects;
create policy "rec files: own update" on storage.objects for update to authenticated
  using (bucket_id = 'recordings' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'recordings' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "rec files: own or admin delete" on storage.objects;
create policy "rec files: own or admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'recordings' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin())));

-- =====================================================================
-- Table permissions for the website. Newer Supabase projects no longer give
-- these automatically. Row Level Security above still decides WHICH rows.
-- =====================================================================
grant usage on schema public to anon, authenticated;
revoke truncate, trigger, references on all tables in schema public from anon, authenticated;
grant select on public.settings to anon;
grant select, insert, update, delete on
  public.profiles, public.settings, public.faq, public.results, public.progress, public.points,
  public.questions, public.quizzes, public.assignments, public.class_scores, public.videos, public.content, public.recordings
  to authenticated;
revoke all on public.chat_usage from anon, authenticated;
grant usage, select on all sequences in schema public to authenticated;
-- Helper functions: only signed-in users need them; trigger functions are never called directly.
revoke execute on function public.is_admin(), public.is_active(), public.setting(text) from public, anon;
grant execute on function public.is_admin(), public.is_active(), public.setting(text) to authenticated;
revoke execute on function public.recordings_guard() from public, anon, authenticated;

-- =====================================================================
-- v4: Invite-only sign-up. The teacher creates a unique link per person.
-- Each link works once. Enforced inside the database, not just the page.
-- =====================================================================
create table if not exists public.invites (
  id          bigint generated always as identity primary key,
  token       text not null unique default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  name        text not null default '' check (char_length(name) <= 30),
  email       text check (email is null or (char_length(email) <= 254 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$')),
  grade       text not null default 'debut' check (grade in ('debut','g1','g2','g3','g4','g5','g6','g7','g8')),
  note        text not null default '' check (char_length(note) <= 200),
  expires_at  timestamptz not null default now() + interval '14 days',
  revoked     boolean not null default false,
  used_by     uuid references public.profiles (id) on delete set null,
  used_at     timestamptz,
  created_at  timestamptz not null default now()
);
alter table public.invites enable row level security;
drop policy if exists "invites: admin only" on public.invites;
create policy "invites: admin only" on public.invites for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
grant select, insert, update, delete on public.invites to authenticated;
revoke all on public.invites from anon;

insert into public.settings (key, value) values ('invite_only', 'true') on conflict (key) do nothing;

-- The sign-up page asks: is this link OK? Only answers about the exact (unguessable) token given.
create or replace function public.check_invite(t text)
returns table (ok boolean, reason text, name text, grade text, email text, invite_only boolean, open_bootstrap boolean)
language plpgsql stable security definer set search_path = public as $$
declare i public.invites; inv_only boolean := coalesce((public.setting('invite_only'))::boolean, true);
  boot boolean := not exists (select 1 from public.profiles where role = 'admin');
begin
  if t is null or t !~ '^[a-f0-9]{64}$' then
    return query select false, 'missing'::text, null::text, null::text, null::text, inv_only, boot; return;
  end if;
  select * into i from public.invites where token = t;
  if not found then return query select false, 'invalid'::text, null::text, null::text, null::text, inv_only, boot; return; end if;
  if i.revoked then return query select false, 'revoked'::text, null::text, null::text, null::text, inv_only, boot; return; end if;
  if i.used_by is not null or i.used_at is not null then return query select false, 'used'::text, null::text, null::text, null::text, inv_only, boot; return; end if;
  if i.expires_at < now() then return query select false, 'expired'::text, null::text, null::text, null::text, inv_only, boot; return; end if;
  return query select true, 'ok'::text, i.name, i.grade, i.email, inv_only, boot;
end $$;
revoke all on function public.check_invite(text) from public;
grant execute on function public.check_invite(text) to anon, authenticated;

-- New sign-up -> check the invite, then create the profile. Role is ALWAYS 'student'.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  uname text := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
  dname text := btrim(coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  tok   text := coalesce(new.raw_user_meta_data ->> 'invite', '');
  need_approval boolean := coalesce((public.setting('require_approval'))::boolean, false);
  inv_only boolean := coalesce((public.setting('invite_only'))::boolean, true);
  inv   public.invites;
  g     text := 'debut';
begin
  if tok ~ '^[a-f0-9]{64}$' then
    select * into inv from public.invites where token = tok for update;
  end if;
  if inv.id is not null and (inv.revoked or inv.used_at is not null or inv.expires_at < now()
       or (inv.email is not null and lower(inv.email) <> lower(new.email))) then
    inv := null;
  end if;
  -- Invite-only: no valid invite = no account. The very first account (before any admin exists) is allowed so the teacher can join.
  if inv.id is null and inv_only and exists (select 1 from public.profiles where role = 'admin') then
    raise exception 'INVITE_REQUIRED: a valid invite link is needed to sign up';
  end if;
  if uname !~ '^[a-z0-9_]{3,20}$' or exists (select 1 from public.profiles where lower(username) = uname) then
    uname := 'student_' || substr(replace(new.id::text, '-', ''), 1, 8);
  end if;
  dname := regexp_replace(dname, '[<>]', '', 'g');
  if char_length(dname) < 2 and inv.id is not null then dname := regexp_replace(inv.name, '[<>]', '', 'g'); end if;
  if char_length(dname) < 2 or char_length(dname) > 30 then dname := uname; end if;
  if inv.id is not null then g := inv.grade; end if;
  insert into public.profiles (id, username, display_name, approved, grade)
  values (new.id, uname, left(dname, 30), (inv.id is not null) or not need_approval, g);
  if inv.id is not null then update public.invites set used_by = new.id, used_at = now() where id = inv.id; end if;
  return new;
end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- =====================================================================
-- v5: Two-step login required + teacher approval for every new account
-- =====================================================================
alter table public.profiles add column if not exists notified_at timestamptz;
insert into public.settings (key, value) values ('require_twostep', 'false') on conflict (key) do nothing;
update public.settings set value = 'true', updated_at = now() where key = 'require_approval';

-- Signed-in with the two-step code (or two-step not required).
create or replace function public.has_2fa_ok() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((public.setting('require_twostep'))::boolean, false) = false
      or coalesce(auth.jwt() ->> 'aal', '') = 'aal2';
$$;

create or replace function public.is_active() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and approved and not banned) and public.has_2fa_ok();
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and not banned)
     and public.has_2fa_ok()
     and (not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified')
          or coalesce(auth.jwt() ->> 'aal', '') = 'aal2');
$$;
revoke execute on function public.has_2fa_ok() from public, anon;
grant execute on function public.has_2fa_ok() to authenticated;

-- New accounts always wait for the teacher (when require_approval is on), even with an invite link.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  uname text := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
  dname text := btrim(coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  tok   text := coalesce(new.raw_user_meta_data ->> 'invite', '');
  need_approval boolean := coalesce((public.setting('require_approval'))::boolean, false);
  inv_only boolean := coalesce((public.setting('invite_only'))::boolean, true);
  inv   public.invites;
  g     text := 'debut';
begin
  if tok ~ '^[a-f0-9]{64}$' then
    select * into inv from public.invites where token = tok for update;
  end if;
  if inv.id is not null and (inv.revoked or inv.used_at is not null or inv.expires_at < now()
       or (inv.email is not null and lower(inv.email) <> lower(new.email))) then
    inv := null;
  end if;
  if inv.id is null and inv_only and exists (select 1 from public.profiles where role = 'admin') then
    raise exception 'INVITE_REQUIRED: a valid invite link is needed to sign up';
  end if;
  if uname !~ '^[a-z0-9_]{3,20}$' or exists (select 1 from public.profiles where lower(username) = uname) then
    uname := 'student_' || substr(replace(new.id::text, '-', ''), 1, 8);
  end if;
  dname := regexp_replace(dname, '[<>]', '', 'g');
  if char_length(dname) < 2 and inv.id is not null then dname := regexp_replace(inv.name, '[<>]', '', 'g'); end if;
  if char_length(dname) < 2 or char_length(dname) > 30 then dname := uname; end if;
  if inv.id is not null then g := inv.grade; end if;
  insert into public.profiles (id, username, display_name, approved, grade)
  values (new.id, uname, left(dname, 30), not need_approval, g);
  if inv.id is not null then update public.invites set used_by = new.id, used_at = now() where id = inv.id; end if;
  return new;
end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- Students cannot touch the "teacher was told" marker.
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.role is distinct from old.role or new.approved is distinct from old.approved
       or new.banned is distinct from old.banned or new.grade is distinct from old.grade or new.id is distinct from old.id
       or new.created_at is distinct from old.created_at or new.notified_at is distinct from old.notified_at then
      raise exception 'You are not allowed to change that field';
    end if;
  end if;
  new.display_name := regexp_replace(btrim(new.display_name), '[<>]', '', 'g');
  new.username := lower(new.username);
  return new;
end $$;
revoke all on function public.protect_profile() from public, anon, authenticated;

-- =====================================================================
-- AFTER you sign up on your own website, make yourself the admin:
--   update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'YOUR-EMAIL@example.com');
-- =====================================================================
-- v6: one score for the leaderboard. Teacher points count 1:1, every mark (weekly mark, class score, final test)
-- adds its percentage as points out of 10 (8/10 = 8 points, 45/50 = 9 points).
drop function if exists public.leaderboard();
create function public.leaderboard()
returns table (rank bigint, display_name text, grade text, total_points bigint, is_me boolean, award_points bigint, mark_points bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.is_active() then
    raise exception 'Please log in';
  end if;
  if not public.is_admin() and coalesce((public.setting('leaderboard_enabled'))::boolean, true) = false then
    return;
  end if;
  return query
    with a as (select student_id, sum(points)::bigint s from public.points group by student_id),
         m as (select student_id, sum(round(score / max_score * 10))::bigint s from public.class_scores group by student_id)
    select rank() over (order by coalesce(a.s, 0) + coalesce(m.s, 0) desc) as rank,
           p.display_name, p.grade, (coalesce(a.s, 0) + coalesce(m.s, 0))::bigint as total_points, p.id = auth.uid(),
           coalesce(a.s, 0)::bigint, coalesce(m.s, 0)::bigint
    from public.profiles p left join a on a.student_id = p.id left join m on m.student_id = p.id
    where p.role = 'student' and p.approved and not p.banned
    order by total_points desc, p.display_name;
end $$;
revoke all on function public.leaderboard() from public, anon;
grant execute on function public.leaderboard() to authenticated;
-- v7: XP, levels, streaks, practice time, upcoming lessons, weekly / monthly / all-time leaderboards.
-- XP rules (the same everywhere, so the dashboard and the leaderboard always agree):
--   class points from the teacher: 10 XP per point
--   marks (weekly marks, class scores, Final Test): mark out of 10 x 10 XP (8/10 = 80 XP)
--   practice: every finished lesson quiz, game or test gives 5 to 15 XP, at most 150 XP a day
--   practice time in the app: 1 XP a minute, at most 60 XP a day

create table if not exists public.practice_log (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day     date not null default (now() at time zone 'Asia/Singapore')::date,
  minutes int  not null default 0 check (minutes between 0 and 240),
  primary key (user_id, day)
);
alter table public.practice_log enable row level security;
drop policy if exists "practice_log: read own or admin" on public.practice_log;
create policy "practice_log: read own or admin" on public.practice_log for select to authenticated using (user_id = auth.uid() or public.is_admin());
grant select on public.practice_log to authenticated;

create or replace function public.log_practice(mins int)
returns int language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'Asia/Singapore')::date; total int;
begin
  if auth.uid() is null or not public.is_active() then raise exception 'Please log in'; end if;
  if mins is null or mins < 1 or mins > 10 then raise exception 'Bad minutes'; end if;
  insert into public.practice_log (user_id, day, minutes) values (auth.uid(), d, mins)
  on conflict (user_id, day) do update set minutes = least(240, public.practice_log.minutes + excluded.minutes)
  returning minutes into total;
  return total;
end $$;
revoke all on function public.log_practice(int) from public, anon;
grant execute on function public.log_practice(int) to authenticated;

create table if not exists public.lesson_slots (
  id          bigint generated always as identity primary key,
  student_id  uuid not null references public.profiles (id) on delete cascade,
  starts_at   timestamptz not null,
  minutes     int not null default 60 check (minutes between 10 and 240),
  note        text not null default '' check (char_length(note) <= 200),
  created_at  timestamptz not null default now()
);
create index if not exists lesson_slots_student_idx on public.lesson_slots (student_id, starts_at);
alter table public.lesson_slots enable row level security;
drop policy if exists "lesson_slots: read own or admin" on public.lesson_slots;
create policy "lesson_slots: read own or admin" on public.lesson_slots for select to authenticated using (student_id = auth.uid() or public.is_admin());
drop policy if exists "lesson_slots: admin writes" on public.lesson_slots;
create policy "lesson_slots: admin writes" on public.lesson_slots for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.lesson_slots to authenticated;

-- XP for one student since a given time (null = all time). Internal helper, not callable by users.
create or replace function public.xp_parts(uid uuid, since timestamptz)
returns table (award_xp bigint, mark_xp bigint, practice_xp bigint, time_xp bigint)
language sql stable security definer set search_path = public as $$
  select
    coalesce((select sum(points) * 10 from public.points where student_id = uid and (since is null or created_at >= since)), 0)::bigint,
    coalesce((select sum(round(score / max_score * 10)) * 10 from public.class_scores where student_id = uid and (since is null or created_at >= since)), 0)::bigint,
    coalesce((select sum(d) from (select least(150, sum(5 + round(10.0 * score / max_score))) d from public.results
       where user_id = uid and (since is null or created_at >= since) group by (created_at at time zone 'Asia/Singapore')::date) x), 0)::bigint,
    coalesce((select sum(least(60, minutes)) from public.practice_log where user_id = uid and (since is null or day >= (since at time zone 'Asia/Singapore')::date)), 0)::bigint
$$;
revoke all on function public.xp_parts(uuid, timestamptz) from public, anon, authenticated;

create or replace function public.period_start(period text) returns timestamptz
language sql stable set search_path = public as $$
  select case period
    when 'week'  then (date_trunc('week',  now() at time zone 'Asia/Singapore')) at time zone 'Asia/Singapore'
    when 'month' then (date_trunc('month', now() at time zone 'Asia/Singapore')) at time zone 'Asia/Singapore'
    else null end
$$;

-- Days in a row with any practice (lesson, game, test, practice time or recording), counting today or yesterday.
create or replace function public.streak_of(uid uuid) returns int
language plpgsql stable security definer set search_path = public as $$
declare d date := (now() at time zone 'Asia/Singapore')::date; n int := 0; days date[];
begin
  select array_agg(distinct x) into days from (
    select (created_at at time zone 'Asia/Singapore')::date x from public.results where user_id = uid and created_at > now() - interval '400 days'
    union select day from public.practice_log where user_id = uid and minutes > 0
    union select (created_at at time zone 'Asia/Singapore')::date from public.recordings where user_id = uid) s;
  if days is null then return 0; end if;
  if not (d = any(days)) then d := d - 1; end if;
  while d = any(days) loop n := n + 1; d := d - 1; end loop;
  return n;
end $$;
revoke all on function public.streak_of(uuid) from public, anon, authenticated;

create or replace function public.student_stats(p_uid uuid default null)
returns table (xp bigint, award_xp bigint, mark_xp bigint, practice_xp bigint, time_xp bigint, xp_week bigint, xp_month bigint, streak int, minutes_week bigint, minutes_total bigint)
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := coalesce(p_uid, auth.uid()); a record; w record; m record;
begin
  if auth.uid() is null or not public.is_active() then raise exception 'Please log in'; end if;
  if uid <> auth.uid() and not public.is_admin() then raise exception 'Not allowed'; end if;
  select * into a from public.xp_parts(uid, null);
  select * into w from public.xp_parts(uid, public.period_start('week'));
  select * into m from public.xp_parts(uid, public.period_start('month'));
  return query select a.award_xp + a.mark_xp + a.practice_xp + a.time_xp, a.award_xp, a.mark_xp, a.practice_xp, a.time_xp,
    w.award_xp + w.mark_xp + w.practice_xp + w.time_xp, m.award_xp + m.mark_xp + m.practice_xp + m.time_xp, public.streak_of(uid),
    coalesce((select sum(minutes) from public.practice_log where user_id = uid and day >= (public.period_start('week') at time zone 'Asia/Singapore')::date), 0)::bigint,
    coalesce((select sum(minutes) from public.practice_log where user_id = uid), 0)::bigint;
end $$;
revoke all on function public.student_stats(uuid) from public, anon;
grant execute on function public.student_stats(uuid) to authenticated;

create or replace function public.leaderboard_xp(period text default 'all')
returns table (rank bigint, display_name text, grade text, xp bigint, award_xp bigint, mark_xp bigint, practice_xp bigint, streak int, is_me boolean)
language plpgsql stable security definer set search_path = public as $$
declare since timestamptz := public.period_start(period);
begin
  if auth.uid() is null or not public.is_active() then raise exception 'Please log in'; end if;
  if period not in ('week', 'month', 'all') then raise exception 'Bad period'; end if;
  if not public.is_admin() and coalesce((public.setting('leaderboard_enabled'))::boolean, true) = false then return; end if;
  return query
    select rank() over (order by (x.award_xp + x.mark_xp + x.practice_xp + x.time_xp) desc), p.display_name, p.grade,
      (x.award_xp + x.mark_xp + x.practice_xp + x.time_xp)::bigint, x.award_xp, x.mark_xp, (x.practice_xp + x.time_xp)::bigint, public.streak_of(p.id), p.id = auth.uid()
    from public.profiles p cross join lateral public.xp_parts(p.id, since) x
    where p.role = 'student' and p.approved and not p.banned
    order by 4 desc, p.display_name;
end $$;
revoke all on function public.leaderboard_xp(text) from public, anon;
grant execute on function public.leaderboard_xp(text) to authenticated;
-- v8: homework uploads (video or audio files, or a link for very big files). Teacher marks them out of 10.
create table if not exists public.homework (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 120),
  note        text not null default '' check (char_length(note) <= 1000),
  kind        text not null check (kind in ('file', 'link')),
  path        text check (path is null or char_length(path) <= 300),
  url         text check (url is null or (url ~ '^https://' and char_length(url) <= 600)),
  mime        text check (mime is null or char_length(mime) <= 100),
  bytes       bigint check (bytes is null or bytes between 0 and 53687091200),
  teacher_note text not null default '' check (char_length(teacher_note) <= 1000),
  mark        numeric(4,1) check (mark is null or mark between 0 and 10),
  marked_at   timestamptz,
  created_at  timestamptz not null default now(),
  check ((kind = 'file' and path is not null) or (kind = 'link' and url is not null))
);
create index if not exists homework_user_idx on public.homework (user_id, created_at desc);
alter table public.homework enable row level security;
drop policy if exists "homework: own or admin read" on public.homework;
create policy "homework: own or admin read" on public.homework for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "homework: own insert" on public.homework;
create policy "homework: own insert" on public.homework for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.is_active()) and mark is null and teacher_note = '' and marked_at is null
    and (kind = 'link' or path like (select auth.uid())::text || '/%'));
drop policy if exists "homework: admin update" on public.homework;
create policy "homework: admin update" on public.homework for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "homework: own unmarked or admin delete" on public.homework;
create policy "homework: own unmarked or admin delete" on public.homework for delete to authenticated using ((user_id = (select auth.uid()) and mark is null) or (select public.is_admin()));
grant select, insert, update, delete on public.homework to authenticated;

-- at most 60 homework items per student, so one person cannot fill the storage
create or replace function public.homework_limit() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() and (select count(*) from public.homework where user_id = new.user_id) >= 60 then
    raise exception 'You have 60 homework items. Ask your teacher to clear some old ones.'; end if;
  return new; end $$;
revoke all on function public.homework_limit() from public, anon, authenticated;
drop trigger if exists homework_limit on public.homework;
create trigger homework_limit before insert on public.homework for each row execute function public.homework_limit();

-- private bucket. 50 MB is the most the Supabase free plan allows per file; on the Pro plan raise file_size_limit (up to many GB).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('homework', 'homework', false, 52428800, array['video/mp4','video/quicktime','video/webm','video/x-m4v','video/3gpp','video/x-matroska','audio/mpeg','audio/mp3','audio/wav','audio/x-wav','audio/wave','audio/vnd.wave','audio/mp4','audio/x-m4a','audio/m4a','audio/aac','audio/ogg','audio/webm','audio/flac','audio/x-flac'])
on conflict (id) do update set public = false, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "hw files: own or admin read" on storage.objects;
create policy "hw files: own or admin read" on storage.objects for select to authenticated
  using (bucket_id = 'homework' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin())));
drop policy if exists "hw files: own insert" on storage.objects;
create policy "hw files: own insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'homework' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.is_active()));
drop policy if exists "hw files: own or admin delete" on storage.objects;
create policy "hw files: own or admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'homework' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin())));

-- ===== v9 =====
-- v9: lesson planner / lesson log. Additive only: two new tables, no existing data touched.
-- Rollback: drop table public.teacher_notes; drop table public.lesson_notes;
create table if not exists public.lesson_notes (
  id          bigint generated always as identity primary key,
  student_id  uuid not null references public.profiles (id) on delete cascade,
  lesson_date date not null default current_date,
  attendance  text not null default 'present' check (attendance in ('present','late','absent','cancelled')),
  topics      text not null default '' check (char_length(topics) <= 600),
  exercises   text not null default '' check (char_length(exercises) <= 600),
  did_well    text not null default '' check (char_length(did_well) <= 600),
  improve     text not null default '' check (char_length(improve) <= 600),
  homework    text not null default '' check (char_length(homework) <= 600),
  next_goals  text not null default '' check (char_length(next_goals) <= 600),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists lesson_notes_student_idx on public.lesson_notes (student_id, lesson_date desc);
alter table public.lesson_notes enable row level security;
drop policy if exists "lesson_notes: read own or admin" on public.lesson_notes;
create policy "lesson_notes: read own or admin" on public.lesson_notes for select to authenticated using (student_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "lesson_notes: admin writes" on public.lesson_notes;
create policy "lesson_notes: admin writes" on public.lesson_notes for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.lesson_notes from anon;
grant select, insert, update, delete on public.lesson_notes to authenticated;

-- Teacher-only notes (learning difficulties, private observations). Students can never read these.
create table if not exists public.teacher_notes (
  id             bigint generated always as identity primary key,
  student_id     uuid not null references public.profiles (id) on delete cascade,
  lesson_note_id bigint references public.lesson_notes (id) on delete cascade,
  note           text not null check (char_length(note) between 1 and 2000),
  created_at     timestamptz not null default now()
);
create index if not exists teacher_notes_student_idx on public.teacher_notes (student_id, created_at desc);
alter table public.teacher_notes enable row level security;
drop policy if exists "teacher_notes: admin only" on public.teacher_notes;
create policy "teacher_notes: admin only" on public.teacher_notes for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.teacher_notes from anon;
grant select, insert, update, delete on public.teacher_notes to authenticated;

-- ===== v10 =====
-- v10: homework can also be a PDF, a photo (PNG, JPEG, HEIC, WEBP) or a Word document. Only widens the allowed file types.
update storage.buckets
set allowed_mime_types = (
  select array(select distinct unnest(coalesce(allowed_mime_types, '{}') || array[
    'application/pdf','image/png','image/jpeg','image/heic','image/heif','image/webp',
    'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document']))
)
where id = 'homework';

-- ===== v11 =====
-- v11: tuition (class calendar, attendance, fees, payments) and monthly / yearly leaderboard winners.
-- Additive only. Rollback: drop table public.tuition_payments, public.tuition_classes, public.tuition_students;
--   drop function public.xp_between(uuid, timestamptz, timestamptz); drop function public.leaderboard_between(date, date, int);
create table if not exists public.tuition_students (
  id            bigint generated always as identity primary key,
  name          text not null check (char_length(name) between 1 and 80),
  profile_id    uuid references public.profiles (id) on delete set null,
  contact       text not null default '' check (char_length(contact) <= 120),
  fee_type      text not null default 'per_lesson' check (fee_type in ('per_lesson', 'monthly')),
  fee           numeric(10,2) not null default 0 check (fee >= 0 and fee <= 100000),
  lesson_minutes int not null default 60 check (lesson_minutes between 10 and 240),
  colour        text not null default '#c9a227' check (colour ~ '^#[0-9a-fA-F]{6}$'),
  active        boolean not null default true,
  start_date    date not null default current_date,
  notes         text not null default '' check (char_length(notes) <= 500),
  created_at    timestamptz not null default now()
);
create table if not exists public.tuition_classes (
  id           bigint generated always as identity primary key,
  student_id   bigint not null references public.tuition_students (id) on delete cascade,
  starts_at    timestamptz not null,
  minutes      int not null default 60 check (minutes between 10 and 240),
  status       text not null default 'scheduled' check (status in ('scheduled', 'present', 'late', 'absent', 'cancelled')),
  charge       boolean not null default true,
  fee_override numeric(10,2) check (fee_override is null or (fee_override >= 0 and fee_override <= 100000)),
  series       text check (series is null or char_length(series) <= 40),
  slot_id      bigint references public.lesson_slots (id) on delete set null,
  note         text not null default '' check (char_length(note) <= 300),
  created_at   timestamptz not null default now()
);
create index if not exists tuition_classes_time_idx on public.tuition_classes (starts_at);
create index if not exists tuition_classes_student_idx on public.tuition_classes (student_id, starts_at);
create table if not exists public.tuition_payments (
  id          bigint generated always as identity primary key,
  student_id  bigint not null references public.tuition_students (id) on delete cascade,
  paid_on     date not null default current_date,
  amount      numeric(10,2) not null check (amount > 0 and amount <= 1000000),
  for_month   text not null check (for_month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  method      text not null default '' check (char_length(method) <= 40),
  note        text not null default '' check (char_length(note) <= 200),
  created_at  timestamptz not null default now()
);
create index if not exists tuition_payments_month_idx on public.tuition_payments (for_month);
alter table public.tuition_students enable row level security;
alter table public.tuition_classes enable row level security;
alter table public.tuition_payments enable row level security;
drop policy if exists "tuition_students: admin only" on public.tuition_students;
create policy "tuition_students: admin only" on public.tuition_students for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "tuition_classes: admin only" on public.tuition_classes;
create policy "tuition_classes: admin only" on public.tuition_classes for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "tuition_payments: admin only" on public.tuition_payments;
create policy "tuition_payments: admin only" on public.tuition_payments for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.tuition_students, public.tuition_classes, public.tuition_payments from anon;
grant select, insert, update, delete on public.tuition_students, public.tuition_classes, public.tuition_payments to authenticated;

-- XP earned between two times (same rules as xp_parts), for monthly and yearly winners.
create or replace function public.xp_between(uid uuid, t0 timestamptz, t1 timestamptz)
returns bigint language sql stable security definer set search_path = public as $$
  select (
    coalesce((select sum(points) * 10 from public.points where student_id = uid and created_at >= t0 and created_at < t1), 0) +
    coalesce((select sum(round(score / max_score * 10)) * 10 from public.class_scores where student_id = uid and created_at >= t0 and created_at < t1), 0) +
    coalesce((select sum(d) from (select least(150, sum(5 + round(10.0 * score / max_score))) d from public.results
       where user_id = uid and created_at >= t0 and created_at < t1 group by (created_at at time zone 'Asia/Singapore')::date) x), 0) +
    coalesce((select sum(least(60, minutes)) from public.practice_log where user_id = uid
       and day >= (t0 at time zone 'Asia/Singapore')::date and day < (t1 at time zone 'Asia/Singapore')::date), 0))::bigint
$$;
revoke all on function public.xp_between(uuid, timestamptz, timestamptz) from public, anon, authenticated;

-- Top students between two dates (Singapore time). Used for "winners of the month" and "champion of the year".
create or replace function public.leaderboard_between(d0 date, d1 date, n int default 3)
returns table (rank bigint, display_name text, grade text, xp bigint, is_me boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.is_active() then raise exception 'Please log in'; end if;
  if d1 <= d0 or d1 - d0 > 400 then raise exception 'Bad dates'; end if;
  if not public.is_admin() and coalesce((public.setting('leaderboard_enabled'))::boolean, true) = false then return; end if;
  return query
    select * from (
      select rank() over (order by public.xp_between(p.id, d0::timestamp at time zone 'Asia/Singapore', d1::timestamp at time zone 'Asia/Singapore') desc) r,
        p.display_name, p.grade, public.xp_between(p.id, d0::timestamp at time zone 'Asia/Singapore', d1::timestamp at time zone 'Asia/Singapore') x, p.id = auth.uid()
      from public.profiles p where p.role = 'student' and p.approved and not p.banned) t
    where t.x > 0 and t.r <= greatest(1, least(n, 50)) order by t.r, t.display_name;
end $$;
revoke all on function public.leaderboard_between(date, date, int) from public, anon;
grant execute on function public.leaderboard_between(date, date, int) to authenticated;

-- v12: notifications (in-app pop-ups + phone/desktop push)
create extension if not exists pg_net with schema extensions;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table if not exists private.push_config (key text primary key, value text not null);

create table if not exists public.notifications (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  kind       text not null default 'info' check (char_length(kind) <= 20),
  title      text not null check (char_length(title) between 1 and 120),
  body       text not null default '' check (char_length(body) <= 400),
  url        text not null default '' check (char_length(url) <= 200),
  created_at timestamptz not null default now(),
  read_at    timestamptz,
  pushed_at  timestamptz
);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);
alter table public.notifications enable row level security;
drop policy if exists "notif: own read" on public.notifications;
create policy "notif: own read" on public.notifications for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "notif: own mark read" on public.notifications;
create policy "notif: own mark read" on public.notifications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "notif: own delete" on public.notifications;
create policy "notif: own delete" on public.notifications for delete to authenticated using (user_id = (select auth.uid()));
grant select, delete on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

create table if not exists public.push_subs (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  endpoint   text not null unique check (endpoint ~ '^https://' and char_length(endpoint) <= 1000),
  p256dh     text not null check (char_length(p256dh) <= 200),
  auth       text not null check (char_length(auth) <= 100),
  ua         text not null default '' check (char_length(ua) <= 200),
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
drop policy if exists "push: own all" on public.push_subs;
create policy "push: own all" on public.push_subs for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, update, delete on public.push_subs to authenticated;

-- Public VAPID key for the browser (safe to share)
create or replace function public.push_public_key() returns text language sql stable security definer set search_path = '' as
$$ select value from private.push_config where key = 'vapid_public' $$;
grant execute on function public.push_public_key() to anon, authenticated;

-- Used only by the push-send edge function (service role)
create or replace function public.push_cfg(k text) returns text language sql stable security definer set search_path = '' as
$$ select value from private.push_config where key = k $$;
revoke execute on function public.push_cfg(text) from public, anon, authenticated;
grant execute on function public.push_cfg(text) to service_role;

-- Students who should get class-wide messages
create or replace function private.student_ids(g text default null) returns setof uuid language sql stable security definer set search_path = '' as
$$ select id from public.profiles where role = 'student' and approved and not banned and (g is null or grade = g) $$;
create or replace function private.admin_ids() returns setof uuid language sql stable security definer set search_path = '' as
$$ select id from public.profiles where role = 'admin' and not banned $$;

-- After notifications are added, ask the edge function to push them
create or replace function private.notif_push() returns trigger language plpgsql security definer set search_path = '' as $$
declare ids bigint[]; u text; k text;
begin
  select array_agg(id) into ids from new_rows; if ids is null then return null; end if;
  select value into u from private.push_config where key = 'fn_url'; select value into k from private.push_config where key = 'hook_key';
  if u is null or k is null then return null; end if;
  perform net.http_post(url := u, body := jsonb_build_object('ids', ids), headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-key', k), timeout_milliseconds := 8000);
  return null;
exception when others then return null;
end $$;
drop trigger if exists notif_push on public.notifications;
create trigger notif_push after insert on public.notifications referencing new table as new_rows for each statement execute function private.notif_push();

-- Admin sends a custom message: to everyone, a grade, or one student
create or replace function public.notify_send(p_title text, p_body text default '', p_url text default '', p_student uuid default null, p_grade text default null) returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if not public.is_admin() then raise exception 'Only the teacher can send messages'; end if;
  insert into public.notifications (user_id, kind, title, body, url)
  select s, 'message', left(p_title, 120), left(coalesce(p_body, ''), 400), left(coalesce(p_url, ''), 200)
  from (select p_student as s where p_student is not null union select private.student_ids(p_grade) where p_student is null) t where s is not null;
  get diagnostics n = row_count; return n;
end $$;
revoke execute on function public.notify_send(text, text, text, uuid, text) from public, anon;
grant execute on function public.notify_send(text, text, text, uuid, text) to authenticated;

-- 1. New tasks / homework given
create or replace function private.tg_assign() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifications (user_id, kind, title, body, url)
  select uid, 'task',
    case when count(*) = 1 then '📝 New task: ' || left(min(title), 100) else '📝 ' || count(*) || ' new tasks from your teacher' end,
    case when count(*) = 1 then coalesce(nullif(left(min(note), 200), ''), 'Open the app to start.') || coalesce(' Due ' || to_char(min(due_date), 'DD Mon') || '.', '')
         else left(string_agg(title, ', '), 300) end,
    'app.html'
  from (select coalesce(r.student_id, s) uid, r.title, r.note, r.due_date from new_rows r
        left join lateral (select private.student_ids(r.grade) s where r.student_id is null) x on true where r.active) t
  where uid is not null group by uid;
  return null;
end $$;
drop trigger if exists notif_assign on public.assignments;
create trigger notif_assign after insert on public.assignments referencing new table as new_rows for each statement execute function private.tg_assign();

-- 2. Homework handed in (tell teacher) and marked (tell student)
create or replace function private.tg_hw_in() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifications (user_id, kind, title, body, url)
  select a, 'homework', '📥 Homework from ' || coalesce(p.display_name, 'a student'), left(new.title, 200), 'admin.html#hw'
  from private.admin_ids() a, public.profiles p where p.id = new.user_id;
  return null;
end $$;
drop trigger if exists notif_hw_in on public.homework;
create trigger notif_hw_in after insert on public.homework for each row execute function private.tg_hw_in();
create or replace function private.tg_hw_mark() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.marked_at is null and new.marked_at is not null then
    insert into public.notifications (user_id, kind, title, body, url) values (new.user_id, 'mark',
      '✅ Homework marked' || coalesce(': ' || trim(to_char(new.mark, 'FM90.0')) || '/10', ''),
      left(new.title || coalesce(nullif(' · ' || new.teacher_note, ' · '), ''), 300), 'homework.html');
  end if; return null;
end $$;
drop trigger if exists notif_hw_mark on public.homework;
create trigger notif_hw_mark after update of marked_at on public.homework for each row execute function private.tg_hw_mark();

-- 3. Announcement changed
create or replace function private.tg_announce() returns trigger language plpgsql security definer set search_path = '' as $$
declare t text;
begin
  if new.key <> 'announcement' or jsonb_typeof(new.value) <> 'string' then return null; end if;
  t := trim(new.value #>> '{}'); if t = '' then return null; end if;
  if tg_op = 'UPDATE' and old.value = new.value then return null; end if;
  insert into public.notifications (user_id, kind, title, body, url) select s, 'announce', '📢 Announcement', left(t, 400), 'app.html' from private.student_ids() s;
  return null;
end $$;
drop trigger if exists notif_announce on public.settings;
create trigger notif_announce after insert or update on public.settings for each row execute function private.tg_announce();

-- 4. New student waiting (teacher) and accepted (student)
create or replace function private.tg_profile() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' and new.role = 'student' and not new.approved then
    insert into public.notifications (user_id, kind, title, body, url) select a, 'student', '👋 New student waiting', new.display_name || ' signed up. Tap to review.', 'admin.html#approve' from private.admin_ids() a;
  elsif tg_op = 'UPDATE' and not old.approved and new.approved then
    insert into public.notifications (user_id, kind, title, body, url) values (new.id, 'welcome', '🎉 You''re in!', 'Your teacher accepted your account. Welcome to the academy!', 'app.html');
  end if; return null;
end $$;
drop trigger if exists notif_profile on public.profiles;
create trigger notif_profile after insert or update of approved on public.profiles for each row execute function private.tg_profile();

-- 5. Classes booked (one message per student, even for a weekly series)
create or replace function private.tg_slots() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifications (user_id, kind, title, body, url)
  select student_id, 'class', case when count(*) = 1 then '📅 Class booked' else '📅 ' || count(*) || ' classes booked' end,
    'Next: ' || to_char(min(starts_at) at time zone 'Asia/Singapore', 'Dy DD Mon, HH12:MI AM'), 'account.html'
  from new_rows where student_id is not null and starts_at > now() group by student_id;
  return null;
end $$;
drop trigger if exists notif_slots on public.lesson_slots;
create trigger notif_slots after insert on public.lesson_slots referencing new table as new_rows for each statement execute function private.tg_slots();

-- 6. Points given
create or replace function private.tg_points() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifications (user_id, kind, title, body, url)
  select student_id, 'points', case when sum(points) >= 0 then '⭐ +' || sum(points) || ' points!' else '⭐ Points update: ' || sum(points) end,
    left(coalesce(string_agg(nullif(reason, ''), ', '), 'From your teacher.'), 300), 'points.html'
  from new_rows group by student_id having sum(points) <> 0;
  return null;
end $$;
drop trigger if exists notif_points on public.points;
create trigger notif_points after insert on public.points referencing new table as new_rows for each statement execute function private.tg_points();

-- Tidy: drop read notifications after 60 days
create or replace function public.notif_tidy() returns void language sql security definer set search_path = '' as
$$ delete from public.notifications where user_id = auth.uid() and created_at < now() - interval '60 days' $$;
grant execute on function public.notif_tidy() to authenticated;

-- v12b: hook key is made inside the database (never leaves it); the push-send function makes its own VAPID keys once.
insert into private.push_config(key, value) values
  ('hook_key', encode(extensions.gen_random_bytes(32), 'hex')),
  ('fn_url', 'https://vryjciklnwhubuqnleqc.supabase.co/functions/v1/push-send')
on conflict (key) do nothing;
create or replace function public.push_store_keys(pub text, priv text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from private.push_config where key = 'vapid_private') then return false; end if;
  insert into private.push_config(key, value) values ('vapid_public', pub), ('vapid_private', priv);
  return true;
end $$;
revoke execute on function public.push_store_keys(text, text) from public, anon, authenticated;
grant execute on function public.push_store_keys(text, text) to service_role;
grant select, insert, update, delete on public.notifications to service_role;
grant select, insert, update, delete on public.push_subs to service_role;
grant usage, select on all sequences in schema public to service_role;
revoke execute on function public.notif_tidy() from public, anon; grant execute on function public.notif_tidy() to authenticated;

-- v12e: a weekly series of classes gives one alert, not one per week
create or replace function private.tg_slots() returns trigger language plpgsql security definer set search_path = '' as $$
declare r record; nid bigint; ttl text; n int;
begin
  for r in select student_id, count(*) c, min(starts_at) m from new_rows where student_id is not null and starts_at > now() group by student_id loop
    select id, title into nid, ttl from public.notifications where user_id = r.student_id and kind = 'class' and created_at > now() - interval '3 minutes' order by id desc limit 1;
    if nid is not null then
      n := coalesce(nullif(substring(ttl from '([0-9]+) classes'), '')::int, 1) + r.c;
      update public.notifications set title = '📅 ' || n || ' classes booked' where id = nid;
    else
      insert into public.notifications (user_id, kind, title, body, url) values (r.student_id, 'class',
        case when r.c = 1 then '📅 Class booked' else '📅 ' || r.c || ' classes booked' end,
        'Next: ' || to_char(r.m at time zone 'Asia/Singapore', 'Dy DD Mon, HH12:MI AM'), 'account.html');
    end if;
  end loop;
  return null;
end $$;
