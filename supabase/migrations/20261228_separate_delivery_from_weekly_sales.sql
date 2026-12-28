create or replace view public.supplier_weekly_sales_statement
with (security_invoker = true)
as
select
  oi.supplier_id,
  s.business_name as supplier_name,
  date_trunc('week', (o.paid_at at time zone 'Africa/Johannesburg'))::date as week_start,
  date_trunc('week', (o.paid_at at time zone 'Africa/Johannesburg'))::date + 6 as week_end,
  o.id as order_id,
  o.order_number,
  o.paid_at,
  oi.id as order_item_id,
  oi.product_id,
  oi.product_title_snapshot,
  oi.quantity,
  oi.base_unit_price_cents,
  oi.base_unit_price_cents * oi.quantity as supplier_amount_cents,
  greatest(0::bigint, oi.customer_unit_price_cents - oi.base_unit_price_cents) * oi.quantity as openmarket_markup_cents,
  oi.customer_unit_price_cents * oi.quantity as customer_product_total_cents,
  o.delivery_total_cents as order_delivery_fee_cents,
  o.total_cents as order_customer_total_cents
from public.order_items oi
join public.orders o on o.id = oi.order_id
join public.suppliers s on s.id = oi.supplier_id
where o.status = any(array['paid'::public.order_status,'processing'::public.order_status,'partially_fulfilled'::public.order_status,'fulfilled'::public.order_status])
  and o.paid_at is not null;

comment on view public.supplier_weekly_sales_statement is
'Itemized weekly supplier sales. Product base amounts and OPENMARKET markup are separate; delivery is exposed separately per order and is never included in product markup or supplier product amount.';
