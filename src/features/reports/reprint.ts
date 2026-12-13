import type { ReceiptData } from '@/features/kasir/receipt';
import type { OrderWithItems } from '@/lib/repositories/orders';

export function receiptFromOrder(
  order: OrderWithItems,
  businessName: string,
  footer: string | null,
): ReceiptData {
  return {
    order,
    items: order.order_items.map((item) => ({
      productId: item.product_id ?? item.id,
      name: item.name_snapshot,
      price: item.price_snapshot,
      qty: item.qty,
      stock: item.qty,
    })),
    businessName,
    footer,
  };
}
