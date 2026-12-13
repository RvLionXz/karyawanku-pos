import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { SubPage } from '@/components/ui/SubPage';
import { colors, fonts, spacing } from '@/constants/theme';
import { CartItemRow } from './cart-item-row';
import { DiscountEditor, NoteEditor } from './cart-extras';
import type { Cart } from './use-cart';

type MobileOrderProps = {
  cart: Cart;
  onBack: () => void;
  onContinue: () => void;
};

export function MobileOrder({ cart, onBack, onContinue }: MobileOrderProps) {
  return (
    <SubPage
      title="Pesanan"
      subtitle={`${cart.totals.itemCount} item`}
      onBack={onBack}
      footer={
        <View style={styles.footerItem}>
          <Button label="Lanjut bayar" fullWidth onPress={onContinue} />
        </View>
      }
    >
      <View style={styles.body}>
        <View>
          {cart.items.map((item) => (
            <CartItemRow
              key={item.productId}
              item={item}
              onIncrement={() => cart.increment(item.productId)}
              onDecrement={() => cart.decrement(item.productId)}
            />
          ))}
        </View>

        <DiscountEditor discount={cart.discount} onChange={cart.setDiscount} />
        <NoteEditor note={cart.note} onChange={cart.setNote} />

        <Pressable accessibilityRole="button" onPress={onBack}>
          <Text style={styles.addItem}>+ Tambah item</Text>
        </Pressable>
      </View>
    </SubPage>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.lg,
    paddingTop: spacing.sm,
  },
  footerItem: {
    flex: 1,
  },
  addItem: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.primary,
  },
});
