alter table public.suppliers
  add column if not exists whatsapp_number text,
  add column if not exists res text;
