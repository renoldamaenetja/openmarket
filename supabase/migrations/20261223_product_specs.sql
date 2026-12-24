-- Adds structured product specifications (height, length, width, weight, battery life, etc.)
-- Run in Supabase Dashboard -> SQL Editor.
-- Note: Until this migration is run, the application gracefully stores specifications in a
-- readable "--- Specifications ---" section of description and displays them identically.

alter table public.products
  add column if not exists specifications jsonb not null default '[]'::jsonb;

comment on column public.products.specifications is
  'Array of { "label": string, "value": string } entries displayed to customers on the product detail page.';
