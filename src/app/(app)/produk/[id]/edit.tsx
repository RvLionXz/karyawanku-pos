import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/FormMessage';
import { SubPage } from '@/components/ui/SubPage';
import { ProductFormPage } from '@/features/products/product-form-page';
import { useCatalog } from '@/features/products/use-catalog';
import { colors, fonts, spacing } from '@/constants/theme';

export default function EditProdukScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { products, categories, loading, error, reload } = useCatalog();
  const product = products.find((item) => item.id === id);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/produk');
  }

  if (loading) {
    return (
      <SubPage title="Ubah produk" onBack={goBack}>
        <View style={styles.state}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.stateText}>Memuat produk…</Text>
        </View>
      </SubPage>
    );
  }

  if (error) {
    return (
      <SubPage title="Ubah produk" onBack={goBack}>
        <FormMessage tone="error">{error}</FormMessage>
      </SubPage>
    );
  }

  if (!product) {
    return (
      <SubPage title="Ubah produk" onBack={goBack}>
        <View style={styles.state}>
          <Text style={styles.stateTitle}>Produk tidak ditemukan.</Text>
          <Button label="Kembali ke daftar" variant="secondary" onPress={goBack} />
        </View>
      </SubPage>
    );
  }

  return (
    <ProductFormPage
      key={product.id}
      title="Ubah produk"
      mode="edit"
      product={product}
      categories={categories}
      products={products}
      onBack={goBack}
      onCategoriesChanged={reload}
    />
  );
}

const styles = StyleSheet.create({
  state: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxxl,
  },
  stateTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.ink,
  },
  stateText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
});
