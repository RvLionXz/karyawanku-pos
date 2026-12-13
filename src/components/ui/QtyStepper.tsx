import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type QtyStepperProps = {
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  canIncrement?: boolean;
};

export function QtyStepper({ value, onIncrement, onDecrement, canIncrement = true }: QtyStepperProps) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Kurangi jumlah"
        onPress={onDecrement}
        style={styles.button}
      >
        <Ionicons name="remove" size={16} color={colors.ink} />
      </Pressable>
      <Text style={styles.value}>{value}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Tambah jumlah"
        onPress={onIncrement}
        disabled={!canIncrement}
        style={[styles.button, !canIncrement && styles.disabled]}
      >
        <Ionicons name="add" size={16} color={colors.ink} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  button: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.4,
  },
  value: {
    minWidth: 20,
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.ink,
  },
});
