import { useState } from 'react';
import { usePaywall } from '@/features/subscription/paywall-dialog';
import { digitsOnly, toInteger } from '@/lib/format';
import type { PaymentMethod } from '@/types/entities';

type UseCheckoutParams = {
  total: number;
  methods: PaymentMethod[];
  onSubmit: (payload: {
    method: PaymentMethod;
    paidAmount: number;
    print: boolean;
  }) => Promise<void>;
};

export function useCheckout({ total, methods, onSubmit }: UseCheckoutParams) {
  const { notifyError } = usePaywall();
  const [method, setMethod] = useState<PaymentMethod>(methods[0] ?? 'cash');
  const [paid, setPaidRaw] = useState('');
  const [print, setPrint] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCash = method === 'cash';
  const paidAmount = isCash ? toInteger(paid) : total;
  const change = isCash ? Math.max(paidAmount - total, 0) : 0;
  const enough = !isCash || paidAmount >= total;
  const canPay = !submitting && enough;

  function setPaid(value: string) {
    setPaidRaw(digitsOnly(value));
  }

  function setPaidTo(amount: number) {
    setPaidRaw(String(amount));
  }

  async function pay() {
    if (isCash && paidAmount < total) {
      setError('Uang diterima kurang dari total.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onSubmit({ method, paidAmount, print });
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : 'Gagal memproses pembayaran.';
      setError(message);
      notifyError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return {
    method,
    setMethod,
    paid,
    setPaid,
    print,
    setPrint,
    paidAmount,
    change,
    isCash,
    enough,
    canPay,
    submitting,
    error,
    pay,
    setPaidTo,
  };
}

export type CheckoutController = ReturnType<typeof useCheckout>;
