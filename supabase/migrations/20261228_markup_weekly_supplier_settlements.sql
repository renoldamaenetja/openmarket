-- OPENMARKET 12.5% product markup and weekly supplier settlement foundation.
alter table public.products drop column if exists customer_price_cents;
alter table public.products
  add column customer_price_cents bigint
  generated always as (round(base_price_cents::numeric * 1.125)::bigint) stored;

alter table public.order_items
  add column if not exists markup_cents bigint not null default 0 check (markup_cents >= 0);

update public.order_items oi
set markup_cents = greatest(0, oi.customer_unit_price_cents - oi.base_unit_price_cents) * oi.quantity,
    commission_cents = 0,
    supplier_payout_cents = oi.base_unit_price_cents * oi.quantity
from public.orders o
where o.id = oi.order_id and o.status = 'pending_payment';

comment on column public.order_items.base_unit_price_cents is 'Supplier base price per unit at purchase time.';
comment on column public.order_items.markup_cents is 'Total OPENMARKET 12.5% markup for this order line.';
comment on column public.order_items.customer_unit_price_cents is 'Customer selling price per unit at purchase time.';
comment on column public.order_items.supplier_payout_cents is 'Supplier base amount owed for this order line; excludes OPENMARKET markup.';

create table if not exists public.supplier_settlement_batches (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id),
  period_start date not null,
  period_end date not null,
  supplier_amount_cents bigint not null default 0 check (supplier_amount_cents >= 0),
  sales_count integer not null default 0 check (sales_count >= 0),
  status text not null default 'pending' check (status in ('pending','approved','paid','held')),
  payment_reference text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  unique (supplier_id, period_start, period_end),
  check (period_end >= period_start)
);
alter table public.supplier_settlement_batches enable row level security;
drop policy if exists "Staff can manage supplier settlement batches" on public.supplier_settlement_batches;
create policy "Staff can manage supplier settlement batches" on public.supplier_settlement_batches
  for all to authenticated using ((select public.current_user_is_staff()))
  with check ((select public.current_user_is_staff()));
drop policy if exists "Suppliers can view own settlement batches" on public.supplier_settlement_batches;
create policy "Suppliers can view own settlement batches" on public.supplier_settlement_batches
  for select to authenticated using (exists (
    select 1 from public.suppliers s where s.id = supplier_settlement_batches.supplier_id
      and s.owner_user_id = (select auth.uid())
  ));
grant select, insert, update, delete on public.supplier_settlement_batches to authenticated;
create index if not exists supplier_settlement_batches_period_idx
  on public.supplier_settlement_batches(period_start desc, supplier_id);

create or replace view public.supplier_weekly_sales_statement
with (security_invoker = true) as
select
  oi.supplier_id,
  s.business_name as supplier_name,
  date_trunc('week', o.paid_at at time zone 'Africa/Johannesburg')::date as week_start,
  (date_trunc('week', o.paid_at at time zone 'Africa/Johannesburg')::date + 6) as week_end,
  o.id as order_id,
  o.order_number,
  o.paid_at,
  oi.id as order_item_id,
  oi.product_id,
  oi.product_title_snapshot,
  oi.quantity,
  oi.base_unit_price_cents,
  (oi.base_unit_price_cents * oi.quantity) as supplier_amount_cents,
  (greatest(0, oi.customer_unit_price_cents - oi.base_unit_price_cents) * oi.quantity) as openmarket_markup_cents,
  (oi.customer_unit_price_cents * oi.quantity) as customer_product_total_cents
from public.order_items oi
join public.orders o on o.id = oi.order_id
join public.suppliers s on s.id = oi.supplier_id
where o.status in ('paid','processing','partially_fulfilled','fulfilled') and o.paid_at is not null;
grant select on public.supplier_weekly_sales_statement to authenticated;
comment on view public.supplier_weekly_sales_statement is
  'Itemized paid sales grouped into South African Monday-Sunday weeks; supplier base and OPENMARKET markup are separate.';

comment on table public.supplier_settlement_batches is
  'Weekly supplier payment records. Mark paid only after the bank transfer is completed and its reference recorded.';
