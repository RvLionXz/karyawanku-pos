import { useCallback, useEffect, useState } from 'react';
import { getOrder, type OrderWithItems } from '@/lib/repositories/orders';

export type OrderState = {
  order: OrderWithItems | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
};

export function useOrder(orderId: string | undefined): OrderState {
  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!orderId) {
      setLoading(false);
      return;
    }

    try {
      setOrder(await getOrder(orderId));
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal memuat transaksi.');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    // Memuat detail transaksi saat id berubah; setState setelah await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return { order, loading, error, reload: load };
}
