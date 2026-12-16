import { useState } from 'react';
import { emptyProductImage, type ProductImage } from '@/components/ui/PhotoField';
import { usePaywall } from '@/features/subscription/paywall-dialog';
import { digitsOnly, toInteger } from '@/lib/format';
import { getBusinessId } from '@/lib/repositories/businesses';
import { createProduct, updateProduct } from '@/lib/repositories/products';
import { deleteProductImage, uploadProductImage } from '@/lib/storage';
import type { Product } from '@/types/entities';

export type ProductFieldErrors = {
  name?: string;
  price?: string;
  minStock?: string;
};

type UseProductFormParams = {
  mode: 'create' | 'edit';
  product?: Product;
  onSaved: () => Promise<void> | void;
};

export function useProductForm({ mode, product, onSaved }: UseProductFormParams) {
  const { notifyError } = usePaywall();
  const [name, setName] = useState(product?.name ?? '');
  const [categoryId, setCategoryId] = useState(product?.category_id ?? '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [stock, setStock] = useState(product ? String(product.stock) : '0');
  const [minStock, setMinStock] = useState(product ? String(product.min_stock) : '5');
  const [sku, setSku] = useState(product?.sku ?? '');
  const [active, setActive] = useState(product?.is_active ?? true);
  const [photo, setPhoto] = useState<ProductImage>(emptyProductImage(product?.image_url ?? null));

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ProductFieldErrors>({});

  const dirty =
    mode === 'create' ||
    !product ||
    name.trim() !== product.name ||
    (categoryId || null) !== product.category_id ||
    toInteger(price) !== product.price ||
    toInteger(minStock) !== product.min_stock ||
    (sku.trim() || null) !== product.sku ||
    active !== product.is_active ||
    photo.previewUri !== product.image_url ||
    photo.removed;

  function validate(): boolean {
    const next: ProductFieldErrors = {};

    if (!name.trim()) next.name = 'Nama produk wajib diisi.';
    if (toInteger(price) <= 0) next.price = 'Harga jual harus lebih dari Rp 0.';
    if (toInteger(minStock) < 0) next.minStock = 'Stok minimum tidak boleh negatif.';

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit() {
    if (!validate()) return;

    setSaving(true);
    setError(null);

    try {
      let imageUrl = photo.removed ? null : product?.image_url ?? null;

      if (photo.upload) {
        const businessId = await getBusinessId();
        imageUrl = await uploadProductImage(businessId, photo.upload);
      }

      if (product?.image_url && product.image_url !== imageUrl) {
        void deleteProductImage(product.image_url).catch(() => undefined);
      }

      const payload = {
        name: name.trim(),
        category_id: categoryId || null,
        price: toInteger(price),
        min_stock: toInteger(minStock),
        sku: sku.trim() || null,
        image_url: imageUrl,
        is_active: active,
      };

      if (mode === 'create') {
        await createProduct({ ...payload, stock: toInteger(stock) });
      } else if (product) {
        await updateProduct(product.id, payload);
      }

      await onSaved();
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : 'Gagal menyimpan produk.';
      setError(message);
      notifyError(message);
    } finally {
      setSaving(false);
    }
  }

  return {
    mode,
    saving,
    error,
    fieldErrors,
    dirty,
    name,
    setName,
    categoryId,
    setCategoryId,
    price,
    setPrice: (value: string) => setPrice(digitsOnly(value)),
    stock,
    setStock,
    minStock,
    setMinStock,
    sku,
    setSku,
    active,
    setActive,
    photo,
    setPhoto,
    submit,
  };
}

export type ProductFormController = ReturnType<typeof useProductForm>;
