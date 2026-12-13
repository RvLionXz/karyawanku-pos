import { StyleSheet, View } from 'react-native';
import { DateField } from '@/components/ui/DateField';
import { Field } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/FormMessage';
import { Segmented } from '@/components/ui/Segmented';
import { formatNumber } from '@/lib/format';
import type { StockAdjustController } from '@/features/stock/use-stock-adjust';
import type { StockAdjustMode } from '@/lib/repositories/stock';
import { spacing } from '@/constants/theme';

const MODES = [
  { value: 'in', label: 'Stok masuk' },
  { value: 'adjust', label: 'Penyesuaian' },
] as const;

export function StockAdjustFields({ controller }: { controller: StockAdjustController }) {
  return (
    <View style={styles.form}>
      <Segmented
        options={MODES}
        value={controller.mode}
        onChange={(value) => controller.setMode(value as StockAdjustMode)}
      />

      <Field
        label="Jumlah *"
        value={controller.qty}
        onChangeText={controller.setQty}
        placeholder="0"
        keyboardType="number-pad"
        helper={`Stok setelah disimpan: ${formatNumber(controller.after)}`}
        error={controller.qtyError}
      />

      <Field
        label="Catatan"
        value={controller.note}
        onChangeText={controller.setNote}
        placeholder="Restok dari supplier"
        autoCapitalize="sentences"
        helper="Opsional"
      />

      <DateField label="Tanggal" value={controller.date} onChange={controller.setDate} />

      {controller.error ? <FormMessage tone="error">{controller.error}</FormMessage> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.lg,
    paddingBottom: spacing.sm,
  },
});
