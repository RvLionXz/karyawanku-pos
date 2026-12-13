import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, spacing } from '@/constants/theme';
import { formatRupiah } from '@/lib/format';
import type { OrderWithItems } from '@/lib/repositories/orders';
import { OrderMethodBadge, OrderStatusBadge } from './order-rows';

type OrderDetailProps = {
  order: OrderWithItems;
  onVoid?: () => void;
};

export function OrderDetail({ order, onVoid }: OrderDetailProps) {
  const itemCount = order.order_items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <View style={styles.wrapper}>
      <View style={styles.metaRow}>
        <View style={styles.metaCol}>
          <Text style={styles.metaLabel}>Metode</Text>
          <OrderMethodBadge method={order.payment_method} />
        </View>
        <View style={styles.metaCol}>
          <Text style={styles.metaLabel}>Status</Text>
          <OrderStatusBadge status={order.status} />
        </View>
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Rincian</Text>
        <Text style={styles.sectionSub}>{itemCount} item</Text>
      </View>

      <View style={styles.items}>
        {order.order_items.map((item) => (
          <View key={item.id} style={styles.itemRow}>
            <View style={styles.itemText}>
              <Text style={styles.itemName}>{item.name_snapshot}</Text>
              <Text style={styles.itemMeta}>
                {item.qty} × {formatRupiah(item.price_snapshot)}
              </Text>
            </View>
            <Text style={styles.itemValue}>{formatRupiah(item.subtotal)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.totals}>
        <Row label="Subtotal" value={formatRupiah(order.subtotal)} />
        {order.discount_total > 0 ? (
          <Row label="Diskon" value={`- ${formatRupiah(order.discount_total)}`} danger />
        ) : null}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatRupiah(order.total)}</Text>
        </View>
      </View>

      {order.status === 'paid' && onVoid ? (
        <View style={styles.voidBox}>
          <Pressable accessibilityRole="button" onPress={onVoid}>
            <Text style={styles.voidLink}>Batalkan transaksi</Text>
          </Pressable>
          <Text style={styles.voidHint}>Void mengembalikan stok produk.</Text>
        </View>
      ) : null}
    </View>
  );
}

function Row({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, danger && styles.rowDanger]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.lg,
  },
  metaRow: {
    flexDirection: 'row',
    gap: spacing.xl,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  metaCol: {
    gap: spacing.xs,
  },
  metaLabel: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.ink,
  },
  sectionSub: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  items: {
    gap: spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  itemText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  itemName: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.ink,
  },
  itemMeta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  itemValue: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.ink,
  },
  totals: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    gap: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  rowLabel: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  rowValue: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.ink,
  },
  rowDanger: {
    color: colors.danger,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  totalLabel: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.ink,
  },
  totalValue: {
    fontFamily: fonts.semiBold,
    fontSize: 20,
    color: colors.ink,
  },
  voidBox: {
    gap: 2,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  voidLink: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.danger,
  },
  voidHint: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
});
