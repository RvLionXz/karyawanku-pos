import { StyleSheet, View } from 'react-native';
import { Checkbox } from '@/components/ui/Checkbox';
import { PAYMENT_METHODS } from '@/constants/payments';
import { colors, spacing } from '@/constants/theme';
import type { PaymentMethod } from '@/types/entities';

type PaymentMethodPickerProps = {
  selected: readonly PaymentMethod[];
  onToggle: (method: PaymentMethod) => void;
};

export function PaymentMethodPicker({ selected, onToggle }: PaymentMethodPickerProps) {
  return (
    <View>
      {PAYMENT_METHODS.map((method, index) => (
        <View key={method.id} style={[styles.row, index > 0 && styles.rowBorder]}>
          <Checkbox
            label={method.label}
            description={method.description}
            value={selected.includes(method.id)}
            onChange={() => onToggle(method.id)}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: spacing.md,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
