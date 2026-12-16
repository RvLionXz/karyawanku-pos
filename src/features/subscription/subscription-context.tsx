import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from '@/features/auth/auth-context';
import { getBusinessId } from '@/lib/repositories/businesses';
import {
  getEntitlements,
  listInvoices,
  subscribeInvoices,
} from '@/lib/repositories/subscriptions';
import type { Entitlements, Invoice } from '@/types/entities';

type SubscriptionContextValue = {
  entitlements: Entitlements | null;
  invoices: Invoice[];
  businessId: string | null;
  loading: boolean;
  refresh: () => Promise<void>;
};

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [entitlements, setEntitlements] = useState<Entitlements | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const id = businessId ?? (await getBusinessId());
      if (id !== businessId) setBusinessId(id);

      const [nextEntitlements, nextInvoices] = await Promise.all([
        getEntitlements(),
        listInvoices(),
      ]);
      setEntitlements(nextEntitlements);
      setInvoices(nextInvoices);
    } catch {
      setEntitlements(null);
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    if (!session) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }
    void refresh();
  }, [session, refresh]);

  useEffect(() => {
    if (!businessId) return;
    return subscribeInvoices(businessId, () => {
      void refresh();
    });
  }, [businessId, refresh]);

  const value = useMemo<SubscriptionContextValue>(
    () => ({ entitlements, invoices, businessId, loading, refresh }),
    [entitlements, invoices, businessId, loading, refresh],
  );

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export function useSubscription(): SubscriptionContextValue {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription harus dipakai di dalam SubscriptionProvider.');
  }
  return context;
}
