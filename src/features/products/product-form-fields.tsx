import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/FormMessage';
import { PhotoField } from '@/components/ui/PhotoField';
import { SelectField } from '@/components/ui/SelectField';
import { SwitchField } from '@/components/ui/SwitchField';
import { CategoryManager } from '@/features/categories/category-manager';
import { spacing } from '@/constants/theme';
import { formatNumber, toInteger } from '@/lib/format';
import type { ProductFormController } from '@/features/products/use-product-form';
import type { Category, Product } from '@/types/entities';

type ProductFormFieldsProps = {
  controller: ProductFormController;
  categories: Category[];
  products: Product[];
  onCategoriesChanged: () => Promise<void> | void;
};

export function ProductFormFields({
  controller,
  categories,
  products,
  onCategoriesChanged,
}: ProductFormFieldsProps) {
  const [showCategories, setShowCategories] = useState(false);

  return (
    <View style={styles.form}>
      <PhotoField value={controller.photo} onChange={controller.setPhoto} />

      <Field
        label="Nama produk *"
        value={controller.name}
        onChangeText={controller.setName}
        placeholder="Contoh: Es Kopi Susu"
        autoCapitalize="words"
        helper="Wajib diisi"
        error={controller.fieldErrors.name}
      />

      <SelectField
        label="Kategori"
        value={controller.categoryId}
        options={[
          { value: '', label: 'Tanpa kategori' },
          ...categories.map((category) => ({ value: category.id, label: category.name })),
        ]}
        onChange={controller.setCategoryId}
        helper="Opsional"
        actionLabel="Kelola kategori"
        onAction={() => setShowCategories(true)}
      />

      <Field
        label="Harga jual *"
        value={controller.price === '' ? '' : formatNumber(toInteger(controller.price))}
        onChangeText={controller.setPrice}
        placeholder="0"
        prefix="Rp"
        keyboardType="number-pad"
        helper="Harus lebih dari Rp 0"
        error={controller.fieldErrors.price}
      />

      <View style={styles.columns}>
        <View style={styles.column}>
          <Field
            label="Stok awal *"
            value={controller.stock}
            onChangeText={controller.setStock}
            placeholder="0"
            keyboardType="number-pad"
            editable={controller.mode === 'create'}
            helper={controller.mode === 'create' ? 'Saat produk dibuat' : 'Ubah lewat halaman Stok'}
          />
        </View>
        <View style={styles.column}>
          <Field
            label="Stok minimum"
            value={controller.minStock}
            onChangeText={controller.setMinStock}
            placeholder="0"
            keyboardType="number-pad"
            helper="Batas peringatan"
            error={controller.fieldErrors.minStock}
          />
        </View>
      </View>

      <Field
        label="SKU / barcode"
        value={controller.sku}
        onChangeText={controller.setSku}
        placeholder="Opsional"
        helper="Opsional"
      />

      <SwitchField
        label="Jual di Kasir"
        helper="Tampil di Kasir saat aktif."
        value={controller.active}
        onValueChange={controller.setActive}
      />

      {controller.error ? <FormMessage tone="error">{controller.error}</FormMessage> : null}

      <Dialog
        visible={showCategories}
        title="Kelola kategori"
        subtitle={`${categories.length} kategori · ${products.length} produk`}
        maxWidth={520}
        onClose={() => setShowCategories(false)}
        footer={
          <Button
            label="Tutup"
            variant="secondary"
            onPress={() => setShowCategories(false)}
          />
        }
      >
        <CategoryManager
          categories={categories}
          products={products}
          onChanged={onCategoriesChanged}
        />
      </Dialog>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.lg,
    paddingBottom: spacing.sm,
  },
  columns: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  column: {
    flex: 1,
    minWidth: 0,
  },
});
