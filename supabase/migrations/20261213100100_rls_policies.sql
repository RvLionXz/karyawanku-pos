-- RLS: isolasi data per bisnis milik user yang login.
-- Tulis transaksi/stok lewat RPC security definer, bukan insert langsung.

create or replace function public.current_business_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.businesses where owner_id = auth.uid() limit 1;
$$;

revoke all on function public.current_business_id() from public;
grant execute on function public.current_business_id() to authenticated;

alter table public.businesses enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.stock_movements enable row level security;

create policy businesses_select_own on public.businesses
  for select to authenticated
  using (owner_id = auth.uid());

create policy businesses_insert_own on public.businesses
  for insert to authenticated
  with check (owner_id = auth.uid());

create policy businesses_update_own on public.businesses
  for update to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy categories_owner_all on public.categories
  for all to authenticated
  using (business_id = public.current_business_id())
  with check (business_id = public.current_business_id());

create policy products_owner_all on public.products
  for all to authenticated
  using (business_id = public.current_business_id())
  with check (business_id = public.current_business_id());

create policy orders_owner_read on public.orders
  for select to authenticated
  using (business_id = public.current_business_id());

create policy order_items_owner_read on public.order_items
  for select to authenticated
  using (
    exists (
      select 1
      from public.orders o
      where o.id = order_items.order_id
        and o.business_id = public.current_business_id()
    )
  );

create policy stock_movements_owner_read on public.stock_movements
  for select to authenticated
  using (business_id = public.current_business_id());
