export type PaymentMethod = 'cash' | 'qris' | 'ewallet' | 'transfer' | 'card';
export type OrderStatus = 'paid' | 'void';
export type StockMovementType = 'in' | 'sale' | 'adjust' | 'void';

export type ISODate = string;

export interface Business {
  id: string;
  owner_id: string;
  name: string;
  address: string | null;
  phone: string | null;
  receipt_footer: string | null;
  enabled_payment_methods: PaymentMethod[];
  created_at: ISODate;
}

export interface Category {
  id: string;
  business_id: string;
  name: string;
  sort_order: number;
}

export interface Product {
  id: string;
  business_id: string;
  category_id: string | null;
  name: string;
  sku: string | null;
  price: number;
  stock: number;
  min_stock: number;
  is_active: boolean;
  image_url: string | null;
  created_at: ISODate;
  updated_at: ISODate;
}

export interface StockMovement {
  id: string;
  business_id: string;
  product_id: string;
  type: StockMovementType;
  qty: number;
  note: string | null;
  order_id: string | null;
  created_at: ISODate;
}

export interface Order {
  id: string;
  business_id: string;
  code: string;
  status: OrderStatus;
  subtotal: number;
  discount_type: 'percent' | 'amount' | null;
  discount_value: number | null;
  discount_total: number;
  total: number;
  payment_method: PaymentMethod;
  paid_amount: number;
  change_amount: number;
  note: string | null;
  created_at: ISODate;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  name_snapshot: string;
  price_snapshot: number;
  qty: number;
  subtotal: number;
  note: string | null;
}
