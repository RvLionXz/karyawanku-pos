import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/auth-context';
import { createInvoice, listInvoices, type InvoiceCustomer, type PaymentMethodOption } from '@/lib/repositories/subscriptions';
import type { BillingCycle, Invoice, PlanCode } from '@/types/entities';
import { useSubscription } from './subscription-context';

const PENDING_CONFLICT = /menunggu pembayaran|masih ada (invoice|tagihan)|pending/i;

export type InvoiceFlow = ReturnType<typeof useInvoiceFlow>;

export function useInvoiceFlow() {
  const { session } = useAuth();
  const { invoices, refresh } = useSubscription();
  const [method, setMethod] = useState<PaymentMethodOption>('qris');
  const [customer, setCustomer] = useState<InvoiceCustomer>({
    name: '',
    phone: '',
    email: session?.user.email ?? '',
  });
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [created, setCreated] = useState<Invoice | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const invoice = currentId
    ? (invoices.find((item) => item.id === currentId) ?? created)
    : null;

  useEffect(() => {
    if (!invoice || invoice.status !== 'pending') return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [invoice]);

  const reset = useCallback(() => {
    setCurrentId(null);
    setCreated(null);
    setError(null);
  }, []);

  const create = useCallback(
    async (planCode: PlanCode, cycle: BillingCycle) => {
      if (
        method === 'qris' &&
        (!customer.name.trim() || !customer.phone.trim() || !customer.email.trim())
      ) {
        setError('Lengkapi nama, telepon, dan email untuk pembayaran QRIS.');
        return;
      }

      setCreating(true);
      setError(null);
      try {
        const result = await createInvoice({
          plan_code: planCode,
          billing_cycle: cycle,
          method,
          customer,
        });
        setCreated(result);
        setCurrentId(result.id);
        setNow(Date.now());
        void refresh();
      } catch (cause) {
        const message =
          cause instanceof Error ? cause.message : 'Gagal membuat pembayaran.';

        if (PENDING_CONFLICT.test(message)) {
          const pending = (await listInvoices()).find((item) => item.status === 'pending');
          if (pending) {
            setCreated(pending);
            setCurrentId(pending.id);
            setNow(Date.now());
            setError('Masih ada tagihan yang belum selesai. Selesaikan tagihan tersebut dulu.');
            void refresh();
            return;
          }
        }

        setError(message);
      } finally {
        setCreating(false);
      }
    },
    [customer, method, refresh],
  );

  return { method, setMethod, customer, setCustomer, invoice, creating, error, now, create, reset };
}
