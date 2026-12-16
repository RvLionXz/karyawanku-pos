-- Langganan & penagihan platform: tabel inti.
-- Uang integer rupiah; periode/bulan memakai Asia/Jakarta.

create table public.plans (
  code text primary key,
  name text not null,
  price_monthly integer not null default 0 check (price_monthly >= 0),
  price_yearly integer not null default 0 check (price_yearly >= 0),
  price_monthly_normal integer check (price_monthly_normal is null or price_monthly_normal >= 0),
  limits jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  sort_order integer not null default 0
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null unique references public.businesses (id) on delete cascade,
  plan_code text not null references public.plans (code),
  billing_cycle text not null default 'monthly'
    check (billing_cycle in ('monthly', 'yearly')),
  scheduled_plan_code text references public.plans (code),
  status text not null default 'active'
    check (status in ('trialing', 'active', 'grace', 'expired', 'archived')),
  current_period_start timestamptz not null default now(),
  current_period_end timestamptz,
  grace_until timestamptz,
  trial_end timestamptz,
  trial_used boolean not null default false,
  cancel_at_period_end boolean not null default false,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  subscription_id uuid references public.subscriptions (id) on delete set null,
  number text not null unique,
  plan_code text not null references public.plans (code),
  billing_cycle text not null check (billing_cycle in ('monthly', 'yearly')),
  kind text not null default 'new' check (kind in ('new', 'renewal', 'upgrade')),
  amount integer not null check (amount >= 0),
  fee_amount integer not null default 0 check (fee_amount >= 0),
  fee_payer text not null default 'merchant'
    check (fee_payer in ('merchant', 'customer')),
  total_payment integer not null check (total_payment >= 0),
  net_amount integer not null,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'paid_needs_review', 'expired', 'cancelled', 'failed')),
  provider text not null default 'paywuz',
  provider_order_id text unique,
  provider_trx_id text,
  payment_url text,
  qr_string text,
  va_number text,
  period_end_before timestamptz,
  proration_invoice_id uuid references public.invoices (id) on delete set null,
  expires_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'paywuz',
  provider_delivery_id text unique,
  event text,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.usage_counters (
  business_id uuid not null references public.businesses (id) on delete cascade,
  period text not null check (period ~ '^[0-9]{4}-[0-9]{2}$'),
  trx_count integer not null default 0 check (trx_count >= 0),
  storage_bytes bigint not null default 0 check (storage_bytes >= 0),
  updated_at timestamptz not null default now(),
  primary key (business_id, period)
);

create table public.subscription_events (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  type text not null
    check (type in (
      'created', 'trial_started', 'activated', 'extended', 'upgraded',
      'downgraded', 'payment_failed', 'grace_started', 'expired',
      'archived', 'paid_needs_review'
    )),
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index invoices_business_created_idx
  on public.invoices (business_id, created_at desc);
create unique index invoices_one_pending_per_business_idx
  on public.invoices (business_id)
  where status = 'pending';
create index subscription_events_business_created_idx
  on public.subscription_events (business_id, created_at desc);
create index webhook_events_created_idx
  on public.webhook_events (created_at desc);

create trigger subscriptions_set_updated_at
before update on public.subscriptions
for each row execute function public.set_updated_at();

-- RLS tabel baru. Tulis langganan/invoice hanya lewat service role.
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.invoices enable row level security;
alter table public.webhook_events enable row level security;
alter table public.usage_counters enable row level security;
alter table public.subscription_events enable row level security;

create policy plans_select_active on public.plans
  for select to authenticated
  using (is_active);

create policy subscriptions_select_own on public.subscriptions
  for select to authenticated
  using (business_id = public.current_business_id());

create policy invoices_select_own on public.invoices
  for select to authenticated
  using (business_id = public.current_business_id());

create policy usage_counters_select_own on public.usage_counters
  for select to authenticated
  using (business_id = public.current_business_id());

-- webhook_events & subscription_events: tanpa policy (service role saja).

-- Status invoice realtime untuk FE (abaikan bila publication tidak ada).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1
       from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'invoices'
     ) then
    alter publication supabase_realtime add table public.invoices;
  end if;
end;
$$;

-- Saat owner mendaftar: buat bisnis lalu langganan free.
-- Guard "plans free ada" agar aman bila seed paket belum jalan; backfill mengejar.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business_id uuid;
begin
  insert into public.businesses (owner_id, name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'business_name'), ''), 'Karyawanku')
  )
  on conflict (owner_id) do nothing
  returning id into v_business_id;

  if v_business_id is null then
    select id into v_business_id
    from public.businesses
    where owner_id = new.id;
  end if;

  if v_business_id is not null then
    insert into public.subscriptions (
      business_id, plan_code, billing_cycle, status,
      current_period_start, current_period_end, trial_used
    )
    select
      v_business_id, 'free', 'monthly', 'active',
      now(), 'infinity'::timestamptz, false
    where exists (select 1 from public.plans where code = 'free')
    on conflict (business_id) do nothing;
  end if;

  return new;
end;
$$;
