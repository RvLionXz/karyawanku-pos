import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import type { ProductFormController } from '@/features/products/use-product-form';

type ProductFormActionsProps = {
  controller: ProductFormController;
  onCancel: () => void;
};

export function ProductFormActions({ controller, onCancel }: ProductFormActionsProps) {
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
          label={controller.mode === 'create' ? 'Simpan produk' : 'Simpan perubahan'}
          fullWidth
          loading={controller.saving}
          disabled={controller.mode === 'edit' && !controller.dirty}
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
