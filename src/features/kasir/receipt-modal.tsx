import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { formatDateTime, formatRupiah } from '@/lib/format';
import { PAYMENT_LABEL } from './payment';
import { printReceipt, sendReceipt, type ReceiptData } from './receipt';

type ReceiptModalProps = {
  data: ReceiptData;
  onClose: () => void;
};

export function ReceiptModal({ data, onClose }: ReceiptModalProps) {
  const { order, items, businessName, footer } = data;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Tutup" />
        <View style={styles.card}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tutup"
              onPress={onClose}
              style={styles.close}
            >
              <Ionicons name="close" size={20} color={colors.ink} />
            </Pressable>
            <View style={styles.check}>
              <Ionicons name="checkmark" size={26} color={colors.primary} />
            </View>
            <Text style={styles.title}>Pembayaran berhasil</Text>
            <Text style={styles.time}>{formatDateTime(order.created_at)}</Text>
          </View>

          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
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

            <View style={styles.metaRows}>
              <Row label={PAYMENT_LABEL[order.payment_method]} value={formatRupiah(order.paid_amount)} />
              {order.payment_method === 'cash' ? (
                <Row label="Kembalian" value={formatRupiah(order.change_amount)} />
              ) : null}
            </View>

            <View style={styles.divider} />

            {footer ? <Text style={styles.footerText}>{footer}</Text> : null}

            <View style={styles.hintBox}>
              <Text style={styles.hint}>Struk siap dicetak atau dikirim digital.</Text>
              <Pressable accessibilityRole="button" onPress={sendReceipt}>
                <Text style={styles.link}>Kirim struk digital</Text>
              </Pressable>
            </View>
          </ScrollView>

          <View style={styles.footerBar}>
            <Button label="Cetak struk" variant="secondary" fullWidth onPress={printReceipt} />
            <Button label="Selesai" fullWidth onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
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
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: 'rgba(27, 20, 48, 0.45)',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '90%',
    borderRadius: radius.xl - 4,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  header: {
    alignItems: 'center',
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  close: {
    position: 'absolute',
    top: spacing.lg,
    right: spacing.lg,
    width: 36,
    height: 36,
    borderRadius: radius.md - 2,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 20,
    color: colors.ink,
  },
  time: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  body: {
    flexGrow: 0,
  },
  bodyContent: {
    padding: spacing.xl,
  },
  brand: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.ink,
  },
  code: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  items: {
    marginTop: spacing.md,
    gap: spacing.sm,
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
    marginVertical: spacing.md,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.ink,
  },
  totalValue: {
    fontFamily: fonts.semiBold,
    fontSize: 22,
    color: colors.ink,
  },
  metaRows: {
    marginTop: spacing.sm,
    gap: spacing.xs,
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
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  hintBox: {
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
  footerBar: {
    gap: spacing.md,
    padding: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
});
