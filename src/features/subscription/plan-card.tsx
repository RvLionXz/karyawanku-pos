import { StyleSheet, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { formatRupiah } from '@/lib/format';
import type { BillingCycle, PlanCode } from '@/types/entities';
import type { PlanDetail } from './plan-catalog';

type PlanCardProps = {
  plan: PlanDetail;
  cycle: BillingCycle;
  currentPlanCode: PlanCode;
  trialUsed: boolean;
  trialBusy?: boolean;
  onChoose: () => void;
  onTrial: () => void;
};

export function PlanCard({
  plan,
  cycle,
  currentPlanCode,
  trialUsed,
  trialBusy = false,
  onChoose,
  onTrial,
}: PlanCardProps) {
  const isCurrent = plan.code === currentPlanCode;
  const price = cycle === 'monthly' ? plan.priceMonthly : plan.priceYearly;
  const period = cycle === 'monthly' ? '/bulan' : '/tahun';
  const ctaLabel = isCurrent
    ? plan.code === 'free'
      ? 'Paket saat ini'
      : 'Perpanjang'
    : plan.code === 'free'
      ? 'Gratis'
      : currentPlanCode === 'free'
        ? 'Upgrade'
        : 'Ganti paket';
  const canTrial = plan.code === 'pro' && currentPlanCode === 'free' && !trialUsed;
  const disabled = plan.code === 'free';

  return (
    <View style={[styles.card, plan.highlight && styles.cardHighlight]}>
      <View style={styles.head}>
        <Text style={styles.name}>{plan.name}</Text>
        {plan.highlight ? <Badge tone="primary" label="Populer" /> : null}
        {isCurrent ? <Badge tone="success" label="Aktif" /> : null}
      </View>
      <Text style={styles.tagline}>{plan.tagline}</Text>

      <View style={styles.priceRow}>
        <Text style={styles.price}>{formatRupiah(price)}</Text>
        <Text style={styles.period}>{period}</Text>
      </View>
      {plan.priceMonthlyNormal && cycle === 'monthly' ? (
        <Text style={styles.normal}>Normal {formatRupiah(plan.priceMonthlyNormal)}</Text>
      ) : null}
      {cycle === 'yearly' && price > 0 ? (
        <Text style={styles.normal}>Hemat 2 bulan dibanding bulanan.</Text>
      ) : null}

      <View style={styles.features}>
        {plan.features.map((feature) => (
          <View key={feature} style={styles.featureRow}>
            <View style={styles.dot}>
              <Text style={styles.check}>✓</Text>
            </View>
            <Text style={styles.featureText}>{feature}</Text>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <Button label={ctaLabel} fullWidth disabled={disabled} onPress={onChoose} />
        {canTrial ? (
          <Button
            label="Coba Pro 14 hari"
            variant="secondary"
            fullWidth
            loading={trialBusy}
            onPress={onTrial}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 240,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  cardHighlight: {
    borderColor: colors.primary,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  name: {
    fontFamily: fonts.semiBold,
    fontSize: 18,
    color: colors.ink,
  },
  tagline: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  price: {
    fontFamily: fonts.semiBold,
    fontSize: 24,
    color: colors.ink,
  },
  period: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
    paddingBottom: 3,
  },
  normal: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
  },
  features: {
    gap: spacing.sm,
    marginTop: spacing.sm,
    flexGrow: 1,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    fontFamily: fonts.semiBold,
    fontSize: 10,
    color: colors.primary,
  },
  featureText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.ink,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});
