-- RPC atomik: checkout, void, penyesuaian stok.
-- Server selalu menghitung ulang harga/diskon/total dan memvalidasi stok.

create or replace function public.checkout_order(
  p_client_id uuid,
  p_payment_method text,
  p_paid_amount integer,
  p_discount_type text,
  p_discount_value integer,
  p_note text,
  p_items jsonb
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business_id uuid;
  v_business public.businesses%rowtype;
  v_existing public.orders%rowtype;
  v_order public.orders%rowtype;
  v_item record;
  v_product public.products%rowtype;
  v_qty integer;
  v_subtotal integer := 0;
  v_discount integer := 0;
  v_total integer;
  v_paid integer;
  v_change integer := 0;
  v_ids uuid[];
begin
  v_business_id := public.current_business_id();
  if v_business_id is null then
    raise exception 'Bisnis tidak ditemukan untuk pengguna ini.' using errcode = '42501';
  end if;

  if p_client_id is null then
    raise exception 'client_id wajib diisi.' using errcode = '22023';
  end if;

  select * into v_existing
  from public.orders
  where business_id = v_business_id and client_id = p_client_id;

  if found then
    return v_existing;
  end if;

  select * into v_business from public.businesses where id = v_business_id;

  if p_payment_method is null
     or not (p_payment_method = any (v_business.enabled_payment_methods)) then
    raise exception 'Metode pembayaran tidak aktif.' using errcode = '22023';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Keranjang kosong.' using errcode = '22023';
  end if;

  if p_discount_type = '' then
    p_discount_type := null;
  end if;

  select array_agg(distinct (item ->> 'product_id')::uuid)
  into v_ids
  from jsonb_array_elements(p_items) as item;

  perform 1
  from public.products
  where business_id = v_business_id
    and id = any (v_ids)
  order by id
  for update;

  for v_item in
    select
      (item ->> 'product_id')::uuid as product_id,
      sum((item ->> 'qty')::integer)::integer as qty
    from jsonb_array_elements(p_items) as item
    group by 1
  loop
    v_qty := v_item.qty;

    if v_qty is null or v_qty <= 0 then
      raise exception 'Jumlah item harus lebih dari 0.' using errcode = '22023';
    end if;

    select * into v_product
    from public.products
    where id = v_item.product_id and business_id = v_business_id;

    if not found then
      raise exception 'Produk tidak ditemukan.' using errcode = '22023';
    end if;

    if not v_product.is_active then
      raise exception 'Produk % sedang tidak aktif.', v_product.name using errcode = '22023';
    end if;

    if v_product.stock < v_qty then
      raise exception 'Stok % tidak cukup (tersisa %).', v_product.name, v_product.stock
        using errcode = '22023';
    end if;

    v_subtotal := v_subtotal + (v_product.price * v_qty);
  end loop;

  if p_discount_type is not null then
    if p_discount_type = 'percent' then
      if p_discount_value is null or p_discount_value < 0 or p_discount_value > 100 then
        raise exception 'Diskon persen harus antara 0-100.' using errcode = '22023';
      end if;
      v_discount := round(v_subtotal::numeric * p_discount_value / 100)::integer;
    elsif p_discount_type = 'amount' then
      if p_discount_value is null or p_discount_value < 0 then
        raise exception 'Diskon nominal tidak valid.' using errcode = '22023';
      end if;
      v_discount := least(p_discount_value, v_subtotal);
    else
      raise exception 'Tipe diskon tidak dikenal.' using errcode = '22023';
    end if;
  end if;

  v_total := v_subtotal - v_discount;

  if p_payment_method = 'cash' then
    if p_paid_amount is null or p_paid_amount < v_total then
      raise exception 'Uang diterima kurang dari total.' using errcode = '22023';
    end if;
    v_paid := p_paid_amount;
    v_change := v_paid - v_total;
  else
    v_paid := v_total;
    v_change := 0;
  end if;

  insert into public.orders (
    business_id, client_id, code, status, subtotal,
    discount_type, discount_value, discount_total, total,
    payment_method, paid_amount, change_amount, note
  )
  values (
    v_business_id, p_client_id,
    '#KS-' || lpad(nextval('public.order_code_seq')::text, 5, '0'),
    'paid', v_subtotal,
    p_discount_type, p_discount_value, v_discount, v_total,
    p_payment_method, v_paid, v_change, p_note
  )
  returning * into v_order;

  for v_item in
    select
      (item ->> 'product_id')::uuid as product_id,
      sum((item ->> 'qty')::integer)::integer as qty,
      nullif(trim(item ->> 'note'), '') as note
    from jsonb_array_elements(p_items) as item
    group by 1, 3
  loop
    select * into v_product from public.products where id = v_item.product_id;

    insert into public.order_items (
      order_id, product_id, name_snapshot, price_snapshot, qty, subtotal, note
    )
    values (
      v_order.id, v_product.id, v_product.name, v_product.price,
      v_item.qty, v_product.price * v_item.qty, v_item.note
    );

    update public.products
    set stock = stock - v_item.qty
    where id = v_product.id;

    insert into public.stock_movements (
      business_id, product_id, type, qty, note, order_id
    )
    values (
      v_business_id, v_product.id, 'sale', -v_item.qty, null, v_order.id
    );
  end loop;

  return v_order;
end;
$$;

create or replace function public.void_order(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business_id uuid;
  v_order public.orders%rowtype;
  v_item record;
begin
  v_business_id := public.current_business_id();
  if v_business_id is null then
    raise exception 'Bisnis tidak ditemukan untuk pengguna ini.' using errcode = '42501';
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id and business_id = v_business_id
  for update;

  if not found then
    raise exception 'Transaksi tidak ditemukan.' using errcode = '22023';
  end if;

  if v_order.status <> 'paid' then
    raise exception 'Transaksi sudah dibatalkan.' using errcode = '22023';
  end if;

  for v_item in
    select product_id, qty
    from public.order_items
    where order_id = v_order.id
  loop
    if v_item.product_id is not null then
      update public.products
      set stock = stock + v_item.qty
      where id = v_item.product_id;

      insert into public.stock_movements (
        business_id, product_id, type, qty, note, order_id
      )
      values (
        v_business_id, v_item.product_id, 'void', v_item.qty,
        'Void ' || v_order.code, v_order.id
      );
    end if;
  end loop;

  update public.orders
  set status = 'void'
  where id = v_order.id
  returning * into v_order;

  return v_order;
end;
$$;

create or replace function public.adjust_stock(
  p_product_id uuid,
  p_mode text,
  p_qty integer,
  p_note text default null
)
returns public.products
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business_id uuid;
  v_product public.products%rowtype;
  v_delta integer;
begin
  v_business_id := public.current_business_id();
  if v_business_id is null then
    raise exception 'Bisnis tidak ditemukan untuk pengguna ini.' using errcode = '42501';
  end if;

  if p_mode not in ('in', 'adjust') then
    raise exception 'Mode stok tidak dikenal.' using errcode = '22023';
  end if;

  if p_qty is null or p_qty < 0 then
    raise exception 'Jumlah stok tidak valid.' using errcode = '22023';
  end if;

  select * into v_product
  from public.products
  where id = p_product_id and business_id = v_business_id
  for update;

  if not found then
    raise exception 'Produk tidak ditemukan.' using errcode = '22023';
  end if;

  if p_mode = 'in' then
    if p_qty = 0 then
      raise exception 'Jumlah stok masuk harus lebih dari 0.' using errcode = '22023';
    end if;
    v_delta := p_qty;
  else
    v_delta := p_qty - v_product.stock;
  end if;

  update public.products
  set stock = stock + v_delta
  where id = v_product.id
  returning * into v_product;

  insert into public.stock_movements (business_id, product_id, type, qty, note)
  values (v_business_id, v_product.id, p_mode, v_delta, p_note);

  return v_product;
end;
$$;

revoke all on function public.checkout_order(uuid, text, integer, text, integer, text, jsonb) from public;
revoke all on function public.void_order(uuid) from public;
revoke all on function public.adjust_stock(uuid, text, integer, text) from public;

grant execute on function public.checkout_order(uuid, text, integer, text, integer, text, jsonb) to authenticated;
grant execute on function public.void_order(uuid) to authenticated;
grant execute on function public.adjust_stock(uuid, text, integer, text) to authenticated;
