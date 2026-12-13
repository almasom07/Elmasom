create table if not exists public.account_deletion_events (
  id uuid primary key default gen_random_uuid(),
  event_ref uuid not null unique default gen_random_uuid(),
  customer_user_id uuid,
  event_type text not null check (event_type in ('account_deleted','account_deletion_failed','account_deletion_rejected')),
  status text not null check (status in ('success','failed','rejected')),
  reason_code text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists account_deletion_events_created_at_idx
  on public.account_deletion_events (created_at desc);

alter table public.account_deletion_events enable row level security;

revoke all on public.account_deletion_events from anon, authenticated;
grant select on public.account_deletion_events to authenticated;

drop policy if exists "Admins can read account deletion events" on public.account_deletion_events;
create policy "Admins can read account deletion events"
  on public.account_deletion_events
  for select
  to authenticated
  using ((select public.is_admin()));

comment on table public.account_deletion_events is
  'Minimal audit trail for customer account deletion requests; does not store customer PII.';
