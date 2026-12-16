-- Waitlist emails: a personal unsubscribe link and a record of which emails were sent.
alter table public.waitlist
  add column if not exists unsubscribe_token uuid not null default gen_random_uuid(),
  add column if not exists unsubscribed_at timestamptz,
  add column if not exists welcome_sent_at timestamptz,
  add column if not exists launch_sent_at timestamptz;

create unique index if not exists waitlist_unsubscribe_token_key on public.waitlist (unsubscribe_token);
