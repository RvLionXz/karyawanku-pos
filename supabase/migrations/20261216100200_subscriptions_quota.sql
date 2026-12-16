-- Penegakan langganan & kuota di server.
-- Semua fungsi security definer; tulis data langganan hanya lewat service role.

create or replace function public.subscription_can_write(p_business_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_sub public.subscriptions%rowtype;
begin
  select * into v_sub
  from public.subscriptions
  where business_id = p_business_id;

  if not found then
    return false;
  end if;

  if v_sub.plan_code = 'free' then
    return true;
  end if;

  if v_sub.status in ('trialing', 'active')
     and v_sub.current_period_end is not null then
    if v_sub.current_period_end > now() then
      return true;
    end if;
    -- Grace tetap boleh tulis walau refresh status belum sempat jalan.
    if v_sub.current_period_end + interval '7 days' > now() then
      return true;
    end if;
  end if;

  if v_sub.status = 'grace'
     and v_sub.grace_until is not null
     and v_sub.grace_until > now() then
    return true;
  end if;

  return false;
end;
$$;

revoke all on function public.subscription_can_write(uuid) from public, anon;
grant execute on function public.subscription_can_write(uuid) to authenticated, service_role;

-- Transisi status berbasis waktu. Free tidak berubah.
create or replace function public.refresh_subscription_status(p_business_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sub public.subscriptions%rowtype;
  v_grace_until timestamptz;
begin
  if p_business_id is null then
    return;
  end if;

  if coalesce(auth.role(), '') <> 'service_role'
     and p_business_id is distinct from public.current_business_id() then
    raise exception 'Akses ditolak.' using errcode = '42501';
  end if;

  select * into v_sub
  from public.subscriptions
  where business_id = p_business_id
  for update;

  if not found or v_sub.plan_code = 'free' then
    return;
  end if;

  if v_sub.status in ('trialing', 'active')
     and v_sub.current_period_end is not null
     and v_sub.current_period_end <= now() then
    v_grace_until := v_sub.current_period_end + interval '7 days';

    if v_grace_until <= now() then
      update public.subscriptions
      set status = 'expired', grace_until = v_grace_until, updated_at = now()
      where id = v_sub.id;

      insert into public.subscription_events (business_id, type, data)
      values (
        p_business_id,
        'expired',
        jsonb_build_object('grace_until', v_grace_until)
      );
    else
      update public.subscriptions
      set status = 'grace', grace_until = v_grace_until, updated_at = now()
      where id = v_sub.id;

      insert into public.subscription_events (business_id, type, data)
      values (
        p_business_id,
        'grace_started',
        jsonb_build_object('grace_until', v_grace_until)
      );
    end if;
  elsif v_sub.status = 'grace'
        and v_sub.grace_until is not null
        and v_sub.grace_until <= now() then
    update public.subscriptions
    set status = 'expired', updated_at = now()
    where id = v_sub.id;

    insert into public.subscription_events (business_id, type, data)
    values (p_business_id, 'expired', '{}'::jsonb);
  end if;
end;
$$;

revoke all on function public.refresh_subscription_status(uuid) from public, anon;
grant execute on function public.refresh_subscription_status(uuid) to authenticated, service_role;

-- Ringkasan langganan + pemakaian untuk FE.
create or replace function public.entitlements(p_business_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business_id uuid;
  v_sub public.subscriptions%rowtype;
  v_plan public.plans%rowtype;
  v_products integer;
  v_photos integer;
  v_trx integer;
  v_period text;
  v_can_write boolean;
begin
  v_business_id := coalesce(p_business_id, public.current_business_id());

  if v_business_id is null then
    raise exception 'Bisnis tidak ditemukan untuk pengguna ini.' using errcode = '42501';
  end if;

  if coalesce(auth.role(), '') <> 'service_role'
     and v_business_id is distinct from public.current_business_id() then
    raise exception 'Akses ditolak.' using errcode = '42501';
  end if;

  perform public.refresh_subscription_status(v_business_id);

  select * into v_sub
  from public.subscriptions
  where business_id = v_business_id;

  if not found then
    raise exception 'Langganan tidak ditemukan untuk bisnis ini.' using errcode = '22023';
  end if;

  select * into v_plan from public.plans where code = v_sub.plan_code;

  select count(*) into v_products
  from public.products
  where business_id = v_business_id;

  select count(*) into v_photos
  from storage.objects o
  where o.bucket_id = 'products'
    and split_part(o.name, '/', 1) = v_business_id::text;

  v_period := to_char(now() at time zone 'Asia/Jakarta', 'YYYY-MM');

  select trx_count into v_trx
  from public.usage_counters
  where business_id = v_business_id and period = v_period;

  if v_trx is null then
    select count(*) into v_trx
    from public.orders
    where business_id = v_business_id
      and (created_at at time zone 'Asia/Jakarta')
          >= date_trunc('month', now() at time zone 'Asia/Jakarta');
  end if;

  v_can_write := public.subscription_can_write(v_business_id);

  return jsonb_build_object(
    'business_id', v_business_id,
    'plan', jsonb_build_object(
      'code', v_sub.plan_code,
      'name', v_plan.name,
      'limits', v_plan.limits
    ),
    'status', v_sub.status,
    'billing_cycle', v_sub.billing_cycle,
    'current_period_start', v_sub.current_period_start,
    'current_period_end', v_sub.current_period_end,
    'grace_until', v_sub.grace_until,
    'trial_end', v_sub.trial_end,
    'trial_used', v_sub.trial_used,
    'cancel_at_period_end', v_sub.cancel_at_period_end,
    'can_write', v_can_write,
    'usage', jsonb_build_object(
      'products', v_products,
      'photos', v_photos,
      'trx_this_month', coalesce(v_trx, 0)
    ),
    'limits', jsonb_build_object(
      'products', (v_plan.limits ->> 'products')::integer,
      'photos', (v_plan.limits ->> 'photos')::integer,
      'monthly_orders', (v_plan.limits ->> 'monthly_orders')::integer,
      'retention_days', (v_plan.limits ->> 'retention_days')::integer,
      'watermark', (v_plan.limits ->> 'watermark')::boolean
    )
  );
end;
$$;

revoke all on function public.entitlements(uuid) from public, anon;
grant execute on function public.entitlements(uuid) to authenticated, service_role;

-- Satu pintu aktivasi/perpanjangan dari webhook & reconcile. Service role saja.
create or replace function public.apply_payment(
  p_invoice_id uuid,
  p_provider_trx_id text default null,
  p_paid_amount integer default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv public.invoices%rowtype;
  v_sub public.subscriptions%rowtype;
  v_period_start timestamptz;
  v_period_end timestamptz;
  v_event_type text;
begin
  select * into v_inv
  from public.invoices
  where id = p_invoice_id
  for update;

  if not found then
    raise exception 'Invoice tidak ditemukan.' using errcode = '22023';
  end if;

  if v_inv.status = 'paid' then
    return jsonb_build_object(
      'invoice_id', v_inv.id,
      'status', v_inv.status,
      'extended', false
    );
  end if;

  if p_paid_amount is not null and p_paid_amount < v_inv.total_payment then
    raise exception 'Nominal pembayaran kurang dari total invoice.' using errcode = '22023';
  end if;

  if v_inv.status <> 'pending' then
    if v_inv.status = 'paid_needs_review' and p_provider_trx_id is not null then
      update public.invoices
      set provider_trx_id = coalesce(provider_trx_id, p_provider_trx_id)
      where id = v_inv.id;
    end if;

    return jsonb_build_object(
      'invoice_id', v_inv.id,
      'status', v_inv.status,
      'extended', false
    );
  end if;

  select * into v_sub
  from public.subscriptions
  where business_id = v_inv.business_id
  for update;

  if not found then
    raise exception 'Langganan tidak ditemukan untuk bisnis invoice ini.' using errcode = '22023';
  end if;

  update public.invoices
  set status = 'paid',
      paid_at = now(),
      provider_trx_id = coalesce(p_provider_trx_id, provider_trx_id)
  where id = v_inv.id;

  -- Upgrade berbayar (prorasi): hanya untuk langganan aktif yang periodenya belum lewat.
  if v_inv.kind = 'upgrade' then
    if v_sub.status <> 'active'
       or v_sub.current_period_end is null
       or v_sub.current_period_end <= now()
       or v_sub.current_period_end is distinct from v_inv.period_end_before
       or v_inv.period_end_before is null
       or v_inv.period_end_before = 'infinity'::timestamptz then
      update public.invoices
      set status = 'paid_needs_review'
      where id = v_inv.id;

      insert into public.subscription_events (business_id, type, data)
      values (
        v_inv.business_id,
        'paid_needs_review',
        jsonb_build_object(
          'invoice_id', v_inv.id,
          'kind', 'upgrade',
          'period_end_before', v_inv.period_end_before,
          'current_period_end', v_sub.current_period_end
        )
      );

      return jsonb_build_object(
        'invoice_id', v_inv.id,
        'status', 'paid_needs_review',
        'extended', false,
        'upgraded', false
      );
    end if;

    update public.subscriptions
    set plan_code = v_inv.plan_code,
        billing_cycle = v_inv.billing_cycle,
        status = 'active',
        grace_until = null,
        trial_end = null,
        cancel_at_period_end = false,
        ended_at = null,
        updated_at = now()
    where id = v_sub.id;

    insert into public.subscription_events (business_id, type, data)
    values (
      v_inv.business_id,
      'upgraded',
      jsonb_build_object(
        'invoice_id', v_inv.id,
        'plan_code', v_inv.plan_code,
        'billing_cycle', v_inv.billing_cycle,
        'current_period_start', v_sub.current_period_start,
        'current_period_end', v_sub.current_period_end,
        'provider_trx_id', p_provider_trx_id
      )
    );

    return jsonb_build_object(
      'invoice_id', v_inv.id,
      'status', 'paid',
      'extended', false,
      'upgraded', true
    );
  end if;

  -- Snapshot period_end_before tidak cocok = double-pay / periode sudah berubah.
  if v_inv.period_end_before is not null
     and v_inv.period_end_before <> 'infinity'::timestamptz
     and v_sub.current_period_end is distinct from v_inv.period_end_before then
    update public.invoices
    set status = 'paid_needs_review'
    where id = v_inv.id;

    insert into public.subscription_events (business_id, type, data)
    values (
      v_inv.business_id,
      'paid_needs_review',
      jsonb_build_object(
        'invoice_id', v_inv.id,
        'period_end_before', v_inv.period_end_before,
        'current_period_end', v_sub.current_period_end
      )
    );

    return jsonb_build_object(
      'invoice_id', v_inv.id,
      'status', 'paid_needs_review',
      'extended', false
    );
  end if;

  -- New/renewal: perpanjang dari period_end_before selama langganan belum mati.
  -- Expired/archived, free/infinity, atau period_end_before null mulai sekarang.
  if v_sub.status in ('active', 'trialing', 'grace')
     and v_inv.period_end_before is not null
     and v_inv.period_end_before <> 'infinity'::timestamptz then
    v_period_start := v_inv.period_end_before;
  else
    v_period_start := now();
  end if;

  if v_inv.billing_cycle = 'yearly' then
    v_period_end := v_period_start + interval '1 year';
  else
    v_period_end := v_period_start + interval '1 month';
  end if;

  v_event_type := case
    when v_sub.status in ('active', 'grace') then 'extended'
    else 'activated'
  end;

  update public.subscriptions
  set plan_code = v_inv.plan_code,
      billing_cycle = v_inv.billing_cycle,
      status = 'active',
      current_period_start = v_period_start,
      current_period_end = v_period_end,
      grace_until = null,
      trial_end = null,
      cancel_at_period_end = false,
      ended_at = null,
      updated_at = now()
  where id = v_sub.id;

  insert into public.subscription_events (business_id, type, data)
  values (
    v_inv.business_id,
    v_event_type,
    jsonb_build_object(
      'invoice_id', v_inv.id,
      'plan_code', v_inv.plan_code,
      'billing_cycle', v_inv.billing_cycle,
      'period_start', v_period_start,
      'period_end', v_period_end,
      'provider_trx_id', p_provider_trx_id
    )
  );

  return jsonb_build_object(
    'invoice_id', v_inv.id,
    'status', 'paid',
    'extended', true
  );
end;
$$;

revoke all on function public.apply_payment(uuid, text, integer) from public, anon, authenticated;
grant execute on function public.apply_payment(uuid, text, integer) to service_role;

create or replace function public.assert_can_write(p_business_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_business_id is null or not public.subscription_can_write(p_business_id) then
    raise exception 'Langganan tidak aktif. Perpanjang paket untuk menambah data baru.'
      using errcode = '42501';
  end if;
end;
$$;

revoke all on function public.assert_can_write(uuid) from public, anon;
grant execute on function public.assert_can_write(uuid) to authenticated, service_role;

create or replace function public.next_invoice_number()
returns text
language sql
volatile
as $$
  select 'INV-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMM') || '-' ||
         upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
$$;

revoke all on function public.next_invoice_number() from public, anon, authenticated;
grant execute on function public.next_invoice_number() to service_role;

-- Trigger produk: status langganan + jumlah produk < limit paket.
create or replace function public.enforce_product_quota()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_limit integer;
  v_plan_name text;
  v_count integer;
begin
  if coalesce(auth.role(), '') <> 'service_role'
     and new.business_id is distinct from public.current_business_id() then
    return new;
  end if;

  perform public.assert_can_write(new.business_id);

  select coalesce((p.limits ->> 'products')::integer, 0), p.name
  into v_limit, v_plan_name
  from public.subscriptions s
  join public.plans p on p.code = s.plan_code
  where s.business_id = new.business_id;

  if v_limit is null then
    return new;
  end if;

  select count(*) into v_count
  from public.products
  where business_id = new.business_id;

  if v_count >= v_limit then
    raise exception 'Kuota produk paket % sudah penuh.', coalesce(v_plan_name, 'saat ini')
      using errcode = '22023';
  end if;

  return new;
end;
$$;

create trigger products_enforce_quota
before insert on public.products
for each row execute function public.enforce_product_quota();

-- Lapisan kedua: order hanya lewat RPC, tapi tetap dicek.
create or replace function public.enforce_order_can_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.role(), '') <> 'service_role'
     and new.business_id is distinct from public.current_business_id() then
    return new;
  end if;

  perform public.assert_can_write(new.business_id);
  return new;
end;
$$;

create trigger orders_enforce_can_write
before insert on public.orders
for each row execute function public.enforce_order_can_write();

-- Trigger foto: business_id = segmen pertama name; hitung objek prefix.
create or replace function public.enforce_photo_quota()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business_id uuid;
  v_limit integer;
  v_plan_name text;
  v_count integer;
begin
  if new.bucket_id <> 'products' then
    return new;
  end if;

  begin
    v_business_id := split_part(new.name, '/', 1)::uuid;
  exception when others then
    return new;
  end;

  if coalesce(auth.role(), '') <> 'service_role'
     and v_business_id is distinct from public.current_business_id() then
    return new;
  end if;

  if coalesce(auth.role(), '') <> 'service_role' then
    perform public.assert_can_write(v_business_id);
  end if;

  select coalesce((p.limits ->> 'photos')::integer, 0), p.name
  into v_limit, v_plan_name
  from public.subscriptions s
  join public.plans p on p.code = s.plan_code
  where s.business_id = v_business_id;

  if v_limit is null then
    return new;
  end if;

  -- ponytail: hitung ulang tiap insert/update; non-atomik antar transaksi paralel,
  -- cukup skala awal; ganti counter/constraint bila perlu.
  -- Kecualikan old.name saat update dan new.name agar upsert/overwrite tidak dobel.
  if tg_op = 'UPDATE'
     and old.bucket_id = 'products'
     and split_part(old.name, '/', 1) = v_business_id::text then
    select count(*) into v_count
    from storage.objects o
    where o.bucket_id = 'products'
      and split_part(o.name, '/', 1) = v_business_id::text
      and o.name is distinct from old.name
      and o.name is distinct from new.name;
  else
    select count(*) into v_count
    from storage.objects o
    where o.bucket_id = 'products'
      and split_part(o.name, '/', 1) = v_business_id::text
      and o.name is distinct from new.name;
  end if;

  if v_count >= v_limit then
    raise exception 'Kuota foto paket % sudah penuh.', coalesce(v_plan_name, 'saat ini')
      using errcode = '22023';
  end if;

  return new;
end;
$$;

create trigger products_enforce_photo_quota
before insert or update on storage.objects
for each row execute function public.enforce_photo_quota();

-- RLS tulis categories/products: select tetap, tulis butuh langganan aktif.
drop policy if exists categories_owner_all on public.categories;
drop policy if exists products_owner_all on public.products;

create policy categories_select_own on public.categories
  for select to authenticated
  using (business_id = public.current_business_id());

create policy categories_insert_own on public.categories
  for insert to authenticated
  with check (
    business_id = public.current_business_id()
    and public.subscription_can_write(business_id)
  );

create policy categories_update_own on public.categories
  for update to authenticated
  using (
    business_id = public.current_business_id()
    and public.subscription_can_write(business_id)
  )
  with check (
    business_id = public.current_business_id()
    and public.subscription_can_write(business_id)
  );

create policy categories_delete_own on public.categories
  for delete to authenticated
  using (
    business_id = public.current_business_id()
    and public.subscription_can_write(business_id)
  );

create policy products_select_own on public.products
  for select to authenticated
  using (business_id = public.current_business_id());

create policy products_insert_own on public.products
  for insert to authenticated
  with check (
    business_id = public.current_business_id()
    and public.subscription_can_write(business_id)
  );

create policy products_update_own on public.products
  for update to authenticated
  using (
    business_id = public.current_business_id()
    and public.subscription_can_write(business_id)
  )
  with check (
    business_id = public.current_business_id()
    and public.subscription_can_write(business_id)
  );

create policy products_delete_own on public.products
  for delete to authenticated
  using (
    business_id = public.current_business_id()
    and public.subscription_can_write(business_id)
  );

-- checkout_order: signature sama; tambah cek langganan + counter atomik.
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
  v_limit integer;
  v_plan_name text;
  v_period text;
  v_counter integer;
begin
  v_business_id := public.current_business_id();
  if v_business_id is null then
    raise exception 'Bisnis tidak ditemukan untuk pengguna ini.' using errcode = '42501';
  end if;

  perform public.assert_can_write(v_business_id);

  if p_client_id is null then
    raise exception 'client_id wajib diisi.' using errcode = '22023';
  end if;

  select * into v_existing
  from public.orders
  where business_id = v_business_id and client_id = p_client_id;

  if found then
    return v_existing;
  end if;

  select coalesce((p.limits ->> 'monthly_orders')::integer, 0), p.name
  into v_limit, v_plan_name
  from public.subscriptions s
  join public.plans p on p.code = s.plan_code
  where s.business_id = v_business_id;

  if v_limit is null or v_limit <= 0 then
    raise exception 'Kuota transaksi paket % sudah penuh.', coalesce(v_plan_name, 'saat ini')
      using errcode = '22023';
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

  -- Increment SETELAH order berhasil; raise di bawah membatalkan seluruh transaksi.
  v_period := to_char(now() at time zone 'Asia/Jakarta', 'YYYY-MM');

  insert into public.usage_counters (business_id, period, trx_count, updated_at)
  values (v_business_id, v_period, 1, now())
  on conflict (business_id, period) do update
  set trx_count = usage_counters.trx_count + 1,
      updated_at = now()
  where usage_counters.trx_count < v_limit
  returning trx_count into v_counter;

  if v_counter is null then
    raise exception 'Kuota transaksi bulan ini sudah penuh. Upgrade paket untuk melanjutkan.'
      using errcode = '22023';
  end if;

  return v_order;
end;
$$;

revoke all on function public.checkout_order(uuid, text, integer, text, integer, text, jsonb) from public, anon;
grant execute on function public.checkout_order(uuid, text, integer, text, integer, text, jsonb) to authenticated;

-- void_order: cek langganan di awal; void tidak mengembalikan kuota.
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

  perform public.assert_can_write(v_business_id);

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

revoke all on function public.void_order(uuid) from public, anon;
grant execute on function public.void_order(uuid) to authenticated;

-- Buang overload lama (4 argumen) agar tidak ada jalur tanpa assert_can_write.
drop function if exists public.adjust_stock(uuid, text, integer, text);

-- adjust_stock: cek langganan di awal (versi dengan backdate).
create or replace function public.adjust_stock(
  p_product_id uuid,
  p_mode text,
  p_qty integer,
  p_note text default null,
  p_created_at timestamptz default now()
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

  perform public.assert_can_write(v_business_id);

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

  insert into public.stock_movements (business_id, product_id, type, qty, note, created_at)
  values (v_business_id, v_product.id, p_mode, v_delta, p_note, coalesce(p_created_at, now()));

  return v_product;
end;
$$;

revoke all on function public.adjust_stock(uuid, text, integer, text, timestamptz) from public, anon;
grant execute on function public.adjust_stock(uuid, text, integer, text, timestamptz) to authenticated;
