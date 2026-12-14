import { useCallback, useEffect, useState } from 'react';
import { listOrders } from '@/lib/repositories/orders';
import type { Order } from '@/types/entities';
import { rangeFor, type DateRange, type ReportPeriod } from '@/features/reports/period';

export type OrdersState = {
  orders: Order[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
};

export function useReportOrders(period: ReportPeriod, custom?: DateRange): OrdersState {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fromTime = custom?.from.getTime() ?? 0;
  const toTime = custom?.to.getTime() ?? 0;

  const load = useCallback(async () => {
    try {
      const range = rangeFor(
        period,
        custom ? { from: new Date(fromTime), to: new Date(toTime) } : undefined,
      );
      const next = await listOrders({ from: range.from, to: range.to, limit: 200 });
      setOrders(next);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal memuat transaksi.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, fromTime, toTime]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    await load();
  }, [load]);

  useEffect(() => {
    // Memuat transaksi saat periode berubah; setState setelah await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return { orders, loading, error, reload };
}
