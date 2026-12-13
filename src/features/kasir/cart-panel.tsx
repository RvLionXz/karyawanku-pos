import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { colors, fonts, spacing } from '@/constants/theme';
import { formatRupiah } from '@/lib/format';
import { CartItemRow } from './cart-item-row';
import { DiscountEditor, NoteEditor } from './cart-extras';
import type { Cart } from './use-cart';

type CartPanelProps = {
  cart: Cart;
  onCheckout: () => void;
};

export function CartPanel({ cart, onCheckout }: CartPanelProps) {
  const { items, totals } = cart;
  const empty = items.length === 0;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Pesanan</Text>
      <Text style={styles.meta}>
        {empty
          ? 'Pesanan baru'
          : `${totals.lineCount} jenis · ${totals.itemCount} item`}
      </Text>

      {empty ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Keranjang kosong. Pilih produk untuk mulai.</Text>
        </View>
      ) : (
        <>
          <ScrollView style={styles.items} contentContainerStyle={styles.itemsContent}>
            {items.map((item) => (
              <CartItemRow
                key={item.productId}
                item={item}
                onIncrement={() => cart.increment(item.productId)}
                onDecrement={() => cart.decrement(item.productId)}
              />
            ))}
          </ScrollView>

          <View style={styles.footer}>
            <DiscountEditor discount={cart.discount} onChange={cart.setDiscount} />
            <NoteEditor note={cart.note} onChange={cart.setNote} />
            <View style={styles.divider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{formatRupiah(totals.total)}</Text>
            </View>
            <Text style={styles.hint}>Tekan Bayar untuk lanjut ke pembayaran & struk.</Text>
            <Button
              label={`Bayar ${formatRupiah(totals.total)}`}
              fullWidth
              onPress={onCheckout}
            />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: spacing.xl,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 18,
    color: colors.ink,
  },
  meta: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
  },
  items: {
    flex: 1,
    marginTop: spacing.sm,
  },
  itemsContent: {
    paddingBottom: spacing.sm,
  },
  footer: {
    gap: spacing.md,
    paddingTop: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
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
    fontSize: 20,
    color: colors.ink,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
  },
});
