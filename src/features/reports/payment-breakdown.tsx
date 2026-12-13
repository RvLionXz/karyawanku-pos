import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { PAYMENT_LABEL } from '@/features/kasir/payment';
import { formatRupiah } from '@/lib/format';
import type { PaymentTotal } from '@/lib/repositories/reports';
import type { PaymentMethod } from '@/types/entities';
import { DonutChart } from './donut-chart';

const METHOD_COLOR: Record<PaymentMethod, string> = {
  cash: colors.primary,
  qris: '#22C55E',
  ewallet: '#8B5CF6',
  transfer: '#F59E0B',
  card: '#EC4899',
};

type PaymentBreakdownProps = {
  payments: readonly PaymentTotal[];
  total: number;
  compact?: boolean;
};

export function PaymentBreakdown({ payments, total, compact = false }: PaymentBreakdownProps) {
  const active = payments.filter((payment) => payment.total > 0);

  if (total <= 0 || active.length === 0) {
    return <Text style={styles.empty}>Belum ada transaksi pada periode ini.</Text>;
  }

  return (
    <View style={[styles.row, compact && styles.rowCompact]}>
      <DonutChart
        segments={active.map((payment) => ({
          value: payment.total,
          color: METHOD_COLOR[payment.method],
        }))}
        total={total}
        size={compact ? 116 : 148}
        stroke={compact ? 18 : 22}
      />
      <View style={styles.legend}>
        {active.map((payment) => (
          <View key={payment.method} style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: METHOD_COLOR[payment.method] }]} />
            <Text style={styles.legendLabel} numberOfLines={1}>
              {PAYMENT_LABEL[payment.method]}
            </Text>
            <Text style={styles.legendValue}>{formatRupiah(payment.total)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
    paddingTop: spacing.sm,
  },
  rowCompact: {
    gap: spacing.lg,
  },
  legend: {
    flex: 1,
    minWidth: 0,
    gap: spacing.sm,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
  },
  legendLabel: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  legendValue: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.ink,
  },
  empty: {
    paddingVertical: spacing.xl,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
  },
});
