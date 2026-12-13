import { Ionicons } from '@expo/vector-icons';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { formatDateTime, formatRupiah } from '@/lib/format';
import { PAYMENT_LABEL } from './payment';
import type { CartItem } from './use-cart';
import type { Order } from '@/types/entities';

export type ReceiptData = {
  order: Order;
  items: CartItem[];
  businessName: string;
  footer: string | null;
};

export function printReceipt() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.print();
    return;
  }
  Alert.alert('Cetak struk', 'Pencetakan struk di perangkat ini menyusul.');
}

export function sendReceipt() {
  Alert.alert('Kirim struk digital', 'Integrasi WhatsApp/email menyusul.');
}

export function ReceiptSuccess({ at }: { at: string }) {
  return (
    <View style={styles.success}>
      <View style={styles.check}>
        <Ionicons name="checkmark" size={26} color={colors.primary} />
      </View>
      <Text style={styles.successTitle}>Pembayaran berhasil</Text>
      <Text style={styles.successTime}>{formatDateTime(at)}</Text>
    </View>
  );
}

export function ReceiptCard({ data }: { data: ReceiptData }) {
  const { order, items, businessName, footer } = data;

  return (
    <View style={styles.card}>
      <Text style={styles.brand}>{businessName}</Text>
      <Text style={styles.code}>
        {order.code} · {formatDateTime(order.created_at)}
      </Text>

      <View style={styles.items}>
        {items.map((item) => (
          <View key={item.productId} style={styles.itemRow}>
            <Text style={styles.itemLabel}>
              {item.qty} × {item.name}
            </Text>
            <Text style={styles.itemValue}>{formatRupiah(item.price * item.qty)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.divider} />
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>{formatRupiah(order.total)}</Text>
      </View>
      {order.discount_total > 0 ? (
        <Row label="Diskon" value={`- ${formatRupiah(order.discount_total)}`} />
      ) : null}
      <Row label={PAYMENT_LABEL[order.payment_method]} value={formatRupiah(order.paid_amount)} />
      {order.payment_method === 'cash' ? (
        <Row label="Kembalian" value={formatRupiah(order.change_amount)} />
      ) : null}

      {footer ? <Text style={styles.footerText}>{footer}</Text> : null}

      <View style={styles.hintBox}>
        <Text style={styles.hint}>Struk siap dicetak atau dikirim digital.</Text>
        <Pressable accessibilityRole="button" onPress={sendReceipt}>
          <Text style={styles.link}>Kirim struk digital</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metaRow}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  success: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.lg,
  },
  check: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  successTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 18,
    color: colors.ink,
  },
  successTime: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  brand: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.ink,
  },
  code: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  items: {
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  itemLabel: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.ink,
  },
  itemValue: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.ink,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.ink,
  },
  totalValue: {
    fontFamily: fonts.semiBold,
    fontSize: 18,
    color: colors.ink,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  metaLabel: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  metaValue: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.ink,
  },
  footerText: {
    marginTop: spacing.sm,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
  },
  hintBox: {
    marginTop: spacing.sm,
    alignItems: 'center',
    gap: spacing.xs,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
  },
  link: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.primary,
  },
});
