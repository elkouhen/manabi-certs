-- Cartes à retourner et lectures : une ligne par élément appris.
create table public.learning (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  item_id text not null check (char_length(item_id) between 3 and 80),
  -- vides pour une simple lecture, qui ne se révise pas
  box smallint check (box between 0 and 5),
  due_on date,
  known boolean not null,
  seen_on date not null,
  primary key (user_id, item_id),
  check ((box is null) = (due_on is null))
);
alter table public.learning enable row level security;
revoke all on public.learning from anon;
grant select, insert, update, delete on public.learning to authenticated;
create policy own_rows on public.learning for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

alter table public.reports add column resolved_at timestamptz;

-- Tables d'administration, hors du schéma exposé par l'API.
create schema private;
revoke all on schema private from public;

-- Une ligne au plus : un seul administrateur possible.
create table private.admin (
  only_one boolean primary key default true check (only_one),
  user_id uuid not null references auth.users on delete cascade
);
create table private.suspensions (
  user_id uuid primary key references auth.users on delete cascade,
  since timestamptz not null default now()
);

create function private.is_active() returns boolean
language sql stable security definer set search_path = ''
as $$ select not exists (select 1 from private.suspensions s where s.user_id = (select auth.uid())) $$;

create function private.require_admin() returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select 1 from private.admin a where a.user_id = (select auth.uid())) then
    raise insufficient_privilege using message = 'admin_only';
  end if;
end $$;

revoke execute on all functions in schema private from public;
grant usage on schema private to authenticated;
grant execute on function private.is_active() to authenticated;

-- Un compte suspendu ne lit et n'écrit plus rien, même avec un jeton encore valable.
do $$
declare t text;
begin
  foreach t in array array['profiles', 'reviews', 'answers', 'exams', 'reports', 'learning'] loop
    execute format(
      'create policy active_only on public.%I as restrictive for all to authenticated
         using ((select private.is_active())) with check ((select private.is_active()))', t);
  end loop;
end $$;

-- Ce que l'application doit savoir de l'utilisateur connecté.
create function public.my_access() returns table (admin boolean, suspended boolean)
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from private.admin a where a.user_id = (select auth.uid())),
         exists (select 1 from private.suspensions s where s.user_id = (select auth.uid()))
$$;

-- L'administrateur ne peut pas se supprimer : la console n'aurait plus personne.
create function public.delete_my_account() returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  delete from auth.users u where u.id = (select auth.uid())
    and not exists (select 1 from private.admin a where a.user_id = u.id);
  return found;
end $$;

-- `boxes` : niveau de chaque question, pour calculer la préparation. L'API n'en montre que le total.
create function public.admin_users(search text, page int)
returns table (id uuid, email text, created_at timestamptz, last_day date, suspended boolean,
               is_admin boolean, boxes jsonb, total bigint)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  return query
    select u.id, u.email::text, u.created_at,
      (select max(a.day) from public.answers a where a.user_id = u.id),
      exists (select 1 from private.suspensions s where s.user_id = u.id),
      exists (select 1 from private.admin a where a.user_id = u.id),
      (select coalesce(jsonb_object_agg(r.question_id, r.box), '{}') from public.reviews r where r.user_id = u.id),
      count(*) over ()
    from auth.users u
    where strpos(lower(coalesce(u.email, '')), lower(btrim(admin_users.search))) > 0 or btrim(admin_users.search) = ''
    order by u.created_at desc, u.id
    limit 50 offset 50 * greatest(admin_users.page, 0);
end $$;

create function public.admin_suspend(target uuid, suspend boolean) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  if exists (select 1 from private.admin a where a.user_id = target)
    or not exists (select 1 from auth.users u where u.id = target) then
    return false;
  end if;
  if suspend then
    insert into private.suspensions (user_id) values (target) on conflict do nothing;
  else
    delete from private.suspensions s where s.user_id = target;
  end if;
  return true;
end $$;

create function public.admin_delete(target uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  delete from auth.users u where u.id = target
    and not exists (select 1 from private.admin a where a.user_id = u.id);
  return found;
end $$;

create function public.admin_reports()
returns table (id bigint, email text, question_id text, message text, created_at timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  return query
    select r.id, u.email::text, r.question_id, r.message, r.created_at
    from public.reports r join auth.users u on u.id = r.user_id
    where r.resolved_at is null order by r.created_at limit 200;
end $$;

create function public.admin_resolve(report bigint) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  update public.reports r set resolved_at = now() where r.id = report and r.resolved_at is null;
  return found;
end $$;

do $$
declare f text;
begin
  foreach f in array array['my_access()', 'delete_my_account()', 'admin_users(text, int)', 'admin_suspend(uuid, boolean)',
                           'admin_delete(uuid)', 'admin_reports()', 'admin_resolve(bigint)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
