-- Nekreta Work: when an agency last signed in, how often, and when it was last active.
-- record_broker_login() bumps the counter in one step; only the server (service role) may call it.
-- Safe to re-run.
alter table public.broker_offices add column if not exists last_login_at timestamptz;
alter table public.broker_offices add column if not exists last_seen_at timestamptz;
alter table public.broker_offices add column if not exists login_count integer not null default 0;

create or replace function public.record_broker_login(office uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.broker_offices
  set last_login_at = now(), last_seen_at = now(), login_count = login_count + 1
  where id = office;
$$;

revoke all on function public.record_broker_login(uuid) from public, anon, authenticated;
grant execute on function public.record_broker_login(uuid) to service_role;
