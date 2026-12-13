import { supabase } from '@/lib/supabase/client';
import type { Product, StockMovement } from '@/types/entities';

export type StockAdjustInput = {
  productId: string;
  mode: 'in' | 'adjust';
  qty: number;
  note?: string | null;
};

export type StockMovementRow = StockMovement & {
  products: { name: string } | null;
};

export async function adjustStock(input: StockAdjustInput): Promise<Product> {
  const { data, error } = await supabase.rpc('adjust_stock', {
    p_product_id: input.productId,
    p_mode: input.mode,
    p_qty: input.qty,
    p_note: input.note ?? null,
  });

  if (error) throw new Error(error.message);
  return data as Product;
}

export async function listStockMovements(
  productId: string,
  limit = 50,
): Promise<StockMovementRow[]> {
  const { data, error } = await supabase
    .from('stock_movements')
    .select('*, products(name)')
    .eq('product_id', productId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data as StockMovementRow[]) ?? [];
}
