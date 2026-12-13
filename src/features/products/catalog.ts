import type { Category, Product } from '@/types/entities';

export type StockStatus = 'normal' | 'low' | 'out';

export type CatalogFilter = {
  search: string;
  categoryId: string;
  status: 'all' | 'active' | 'inactive';
};

export function stockStatus(product: Product): StockStatus {
  if (product.stock <= 0) return 'out';
  if (product.stock <= product.min_stock) return 'low';
  return 'normal';
}

export function catalogStats(products: readonly Product[]) {
  let low = 0;
  let out = 0;

  for (const product of products) {
    const status = stockStatus(product);
    if (status === 'low') low += 1;
    if (status === 'out') out += 1;
  }

  return { total: products.length, low, out };
}

export function categoryName(categories: readonly Category[], id: string | null): string | null {
  if (!id) return null;
  return categories.find((category) => category.id === id)?.name ?? null;
}

export function countByCategory(products: readonly Product[], categoryId: string): number {
  return products.filter((product) => product.category_id === categoryId).length;
}

export function filterProducts(products: readonly Product[], filter: CatalogFilter): Product[] {
  const term = filter.search.trim().toLowerCase();

  return products.filter((product) => {
    if (filter.categoryId !== 'all' && product.category_id !== filter.categoryId) return false;
    if (filter.status === 'active' && !product.is_active) return false;
    if (filter.status === 'inactive' && product.is_active) return false;
    if (term && !product.name.toLowerCase().includes(term)) return false;
    return true;
  });
}
