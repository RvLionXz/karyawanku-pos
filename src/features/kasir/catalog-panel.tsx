import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Chips } from '@/components/ui/Chips';
import { FormMessage } from '@/components/ui/FormMessage';
import { SearchField } from '@/components/ui/SearchField';
import { colors, fonts, spacing } from '@/constants/theme';
import type { Category, Product } from '@/types/entities';
import { ProductGrid } from './product-grid';

type CatalogPanelProps = {
  products: readonly Product[];
  categories: readonly Category[];
  columns: number;
  search: string;
  onSearchChange: (value: string) => void;
  categoryId: string;
  onCategoryChange: (value: string) => void;
  qtyByProduct: Record<string, number>;
  onSelect: (product: Product) => void;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
};

export function CatalogPanel({
  products,
  categories,
  columns,
  search,
  onSearchChange,
  categoryId,
  onCategoryChange,
  qtyByProduct,
  onSelect,
  loading,
  error,
  onRetry,
}: CatalogPanelProps) {
  const active = products.filter((product) => product.is_active);
  const term = search.trim().toLowerCase();
  const visible = active.filter((product) => {
    if (categoryId !== 'all' && product.category_id !== categoryId) return false;
    if (term && !product.name.toLowerCase().includes(term)) return false;
    return true;
  });

  const chips = [
    { value: 'all', label: 'Semua' },
    ...categories.map((category) => ({ value: category.id, label: category.name })),
  ];

  return (
    <View style={styles.wrapper}>
      <View style={styles.toolbar}>
        <SearchField value={search} onChangeText={onSearchChange} />
        <Chips options={chips} value={categoryId} onChange={onCategoryChange} />
      </View>

      {loading ? (
        <View style={styles.state}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.stateText}>Memuat produk…</Text>
        </View>
      ) : error ? (
        <View style={styles.state}>
          <FormMessage tone="error">{error}</FormMessage>
          <Button label="Coba lagi" variant="secondary" onPress={onRetry} />
        </View>
      ) : active.length === 0 ? (
        <View style={styles.state}>
          <Text style={styles.stateTitle}>Belum ada produk untuk dijual</Text>
          <Text style={styles.stateText}>
            Aktifkan produk di halaman Produk agar muncul di Kasir.
          </Text>
        </View>
      ) : visible.length === 0 ? (
        <View style={styles.state}>
          <Text style={styles.stateTitle}>Tidak ada produk cocok</Text>
          <Text style={styles.stateText}>Ubah kata kunci atau pilih kategori lain.</Text>
        </View>
      ) : (
        <ProductGrid
          products={visible}
          columns={columns}
          qtyByProduct={qtyByProduct}
          onSelect={onSelect}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.lg,
  },
  toolbar: {
    gap: spacing.md,
  },
  state: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxl,
  },
  stateTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.ink,
    textAlign: 'center',
  },
  stateText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
  },
});
