import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { FormMessage } from '@/components/ui/FormMessage';
import { colors, fonts, spacing } from '@/constants/theme';
import { formatDateTime } from '@/lib/format';
import type { StockMovement } from '@/types/entities';
import { MOVEMENT_LABEL } from './stock-view';
import { useStockHistory } from './use-stock-history';

export function StockHistoryPanel({ productId }: { productId: string }) {
  const { movements, loading, error } = useStockHistory(productId);

  if (loading) {
    return (
      <View style={styles.state}>
        <ActivityIndicator color={colors.primary} />
        <Text style={styles.stateText}>Memuat riwayat…</Text>
      </View>
    );
  }

  if (error) {
    return <FormMessage tone="error">{error}</FormMessage>;
  }

  if (movements.length === 0) {
    return <Text style={styles.empty}>Belum ada pergerakan stok.</Text>;
  }

  return (
    <View style={styles.list}>
      {movements.map((movement) => (
        <MovementRow key={movement.id} movement={movement} />
      ))}
    </View>
  );
}

function MovementRow({ movement }: { movement: StockMovement }) {
  const meta = [formatDateTime(movement.created_at), movement.note].filter(Boolean).join(' · ');
  const qty = `${movement.qty > 0 ? '+' : ''}${movement.qty}`;
  const qtyColor =
    movement.qty > 0 ? colors.safeText : movement.qty < 0 ? colors.outText : colors.muted;

  return (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <Text style={styles.type}>{MOVEMENT_LABEL[movement.type]}</Text>
        <Text style={styles.meta}>{meta}</Text>
      </View>
      <Text style={[styles.qty, { color: qtyColor }]}>{qty}</Text>
    </View>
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
  empty: {
    paddingVertical: spacing.xl,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
  },
  list: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  type: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.ink,
  },
  meta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  qty: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
  },
});
