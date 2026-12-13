import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { formatCompactRupiah } from '@/lib/format';
import type { BestSeller } from '@/lib/repositories/reports';

export function BestSellerChart({ data }: { data: readonly BestSeller[] }) {
  if (data.length === 0) {
    return <Text style={styles.empty}>Belum ada penjualan pada periode ini.</Text>;
  }

  const max = Math.max(...data.map((item) => item.revenue), 1);

  return (
    <View>
      <View style={styles.barsRow}>
        {data.map((item) => (
          <View key={item.name} style={styles.col}>
            <Text style={styles.value} numberOfLines={1}>
              {formatCompactRupiah(item.revenue)}
            </Text>
            <View style={[styles.bar, { height: Math.max(8, Math.round((item.revenue / max) * 122)) }]} />
          </View>
        ))}
      </View>
      <View style={styles.labelsRow}>
        {data.map((item) => (
          <Text key={item.name} style={styles.label} numberOfLines={2}>
            {item.name}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    paddingVertical: spacing.xxl,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
  },
  barsRow: {
    height: 150,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  col: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  value: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.muted,
  },
  bar: {
    width: 26,
    borderTopLeftRadius: radius.sm,
    borderTopRightRadius: radius.sm,
    backgroundColor: colors.primary,
  },
  labelsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  label: {
    flex: 1,
    minWidth: 0,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
  },
});
