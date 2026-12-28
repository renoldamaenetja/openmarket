-- OPENMARKET marketplace schema starter.
-- Apply only after creating a Supabase project and reviewing access policies.
create extension if not exists pgcrypto;

create table if not exists public.supplier_profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  business_name text not null,
  contact_email text not null,
  phone text,
  whatsapp_number text,
  province text,
  res text,
  verification_status text not null default 'pending' check (verification_status in ('pending','approved','rejected','suspended')),
  created_at timestamptz not null default now()
);

create table if not exists public.supplier_products (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.supplier_profiles(id),
  shopify_product_gid text unique,
  title text not null,
  category text not null,
  supplier_base_price_cents bigint not null check (supplier_base_price_cents > 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.marketplace_orders (
  id uuid primary key default gen_random_uuid(),
  shopify_order_gid text unique,
  customer_email text,
  delivery_name text,
  delivery_phone text,
  delivery_address jsonb not null default '{}'::jsonb,
  payment_status text not null default 'pending',
  fulfilment_status text not null default 'unfulfilled',
  created_at timestamptz not null default now()
);

create table if not exists public.supplier_order_items (
  id uuid primary key default gen_random_uuid(),
  marketplace_order_id uuid not null references public.marketplace_orders(id),
  supplier_id uuid not null references public.supplier_profiles(id),
  shopify_line_item_gid text,
  quantity integer not null check (quantity > 0),
  supplier_base_total_cents bigint not null,
  markup_total_cents bigint not null,
  commission_total_cents bigint not null,
  supplier_payout_cents bigint not null,
  fulfilment_status text not null default 'new',
  tracking_number text,
  created_at timestamptz not null default now()
);

create table if not exists public.payment_ledger (
  id uuid primary key default gen_random_uuid(),
  marketplace_order_id uuid not null references public.marketplace_orders(id),
  supplier_id uuid references public.supplier_profiles(id),
  provider_reference text unique,
  entry_type text not null check (entry_type in ('customer_payment','commission','markup','provider_fee','refund','supplier_payout')),
  amount_cents bigint not null,
  currency text not null default 'ZAR',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.customer_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid,
  title text not null,
  description text,
  category text,
  budget_cents bigint,
  town text,
  province text,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists public.lastcall_slots (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.supplier_profiles(id),
  service_name text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  price_cents bigint not null,
  status text not null default 'available'
);

-- IMPORTANT:
-- Enable Row Level Security on every table before production.
-- Write policies so suppliers can only read/update their own supplier profile,
-- products, supplier_order_items and related records.
-- Customers must only access their own orders and requests.
-- Only trusted server-side service-role code may write financial ledger entries.
-- Never expose SUPABASE_SERVICE_ROLE_KEY to the browser.
