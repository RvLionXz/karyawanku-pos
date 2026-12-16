import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import type { PlanLimits } from '@/types/entities';

type UsageBarsProps = {
  usage: { products: number; photos: number; trx_this_month: number };
  limits: PlanLimits;
};

export function UsageBars({ usage, limits }: UsageBarsProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Pemakaian</Text>
      <UsageRow label="Produk" used={usage.products} limit={limits.products} />
      <UsageRow label="Foto produk" used={usage.photos} limit={limits.photos} />
      <UsageRow label="Transaksi bulan ini" used={usage.trx_this_month} limit={limits.monthly_orders} />
    </View>
  );
}

function UsageRow({ label, used, limit }: { label: string; used: number; limit: number }) {
  const ratio = limit > 0 ? used / limit : 0;
  const tone = ratio >= 1 ? colors.danger : ratio >= 0.8 ? colors.lowText : colors.primary;
  const width = `${Math.min(ratio, 1) * 100}%` as `${number}%`;

  return (
    <View style={styles.row}>
      <View style={styles.rowHead}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>
          {used} / {limit}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width, backgroundColor: tone }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.ink,
  },
  row: {
    gap: spacing.xs,
  },
  rowHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  label: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.ink,
  },
  value: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.muted,
  },
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
