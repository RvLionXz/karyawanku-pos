-- adjust_stock: dukung tanggal pencatatan (backdate) untuk riwayat stok.

drop function if exists public.adjust_stock(uuid, text, integer, text);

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

revoke all on function public.adjust_stock(uuid, text, integer, text, timestamptz) from public;
grant execute on function public.adjust_stock(uuid, text, integer, text, timestamptz) to authenticated;
