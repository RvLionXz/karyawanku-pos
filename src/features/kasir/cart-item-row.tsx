import { StyleSheet, Text, View } from 'react-native';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { colors, fonts, spacing } from '@/constants/theme';
import { formatRupiah } from '@/lib/format';
import type { CartItem } from './use-cart';

type CartItemRowProps = {
  item: CartItem;
  onIncrement: () => void;
  onDecrement: () => void;
};

export function CartItemRow({ item, onIncrement, onDecrement }: CartItemRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.price}>{formatRupiah(item.price)}</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.total}>{formatRupiah(item.price * item.qty)}</Text>
        <QtyStepper
          value={item.qty}
          onIncrement={onIncrement}
          onDecrement={onDecrement}
          canIncrement={item.qty < item.stock}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.ink,
  },
  price: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  right: {
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  total: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.ink,
  },
});
