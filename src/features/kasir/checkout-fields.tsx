import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Checkbox } from '@/components/ui/Checkbox';
import { Field } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/FormMessage';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { formatNumber, formatRupiah, toInteger } from '@/lib/format';
import { PAYMENT_LABEL } from './payment';
import type { CartItem } from './use-cart';
import type { CheckoutController } from './use-checkout';
import type { PaymentMethod } from '@/types/entities';

type CheckoutFieldsProps = {
  controller: CheckoutController;
  methods: readonly PaymentMethod[];
  items: readonly CartItem[];
  total: number;
  variant: 'grid' | 'list';
};

export function CheckoutFields({
  controller,
  methods,
  items,
  total,
  variant,
}: CheckoutFieldsProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.items}>
        {items.map((item) => (
          <View key={item.productId} style={styles.itemRow}>
            <View style={styles.itemText}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemMeta}>
                {item.qty} × {formatRupiah(item.price)}
              </Text>
            </View>
            <Text style={styles.itemValue}>{formatRupiah(item.price * item.qty)}</Text>
          </View>
        ))}
        <View style={styles.divider} />
        <View style={styles.itemRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatRupiah(total)}</Text>
        </View>
      </View>

      <Text style={styles.section}>Metode bayar</Text>
      {variant === 'grid' ? (
        <View style={styles.methodGrid}>
          {methods.map((method) => {
            const active = method === controller.method;
            return (
              <Pressable
                key={method}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => controller.setMethod(method)}
                style={[styles.methodChip, active && styles.methodChipActive]}
              >
                <Text style={[styles.methodChipLabel, active && styles.methodChipLabelActive]}>
                  {PAYMENT_LABEL[method]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={styles.methodList}>
          {methods.map((method) => {
            const active = method === controller.method;
            return (
              <Pressable
                key={method}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => controller.setMethod(method)}
                style={styles.methodRow}
              >
                <View style={[styles.radio, active && styles.radioActive]}>
                  {active ? <View style={styles.radioDot} /> : null}
                </View>
                <Text style={styles.methodRowLabel}>{PAYMENT_LABEL[method]}</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {controller.isCash ? (
        <>
          <Field
            label="Uang diterima *"
            value={controller.paid === '' ? '' : formatNumber(toInteger(controller.paid))}
            onChangeText={controller.setPaid}
            placeholder="0"
            prefix="Rp"
            keyboardType="number-pad"
            helper="Minimal sebesar total"
          />
          <View style={styles.quickRow}>
            <QuickButton label="Uang pas" onPress={() => controller.setPaidTo(total)} />
            <QuickButton label="50 ribu" onPress={() => controller.setPaidTo(50000)} />
            <QuickButton label="100 ribu" onPress={() => controller.setPaidTo(100000)} />
          </View>
          <View style={styles.changeRow}>
            <Text style={styles.changeLabel}>Kembalian</Text>
            <Text style={styles.changeValue}>{formatRupiah(controller.change)}</Text>
          </View>
        </>
      ) : (
        <Text style={styles.noncash}>
          Konfirmasi manual: tekan tombol bayar setelah dana diterima.
        </Text>
      )}

      <Checkbox
        label="Cetak struk setelah bayar"
        value={controller.print}
        onChange={controller.setPrint}
      />

      {controller.error ? <FormMessage tone="error">{controller.error}</FormMessage> : null}
    </View>
  );
}

function QuickButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.quick}>
      <Text style={styles.quickLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.lg,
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
    fontSize: 14,
    color: colors.ink,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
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
  section: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.muted,
  },
  methodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.md,
    rowGap: spacing.sm,
  },
  methodChip: {
    width: '30%',
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
  },
  methodChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  methodChipLabel: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.ink,
  },
  methodChipLabelActive: {
    fontFamily: fonts.semiBold,
    color: colors.surface,
  },
  methodList: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 46,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    borderColor: colors.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  methodRowLabel: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.ink,
  },
  quickRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  quick: {
    flex: 1,
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  quickLabel: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.primary,
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  changeLabel: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  changeValue: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.ink,
  },
  noncash: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
});
