-- Données de progression. Chaque ligne appartient à un utilisateur (RLS).
create table public.profiles (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  exam_date date,
  updated_at timestamptz not null default now()
);

create table public.reviews (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  question_id text not null,
  box smallint not null check (box between 0 and 5),
  due_on date not null,
  seen int not null default 1,
  correct int not null default 0,
  last_correct boolean not null,
  primary key (user_id, question_id)
);

create table public.answers (
  -- fourni par le client : un double envoi n'est compté qu'une fois
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  question_id text not null,
  domain smallint not null check (domain between 1 and 5),
  selected text[] not null,
  correct boolean not null,
  mode text not null check (mode in ('daily', 'domain', 'exam')),
  day date not null,
  answered_at timestamptz not null default now()
);
create index answers_user_day on public.answers (user_id, day);

create table public.exams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  question_ids text[] not null,
  answers jsonb not null default '{}',
  flagged text[] not null default '{}',
  started_at timestamptz not null default now(),
  deadline timestamptz not null,
  submitted_at timestamptz,
  score int,
  by_domain jsonb
);
create index exams_user on public.exams (user_id, started_at desc);
create unique index exams_one_open on public.exams (user_id) where submitted_at is null;

create table public.reports (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  question_id text not null,
  message text not null check (char_length(message) between 1 and 2000),
  created_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['profiles', 'reviews', 'answers', 'exams', 'reports'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format(
      'create policy own_rows on public.%I for all to authenticated
         using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;

-- Jours étudiés, du plus récent au plus ancien (respecte la RLS).
create function public.study_days()
returns table (day date, answers bigint, correct bigint)
language sql stable security invoker set search_path = ''
as $$
  select a.day, count(*), count(*) filter (where a.correct)
  from public.answers a group by a.day order by a.day desc limit 400
$$;
revoke execute on function public.study_days() from public, anon;
grant execute on function public.study_days() to authenticated;
