import { useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { FormMessage } from '@/components/ui/FormMessage';
import { SubPage } from '@/components/ui/SubPage';
import { CategoryManager } from '@/features/categories/category-manager';
import { useCatalog } from '@/features/products/use-catalog';
import { colors, fonts, spacing } from '@/constants/theme';

export default function KategoriScreen() {
  const router = useRouter();
  const { products, categories, loading, error, reload } = useCatalog();

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/produk');
  }

  return (
    <SubPage
      title="Kelola kategori"
      subtitle={`${categories.length} kategori · ${products.length} produk`}
      onBack={goBack}
    >
      {loading ? (
        <View style={styles.state}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.stateText}>Memuat kategori…</Text>
        </View>
      ) : error ? (
        <FormMessage tone="error">{error}</FormMessage>
      ) : (
        <CategoryManager categories={categories} products={products} onChanged={reload} />
      )}
    </SubPage>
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
