import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import type { StockAdjustController } from '@/features/stock/use-stock-adjust';

type StockAdjustActionsProps = {
  controller: StockAdjustController;
  onCancel: () => void;
};

export function StockAdjustActions({ controller, onCancel }: StockAdjustActionsProps) {
  return (
    <>
      <View style={styles.item}>
        <Button
          label="Batal"
          variant="secondary"
          fullWidth
          disabled={controller.saving}
          onPress={onCancel}
        />
      </View>
      <View style={styles.item}>
        <Button
          label="Simpan stok"
          fullWidth
          loading={controller.saving}
          onPress={() => void controller.submit()}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  item: {
    flex: 1,
  },
});
