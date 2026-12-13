import type { PaymentMethod } from '@/types/entities';

export type PaymentMethodOption = {
  id: PaymentMethod;
  label: string;
  description: string;
};

export const PAYMENT_METHODS: readonly PaymentMethodOption[] = [
  { id: 'cash', label: 'Tunai', description: 'Uang fisik, kembalian otomatis' },
  { id: 'qris', label: 'QRIS', description: 'Pindai kode QR' },
  { id: 'ewallet', label: 'E-wallet', description: 'GoPay, OVO, Dana' },
  { id: 'transfer', label: 'Transfer', description: 'Transfer bank manual' },
  { id: 'card', label: 'Kartu', description: 'Kartu debit/kredit EDC' },
];
