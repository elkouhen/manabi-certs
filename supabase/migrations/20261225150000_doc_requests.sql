-- Éléments de la FAQ que l'administrateur veut voir mieux documentés.
create function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from private.admin a where a.user_id = (select auth.uid())) $$;
revoke execute on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

create table public.doc_requests (
  id bigint generated always as identity primary key,
  topic text not null check (char_length(topic) between 1 and 40),
  label text not null check (char_length(label) between 1 and 300),
  created_at timestamptz not null default now(),
  unique (topic, label)
);
alter table public.doc_requests enable row level security;
revoke all on public.doc_requests from anon, authenticated;
grant select, insert, update, delete on public.doc_requests to authenticated;
create policy admin_only on public.doc_requests for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
