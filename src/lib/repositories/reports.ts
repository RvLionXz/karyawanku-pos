import { supabase } from '@/lib/supabase/client';
import { PAYMENT_METHODS } from '@/constants/payments';
import type { PaymentMethod } from '@/types/entities';

export type ReportRange = {
  from: string;
  to: string;
};

export type BestSeller = {
  name: string;
  qty: number;
  revenue: number;
};

export type PaymentTotal = {
  method: PaymentMethod;
  count: number;
  total: number;
};

export type ReportSummary = {
  revenue: number;
  orderCount: number;
  voidCount: number;
  average: number;
  bestSellers: BestSeller[];
  payments: PaymentTotal[];
};

type OrderRow = {
  id: string;
  total: number;
  payment_method: PaymentMethod;
  status: 'paid' | 'void';
  order_items: { name_snapshot: string; qty: number; subtotal: number }[];
};

export async function getReportSummary(range: ReportRange): Promise<ReportSummary> {
  const { data, error } = await supabase
    .from('orders')
    .select('id, total, payment_method, status, order_items(name_snapshot, qty, subtotal)')
    .gte('created_at', range.from)
    .lte('created_at', range.to);

  if (error) throw new Error(error.message);

  const orders = (data ?? []) as OrderRow[];
  const paid = orders.filter((order) => order.status === 'paid');

  const revenue = paid.reduce((total, order) => total + order.total, 0);
  const orderCount = paid.length;
  const voidCount = orders.length - paid.length;
  const average = orderCount > 0 ? Math.round(revenue / orderCount) : 0;

  const sellers = new Map<string, BestSeller>();

  for (const order of paid) {
    for (const item of order.order_items ?? []) {
      const current = sellers.get(item.name_snapshot) ?? {
        name: item.name_snapshot,
        qty: 0,
        revenue: 0,
      };
      current.qty += item.qty;
      current.revenue += item.subtotal;
      sellers.set(item.name_snapshot, current);
    }
  }

  const bestSellers = [...sellers.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);

  const payments = PAYMENT_METHODS.map((option) => {
    const matching = paid.filter((order) => order.payment_method === option.id);
    return {
      method: option.id,
      count: matching.length,
      total: matching.reduce((total, order) => total + order.total, 0),
    };
  });

  return { revenue, orderCount, voidCount, average, bestSellers, payments };
}
