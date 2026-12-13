import { useCallback, useEffect, useState } from 'react';
import { listStockMovements } from '@/lib/repositories/stock';
import type { StockMovement } from '@/types/entities';

export type StockHistory = {
  movements: StockMovement[];
  loading: boolean;
  error: string | null;
};

export function useStockHistory(productId: string): StockHistory {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const next = await listStockMovements(productId);
      setMovements(next);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal memuat riwayat stok.');
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    // Memuat riwayat sekali saat produk berubah; setState terjadi setelah await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return { movements, loading, error };
}
