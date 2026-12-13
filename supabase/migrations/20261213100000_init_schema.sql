-- Karyawanku POS — skema awal
-- Satu bisnis per owner; uang integer rupiah; stok integer.

create sequence if not exists public.order_code_seq;

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  name text not null,
  address text,
  phone text,
  receipt_footer text,
  enabled_payment_methods text[] not null
    default array['cash', 'qris', 'ewallet', 'transfer', 'card']::text[],
  created_at timestamptz not null default now(),
  constraint businesses_payment_methods_valid check (
    cardinality(enabled_payment_methods) > 0
    and enabled_payment_methods <@ array['cash', 'qris', 'ewallet', 'transfer', 'card']::text[]
  )
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (business_id, name)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  name text not null,
  sku text,
  price integer not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  min_stock integer not null default 0 check (min_stock >= 0),
  is_active boolean not null default true,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  client_id uuid not null default gen_random_uuid(),
  code text not null,
  status text not null default 'paid' check (status in ('paid', 'void')),
  subtotal integer not null check (subtotal >= 0),
  discount_type text check (discount_type in ('percent', 'amount')),
  discount_value integer check (discount_value >= 0),
  discount_total integer not null default 0 check (discount_total >= 0),
  total integer not null check (total >= 0),
  payment_method text not null
    check (payment_method in ('cash', 'qris', 'ewallet', 'transfer', 'card')),
  paid_amount integer not null default 0 check (paid_amount >= 0),
  change_amount integer not null default 0 check (change_amount >= 0),
  note text,
  created_at timestamptz not null default now(),
  unique (business_id, client_id),
  unique (business_id, code)
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  name_snapshot text not null,
  price_snapshot integer not null check (price_snapshot >= 0),
  qty integer not null check (qty > 0),
  subtotal integer not null check (subtotal >= 0),
  note text
);

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  type text not null check (type in ('in', 'sale', 'adjust', 'void')),
  qty integer not null,
  note text,
  order_id uuid references public.orders (id) on delete set null,
  created_at timestamptz not null default now()
);

create index categories_business_idx on public.categories (business_id);
create index products_business_idx on public.products (business_id);
create index products_category_idx on public.products (category_id);
create index products_business_name_idx on public.products (business_id, lower(name));
create index orders_business_created_idx on public.orders (business_id, created_at desc);
create index orders_business_status_idx on public.orders (business_id, status);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);
create index stock_movements_product_created_idx
  on public.stock_movements (product_id, created_at desc);
create index stock_movements_business_created_idx
  on public.stock_movements (business_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- Buat bisnis otomatis saat owner mendaftar.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.businesses (owner_id, name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'business_name'), ''), 'Karyawanku')
  )
  on conflict (owner_id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
