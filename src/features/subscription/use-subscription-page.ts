import { useState } from 'react';
import { startTrial } from '@/lib/repositories/subscriptions';
import type { BillingCycle } from '@/types/entities';
import type { PlanDetail } from './plan-catalog';
import { useSubscription } from './subscription-context';
import { useInvoiceFlow } from './use-create-invoice';

export function useSubscriptionPage() {
  const { businessId, refresh } = useSubscription();
  const flow = useInvoiceFlow();
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [selected, setSelected] = useState<PlanDetail | null>(null);
  const [trialLoading, setTrialLoading] = useState(false);
  const [trialError, setTrialError] = useState<string | null>(null);

  function choosePlan(plan: PlanDetail) {
    flow.reset();
    setSelected(plan);
  }

  function closePayment() {
    setSelected(null);
    flow.reset();
    void refresh();
  }

  async function trial() {
    if (!businessId) return;

    setTrialLoading(true);
    setTrialError(null);
    try {
      await startTrial(businessId);
      await refresh();
    } catch (cause) {
      setTrialError(cause instanceof Error ? cause.message : 'Gagal memulai trial.');
    } finally {
      setTrialLoading(false);
    }
  }

  return {
    flow,
    cycle,
    setCycle,
    selected,
    choosePlan,
    closePayment,
    trial,
    trialLoading,
    trialError,
  };
}
