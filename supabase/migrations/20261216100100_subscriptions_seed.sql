-- Seed paket + backfill langganan untuk bisnis eksisting.

insert into public.plans (
  code, name, price_monthly, price_yearly, price_monthly_normal,
  limits, is_active, sort_order
)
values
  (
    'free', 'Gratis', 0, 0, null,
    '{"products":30,"photos":15,"monthly_orders":300,"retention_days":90,"watermark":true}'::jsonb,
    true, 1
  ),
  (
    'pro', 'Pro', 59000, 590000, null,
    '{"products":150,"photos":100,"monthly_orders":1500,"retention_days":365,"watermark":false}'::jsonb,
    true, 2
  ),
  (
    'bisnis', 'Bisnis', 129000, 1290000, 149000,
    '{"products":400,"photos":300,"monthly_orders":4000,"retention_days":730,"watermark":false}'::jsonb,
    true, 3
  ),
  (
    'jaringan', 'Jaringan', 299000, 2990000, null,
    '{"products":1000,"photos":1000,"monthly_orders":10000,"retention_days":730,"watermark":false}'::jsonb,
    false, 4
  )
on conflict (code) do update set
  name = excluded.name,
  price_monthly = excluded.price_monthly,
  price_yearly = excluded.price_yearly,
  price_monthly_normal = excluded.price_monthly_normal,
  limits = excluded.limits,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order;

-- Free tidak kedaluwarsa; jangan timpa langganan yang sudah ada.
insert into public.subscriptions (
  business_id, plan_code, billing_cycle, status,
  current_period_start, current_period_end, trial_used
)
select
  b.id, 'free', 'monthly', 'active',
  now(), 'infinity'::timestamptz, false
from public.businesses b
on conflict (business_id) do nothing;

-- Backfill counter transaksi bulan berjalan (Asia/Jakarta) dari orders.
insert into public.usage_counters (business_id, period, trx_count, updated_at)
select
  o.business_id,
  to_char(now() at time zone 'Asia/Jakarta', 'YYYY-MM'),
  count(*)::integer,
  now()
from public.orders o
where (o.created_at at time zone 'Asia/Jakarta')
        >= date_trunc('month', now() at time zone 'Asia/Jakarta')
  and (o.created_at at time zone 'Asia/Jakarta')
        < date_trunc('month', now() at time zone 'Asia/Jakarta') + interval '1 month'
group by o.business_id
on conflict (business_id, period) do update
set trx_count = excluded.trx_count,
    updated_at = now();

-- Helper trial Pro 14 hari sekali per bisnis. Billing otomatis tetap di Edge.
create or replace function public.start_trial(p_business_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business_id uuid;
  v_sub public.subscriptions%rowtype;
  v_trial_end timestamptz;
begin
  v_business_id := coalesce(p_business_id, public.current_business_id());

  if v_business_id is null then
    raise exception 'Bisnis tidak ditemukan untuk pengguna ini.' using errcode = '42501';
  end if;

  if coalesce(auth.role(), '') <> 'service_role'
     and v_business_id is distinct from public.current_business_id() then
    raise exception 'Akses ditolak.' using errcode = '42501';
  end if;

  select * into v_sub
  from public.subscriptions
  where business_id = v_business_id
  for update;

  if not found then
    raise exception 'Langganan tidak ditemukan untuk bisnis ini.' using errcode = '22023';
  end if;

  if v_sub.trial_used then
    raise exception 'Trial sudah pernah digunakan.' using errcode = '22023';
  end if;

  if v_sub.plan_code <> 'free' then
    raise exception 'Trial hanya tersedia untuk paket Gratis.' using errcode = '22023';
  end if;

  v_trial_end := now() + interval '14 days';

  update public.subscriptions
  set plan_code = 'pro',
      status = 'trialing',
      trial_used = true,
      trial_end = v_trial_end,
      current_period_start = now(),
      current_period_end = v_trial_end,
      grace_until = null,
      updated_at = now()
  where id = v_sub.id;

  insert into public.subscription_events (business_id, type, data)
  values (
    v_business_id,
    'trial_started',
    jsonb_build_object('trial_end', v_trial_end)
  );
end;
$$;

revoke all on function public.start_trial(uuid) from public, anon;
grant execute on function public.start_trial(uuid) to authenticated, service_role;
