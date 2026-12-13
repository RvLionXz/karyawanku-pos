import { supabase } from '@/lib/supabase/client';
import type { Product, StockMovement } from '@/types/entities';

export type StockAdjustMode = 'in' | 'adjust';

export async function adjustStock(
  productId: string,
  mode: StockAdjustMode,
  qty: number,
  note?: string | null,
  date?: Date,
): Promise<Product> {
  const { data, error } = await supabase.rpc('adjust_stock', {
    p_product_id: productId,
    p_mode: mode,
    p_qty: qty,
    p_note: note?.trim() || null,
    p_created_at: (date ?? new Date()).toISOString(),
  });

  if (error) throw new Error(error.message);
  return data as Product;
}

export async function listStockMovements(
  productId: string,
  limit = 50,
): Promise<StockMovement[]> {
  const { data, error } = await supabase
    .from('stock_movements')
    .select('*')
    .eq('product_id', productId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data as StockMovement[]) ?? [];
}
