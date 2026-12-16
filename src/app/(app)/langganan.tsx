import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { FormMessage } from '@/components/ui/FormMessage';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { Segmented } from '@/components/ui/Segmented';
import { colors, fonts, spacing } from '@/constants/theme';
import { CurrentPlanCard } from '@/features/subscription/current-plan-card';
import { InvoiceList } from '@/features/subscription/invoice-list';
import { PaymentDialog } from '@/features/subscription/payment-dialog';
import { PLAN_DETAILS } from '@/features/subscription/plan-catalog';
import { PlanCard } from '@/features/subscription/plan-card';
import { useSubscription } from '@/features/subscription/subscription-context';
import { useSubscriptionPage } from '@/features/subscription/use-subscription-page';
import { UsageBars } from '@/features/subscription/usage-bars';
import type { BillingCycle } from '@/types/entities';

const CYCLE_OPTIONS = [
  { value: 'monthly', label: 'Bulanan' },
  { value: 'yearly', label: 'Tahunan' },
];

export default function LanggananScreen() {
  const { entitlements, invoices, loading } = useSubscription();
  const page = useSubscriptionPage();
  const currentPlanCode = entitlements?.plan.code ?? 'free';

  return (
    <Screen
      header={<PageHeader title="Langganan" subtitle="Paket, pemakaian, dan riwayat pembayaran." />}
    >
      {loading ? (
        <View style={styles.state}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.stateText}>Memuat langganan…</Text>
        </View>
      ) : entitlements ? (
        <>
          <CurrentPlanCard entitlements={entitlements} />
          <UsageBars usage={entitlements.usage} limits={entitlements.limits} />
        </>
      ) : (
        <FormMessage tone="warning">
          Info langganan belum tersedia. Aplikasi tetap bisa dipakai seperti biasa.
        </FormMessage>
      )}

      {page.trialError ? <FormMessage tone="error">{page.trialError}</FormMessage> : null}

      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Pilih paket</Text>
        <Segmented
          options={CYCLE_OPTIONS}
          value={page.cycle}
          onChange={(value) => page.setCycle(value as BillingCycle)}
        />
      </View>
      <View style={styles.plans}>
        {PLAN_DETAILS.map((plan) => (
          <PlanCard
            key={plan.code}
            plan={plan}
            cycle={page.cycle}
            currentPlanCode={currentPlanCode}
            trialUsed={entitlements?.trial_used ?? true}
            trialBusy={page.trialLoading}
            onChoose={() => page.choosePlan(plan)}
            onTrial={() => void page.trial()}
          />
        ))}
      </View>

      <View style={styles.invoiceSection}>
        <Text style={styles.sectionTitle}>Riwayat pembayaran</Text>
        <InvoiceList invoices={invoices} loading={loading} />
      </View>

      <PaymentDialog
        visible={page.selected !== null}
        plan={page.selected}
        cycle={page.cycle}
        flow={page.flow}
        onClose={page.closePayment}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  state: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxl,
  },
  stateText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.ink,
  },
  plans: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
    gap: spacing.lg,
  },
  invoiceSection: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
});
