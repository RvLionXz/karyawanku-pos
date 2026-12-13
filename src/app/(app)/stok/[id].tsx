import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/FormMessage';
import { SubPage } from '@/components/ui/SubPage';
import { useCatalog } from '@/features/products/use-catalog';
import { StockAdjustPage } from '@/features/stock/stock-adjust-page';
import { colors, fonts, spacing } from '@/constants/theme';

export default function UbahStokScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { products, loading, error } = useCatalog();
  const product = products.find((item) => item.id === id);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/stok');
  }

  function openHistory() {
    if (!product) return;
    router.push({ pathname: '/stok/[id]/riwayat', params: { id: product.id, name: product.name } });
  }

  if (loading) {
    return (
      <SubPage title="Ubah stok" onBack={goBack}>
        <View style={styles.state}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.stateText}>Memuat produk…</Text>
        </View>
      </SubPage>
    );
  }

  if (error) {
    return (
      <SubPage title="Ubah stok" onBack={goBack}>
        <FormMessage tone="error">{error}</FormMessage>
      </SubPage>
    );
  }

  if (!product) {
    return (
      <SubPage title="Ubah stok" onBack={goBack}>
        <View style={styles.state}>
          <Text style={styles.stateTitle}>Produk tidak ditemukan.</Text>
          <Button label="Kembali ke stok" variant="secondary" onPress={goBack} />
        </View>
      </SubPage>
    );
  }

  return <StockAdjustPage product={product} onBack={goBack} onOpenHistory={openHistory} />;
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
