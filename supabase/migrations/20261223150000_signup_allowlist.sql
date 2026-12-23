-- Inscription réservée aux adresses de cette liste. Elle n'est lisible que par
-- le service d'authentification ; les adresses ne sont pas versionnées.
create table public.allowed_emails (
  email text primary key check (email = lower(btrim(email)))
);
alter table public.allowed_emails enable row level security;
revoke all on public.allowed_emails from anon, authenticated;
grant select on public.allowed_emails to supabase_auth_admin;
create policy auth_service_reads on public.allowed_emails
  for select to supabase_auth_admin using (true);

create function public.restrict_signup(event jsonb) returns jsonb
language sql stable security invoker set search_path = ''
as $$
  select case
    when exists (
      select 1 from public.allowed_emails a
      where a.email = lower(event -> 'user' ->> 'email')
    ) then '{}'::jsonb
    else jsonb_build_object('error', jsonb_build_object(
      'http_code', 403, 'message', 'signup_not_allowed'))
  end
$$;
revoke execute on function public.restrict_signup(jsonb) from public, anon, authenticated;
grant usage on schema public to supabase_auth_admin;
grant execute on function public.restrict_signup(jsonb) to supabase_auth_admin;
