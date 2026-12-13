import { useCallback, useEffect, useState } from 'react';
import { listCategories } from '@/lib/repositories/categories';
import { listProducts } from '@/lib/repositories/products';
import type { Category, Product } from '@/types/entities';

export type Catalog = {
  products: Product[];
  categories: Category[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  refresh: () => Promise<void>;
};

export function useCatalog(): Catalog {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [nextProducts, nextCategories] = await Promise.all([listProducts(), listCategories()]);
      setProducts(nextProducts);
      setCategories(nextCategories);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal memuat produk.');
    } finally {
      setLoading(false);
    }
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    await load();
  }, [load]);

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  useEffect(() => {
    // Memuat data awal sekali; setState terjadi setelah await, bukan render sinkron.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return { products, categories, loading, error, reload, refresh };
}
