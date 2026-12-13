import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { colors, fonts, spacing } from '@/constants/theme';
import { PAYMENT_LABEL } from '@/features/kasir/payment';
import { formatRupiah, formatTime } from '@/lib/format';
import type { Order } from '@/types/entities';

export function OrderStatusBadge({ status }: { status: Order['status'] }) {
  return (
    <Badge
      tone={status === 'paid' ? 'success' : 'danger'}
      label={status === 'paid' ? 'Lunas' : 'Dibatalkan'}
    />
  );
}

export function OrderMethodBadge({ method }: { method: Order['payment_method'] }) {
  return <Badge tone="primary" label={PAYMENT_LABEL[method]} />;
}

export function OrderTableHeader() {
  return (
    <View style={styles.headRow}>
      <Text style={[styles.headText, styles.colCode]}>Kode</Text>
      <Text style={[styles.headText, styles.colTime]}>Waktu</Text>
      <Text style={[styles.headText, styles.colMethod]}>Metode</Text>
      <Text style={[styles.headText, styles.colTotal, styles.right]}>Total</Text>
      <Text style={[styles.headText, styles.colStatus]}>Status</Text>
      <View style={styles.colAction} />
    </View>
  );
}

export function OrderTableRow({ order, onOpen }: { order: Order; onOpen: () => void }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.colCode, styles.code]}>{order.code}</Text>
      <Text style={[styles.colTime, styles.time]}>{formatTime(order.created_at)}</Text>
      <View style={styles.colMethod}>
        <OrderMethodBadge method={order.payment_method} />
      </View>
      <Text style={[styles.colTotal, styles.total, styles.right]}>{formatRupiah(order.total)}</Text>
      <View style={styles.colStatus}>
        <OrderStatusBadge status={order.status} />
      </View>
      <View style={styles.colAction}>
        <Pressable accessibilityRole="button" onPress={onOpen}>
          <Text style={styles.link}>Lihat</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function OrderMobileRow({ order, onOpen }: { order: Order; onOpen: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onOpen} style={styles.mobileRow}>
      <View style={styles.mobileText}>
        <Text style={styles.code}>{order.code}</Text>
        <Text style={styles.time}>
          {formatTime(order.created_at)} · {PAYMENT_LABEL[order.payment_method]}
        </Text>
      </View>
      <View style={styles.mobileRight}>
        <Text style={styles.total}>{formatRupiah(order.total)}</Text>
        <OrderStatusBadge status={order.status} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.bg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.muted,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  colCode: {
    width: 110,
  },
  colTime: {
    width: 170,
  },
  colMethod: {
    width: 100,
  },
  colTotal: {
    width: 110,
  },
  colStatus: {
    width: 110,
  },
  colAction: {
    width: 48,
    alignItems: 'flex-end',
  },
  right: {
    textAlign: 'right',
  },
  code: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.ink,
  },
  time: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  total: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.ink,
  },
  link: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.primary,
  },
  mobileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  mobileText: {
    flex: 1,
    gap: 2,
  },
  mobileRight: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
});
