-- Applied to the connected OPENMARKET Supabase project.
-- Server-only table: browser roles have no privileges and no RLS policies by design.
create table if not exists public.payment_attempts (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete restrict,
  idempotency_key uuid not null,
  request_fingerprint text not null,
  order_id uuid null references public.orders(id) on delete restrict,
  provider text null,
  provider_reference text null,
  amount_cents bigint not null check (amount_cents >= 0),
  currency char(3) not null default 'ZAR' check (currency = 'ZAR'),
  status text not null default 'created'
    check (status in ('created','pending','requires_action','succeeded','failed','cancelled','refunded')),
  checkout_url text null,
  expires_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (customer_id, idempotency_key)
);
create index if not exists payment_attempts_order_idx on public.payment_attempts(order_id);
create index if not exists payment_attempts_status_created_idx on public.payment_attempts(status, created_at desc);
alter table public.payment_attempts enable row level security;
revoke all on public.payment_attempts from anon, authenticated;
grant all on public.payment_attempts to service_role;
create unique index if not exists webhook_events_provider_event_uidx
  on public.webhook_events(provider, provider_event_id);
