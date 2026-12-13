import type { BadgeTone } from '@/components/ui/Badge';
import { colors } from '@/constants/theme';
import { stockStatus, type StockStatus } from '@/features/products/catalog';
import type { Product, StockMovementType } from '@/types/entities';

export type StockStatusMeta = {
  tone: BadgeTone;
  label: string;
  numberColor: string;
  textColor: string;
};

export const STOCK_META: Record<StockStatus, StockStatusMeta> = {
  normal: { tone: 'success', label: 'Aman', numberColor: colors.ink, textColor: colors.safeText },
  low: { tone: 'warning', label: 'Menipis', numberColor: colors.lowText, textColor: colors.lowText },
  out: { tone: 'danger', label: 'Habis', numberColor: colors.outText, textColor: colors.outText },
};

export const MOVEMENT_LABEL: Record<StockMovementType, string> = {
  in: 'Stok masuk',
  sale: 'Penjualan',
  adjust: 'Penyesuaian',
  void: 'Void',
};

export type StockFilter = 'all' | 'low' | 'out';

export function filterStockProducts(
  products: readonly Product[],
  filter: { search: string; status: StockFilter },
): Product[] {
  const term = filter.search.trim().toLowerCase();

  return products.filter((product) => {
    if (term && !product.name.toLowerCase().includes(term)) return false;
    if (filter.status !== 'all' && stockStatus(product) !== filter.status) return false;
    return true;
  });
}
