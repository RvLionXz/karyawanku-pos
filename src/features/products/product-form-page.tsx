import { StyleSheet, View } from 'react-native';
import { SubPage } from '@/components/ui/SubPage';
import type { Category, Product } from '@/types/entities';
import { ProductFormActions } from './product-form-actions';
import { ProductFormFields } from './product-form-fields';
import { useProductForm } from './use-product-form';

type ProductFormPageProps = {
  title: string;
  mode: 'create' | 'edit';
  product?: Product;
  categories: Category[];
  products: Product[];
  onBack: () => void;
  onCategoriesChanged: () => Promise<void> | void;
};

export function ProductFormPage({
  title,
  mode,
  product,
  categories,
  products,
  onBack,
  onCategoriesChanged,
}: ProductFormPageProps) {
  const controller = useProductForm({ mode, product, onSaved: onBack });

  return (
    <SubPage
      title={title}
      onBack={onBack}
      footer={<ProductFormActions controller={controller} onCancel={onBack} />}
    >
      <View style={styles.narrow}>
        <ProductFormFields
          controller={controller}
          categories={categories}
          products={products}
          onCategoriesChanged={onCategoriesChanged}
        />
      </View>
    </SubPage>
  );
}

const styles = StyleSheet.create({
  narrow: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
});
