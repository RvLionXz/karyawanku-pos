import { Dialog } from '@/components/ui/Dialog';
import type { Category, Product } from '@/types/entities';
import { ProductFormActions } from './product-form-actions';
import { ProductFormFields } from './product-form-fields';
import { useProductForm } from './use-product-form';

type ProductFormDialogProps = {
  mode: 'create' | 'edit';
  product?: Product;
  categories: Category[];
  products: Product[];
  title: string;
  subtitle?: string;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
  onCategoriesChanged: () => Promise<void> | void;
};

export function ProductFormDialog({
  mode,
  product,
  categories,
  products,
  title,
  subtitle,
  onClose,
  onSaved,
  onCategoriesChanged,
}: ProductFormDialogProps) {
  const controller = useProductForm({ mode, product, onSaved });

  return (
    <Dialog
      visible
      title={title}
      subtitle={subtitle}
      maxWidth={560}
      onClose={onClose}
      footer={<ProductFormActions controller={controller} onCancel={onClose} />}
    >
      <ProductFormFields
        controller={controller}
        categories={categories}
        products={products}
        onCategoriesChanged={onCategoriesChanged}
      />
    </Dialog>
  );
}
