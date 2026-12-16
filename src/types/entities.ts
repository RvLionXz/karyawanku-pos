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

export type PlanCode = 'free' | 'pro' | 'bisnis' | 'jaringan';
export type BillingCycle = 'monthly' | 'yearly';
export type SubscriptionStatus = 'trialing' | 'active' | 'grace' | 'expired' | 'archived';
export type InvoiceStatus =
  | 'pending'
  | 'paid'
  | 'paid_needs_review'
  | 'expired'
  | 'cancelled'
  | 'failed';

export interface PlanLimits {
  products: number;
  photos: number;
  monthly_orders: number;
  retention_days: number;
  watermark: boolean;
}

export interface Entitlements {
  business_id: string;
  plan: {
    code: PlanCode;
    name: string;
    limits: PlanLimits;
  };
  status: SubscriptionStatus;
  billing_cycle: BillingCycle;
  current_period_start: ISODate;
  current_period_end: ISODate;
  grace_until: ISODate | null;
  trial_end: ISODate | null;
  trial_used: boolean;
  cancel_at_period_end: boolean;
  can_write: boolean;
  usage: {
    products: number;
    photos: number;
    trx_this_month: number;
  };
  limits: PlanLimits;
}

export interface Invoice {
  id: string;
  business_id: string;
  subscription_id: string | null;
  number: string;
  plan_code: PlanCode;
  billing_cycle: BillingCycle;
  amount: number;
  fee_amount: number;
  fee_payer: 'merchant' | 'customer';
  total_payment: number;
  net_amount: number;
  status: InvoiceStatus;
  provider: string;
  provider_order_id: string | null;
  provider_trx_id: string | null;
  payment_url: string | null;
  qr_string: string | null;
  va_number: string | null;
  period_end_before: ISODate | null;
  proration_invoice_id: string | null;
  expires_at: ISODate | null;
  paid_at: ISODate | null;
  created_at: ISODate;
}
