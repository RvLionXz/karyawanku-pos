import { createId } from '@/lib/id';
import { supabase } from '@/lib/supabase/client';
import type { Order, OrderItem, OrderStatus, PaymentMethod } from '@/types/entities';

export type CheckoutItemInput = {
  product_id: string;
  qty: number;
  note?: string | null;
};

export type CheckoutInput = {
  clientId?: string;
  paymentMethod: PaymentMethod;
  paidAmount?: number;
  discountType?: 'percent' | 'amount' | null;
  discountValue?: number | null;
  note?: string | null;
  items: CheckoutItemInput[];
};

export type OrderWithItems = Order & {
  order_items: OrderItem[];
};

export type OrderFilter = {
  status?: OrderStatus;
  paymentMethod?: PaymentMethod;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
};

export async function checkoutOrder(input: CheckoutInput): Promise<Order> {
  const { data, error } = await supabase.rpc('checkout_order', {
    p_client_id: input.clientId ?? createId(),
    p_payment_method: input.paymentMethod,
    p_paid_amount: input.paidAmount ?? 0,
    p_discount_type: input.discountType ?? null,
    p_discount_value: input.discountValue ?? null,
    p_note: input.note ?? null,
    p_items: input.items,
  });

  if (error) throw new Error(error.message);
  return data as Order;
}

export async function listOrders(filter: OrderFilter = {}): Promise<Order[]> {
  const limit = filter.limit ?? 50;
  const offset = filter.offset ?? 0;

  let query = supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (filter.status) query = query.eq('status', filter.status);
  if (filter.paymentMethod) query = query.eq('payment_method', filter.paymentMethod);
  if (filter.from) query = query.gte('created_at', filter.from);
  if (filter.to) query = query.lte('created_at', filter.to);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as Order[]) ?? [];
}

export async function getOrder(id: string): Promise<OrderWithItems | null> {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as OrderWithItems | null) ?? null;
}

export async function voidOrder(id: string): Promise<Order> {
  const { data, error } = await supabase.rpc('void_order', { p_order_id: id });

  if (error) throw new Error(error.message);
  return data as Order;
}
