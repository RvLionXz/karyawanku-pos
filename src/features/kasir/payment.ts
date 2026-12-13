import type { PaymentMethod } from '@/types/entities';

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  cash: 'Tunai',
  qris: 'QRIS',
  ewallet: 'E-wallet',
  transfer: 'Transfer',
  card: 'Kartu',
};

export const PAYMENT_ORDER: readonly PaymentMethod[] = ['cash', 'qris', 'ewallet', 'transfer', 'card'];

export function resolveMethods(enabled: readonly string[] | undefined): PaymentMethod[] {
  const allowed = PAYMENT_ORDER.filter((method) => !enabled || enabled.includes(method));
  return allowed.length > 0 ? allowed : ['cash'];
}
