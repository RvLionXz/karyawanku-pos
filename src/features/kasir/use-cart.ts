import { useMemo, useState } from 'react';
import type { Product } from '@/types/entities';

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  qty: number;
  stock: number;
};

export type CartDiscount = {
  type: 'percent' | 'amount';
  value: number;
} | null;

export type CartTotals = {
  subtotal: number;
  discountTotal: number;
  total: number;
  itemCount: number;
  lineCount: number;
};

export function computeTotals(items: readonly CartItem[], discount: CartDiscount): CartTotals {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  let discountTotal = 0;
  if (discount && discount.value > 0) {
    discountTotal =
      discount.type === 'percent'
        ? Math.round((subtotal * Math.min(discount.value, 100)) / 100)
        : Math.min(discount.value, subtotal);
  }

  return {
    subtotal,
    discountTotal,
    total: subtotal - discountTotal,
    itemCount: items.reduce((sum, item) => sum + item.qty, 0),
    lineCount: items.length,
  };
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState<CartDiscount>(null);
  const [note, setNote] = useState('');

  function add(product: Product) {
    if (product.stock <= 0) return;

    setItems((prev) => {
      const existing = prev.find((item) => item.productId === product.id);

      if (existing) {
        if (existing.qty >= existing.stock) return prev;
        return prev.map((item) =>
          item.productId === product.id ? { ...item, qty: item.qty + 1 } : item,
        );
      }

      return [
        ...prev,
        { productId: product.id, name: product.name, price: product.price, qty: 1, stock: product.stock },
      ];
    });
  }

  function increment(productId: string) {
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId && item.qty < item.stock
          ? { ...item, qty: item.qty + 1 }
          : item,
      ),
    );
  }

  function decrement(productId: string) {
    setItems((prev) =>
      prev
        .map((item) => (item.productId === productId ? { ...item, qty: item.qty - 1 } : item))
        .filter((item) => item.qty > 0),
    );
  }

  function remove(productId: string) {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }

  function clear() {
    setItems([]);
    setDiscount(null);
    setNote('');
  }

  const qtyByProduct = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of items) map[item.productId] = item.qty;
    return map;
  }, [items]);

  const totals = useMemo(() => computeTotals(items, discount), [items, discount]);

  function toCheckoutItems() {
    return items.map((item) => ({ product_id: item.productId, qty: item.qty }));
  }

  return {
    items,
    discount,
    setDiscount,
    note,
    setNote,
    add,
    increment,
    decrement,
    remove,
    clear,
    qtyByProduct,
    totals,
    toCheckoutItems,
  };
}

export type Cart = ReturnType<typeof useCart>;
