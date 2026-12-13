import { useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { FormMessage } from '@/components/ui/FormMessage';
import { SubPage } from '@/components/ui/SubPage';
import { ProductFormPage } from '@/features/products/product-form-page';
import { useCatalog } from '@/features/products/use-catalog';
import { colors, fonts, spacing } from '@/constants/theme';

export default function ProdukBaruScreen() {
  const router = useRouter();
  const { products, categories, loading, error, reload } = useCatalog();

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/produk');
  }

  if (loading) {
    return (
      <SubPage title="Tambah produk" onBack={goBack}>
        <View style={styles.state}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.stateText}>Menyiapkan formulir…</Text>
        </View>
      </SubPage>
    );
  }

  if (error) {
    return (
      <SubPage title="Tambah produk" onBack={goBack}>
        <FormMessage tone="error">{error}</FormMessage>
      </SubPage>
    );
  }

  return (
    <ProductFormPage
      title="Tambah produk"
      mode="create"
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
    gap: spacing.sm,
    paddingVertical: spacing.xxxl,
  },
  stateText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
});
