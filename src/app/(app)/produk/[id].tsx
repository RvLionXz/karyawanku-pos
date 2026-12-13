import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { FormMessage } from '@/components/ui/FormMessage';
import { SubPage } from '@/components/ui/SubPage';
import { categoryName } from '@/features/products/catalog';
import { ProductDetail } from '@/features/products/product-detail';
import { useCatalog } from '@/features/products/use-catalog';
import { colors, fonts, spacing } from '@/constants/theme';
import { setProductActive } from '@/lib/repositories/products';

export default function DetailProdukScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { products, categories, loading, error, reload } = useCatalog();
  const [confirming, setConfirming] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [toggleError, setToggleError] = useState<string | null>(null);

  const product = products.find((item) => item.id === id);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/produk');
  }

  async function confirmToggle() {
    if (!product) return;

    setToggling(true);
    setToggleError(null);
    try {
      await setProductActive(product.id, !product.is_active);
      setConfirming(false);
      await reload();
    } catch (cause) {
      setToggleError(cause instanceof Error ? cause.message : 'Gagal mengubah status.');
    } finally {
      setToggling(false);
    }
  }

  return (
    <SubPage title="Detail produk" onBack={goBack}>
      {loading ? (
        <View style={styles.state}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.stateText}>Memuat produk…</Text>
        </View>
      ) : error ? (
        <FormMessage tone="error">{error}</FormMessage>
      ) : !product ? (
        <View style={styles.state}>
          <Text style={styles.stateTitle}>Produk tidak ditemukan.</Text>
          <Button label="Kembali ke daftar" variant="secondary" onPress={goBack} />
        </View>
      ) : (
        <View style={styles.narrow}>
          <ProductDetail
            product={product}
            categoryName={categoryName(categories, product.category_id)}
            onEdit={() =>
              router.push({ pathname: '/produk/[id]/edit', params: { id: product.id } })
            }
            onToggleActive={() => {
              setToggleError(null);
              setConfirming(true);
            }}
          />
        </View>
      )}

      <Dialog
        visible={confirming}
        title={product?.is_active ? 'Nonaktifkan produk?' : 'Aktifkan produk?'}
        maxWidth={420}
        dismissable={!toggling}
        onClose={() => {
          if (!toggling) setConfirming(false);
        }}
        footer={
          <>
            <View style={styles.footerItem}>
              <Button
                label="Batal"
                variant="secondary"
                fullWidth
                disabled={toggling}
                onPress={() => setConfirming(false)}
              />
            </View>
            <View style={styles.footerItem}>
              <Button
                label={product?.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                variant={product?.is_active ? 'danger' : 'primary'}
                fullWidth
                loading={toggling}
                onPress={() => void confirmToggle()}
              />
            </View>
          </>
        }
      >
        <Text style={styles.confirmText}>
          {product?.is_active
            ? 'Produk tidak akan tersedia di Kasir. Riwayat transaksi tetap tersimpan.'
            : 'Produk akan tersedia lagi di Kasir dengan harga yang sama.'}
        </Text>
        {toggleError ? <FormMessage tone="error">{toggleError}</FormMessage> : null}
      </Dialog>
    </SubPage>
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
  narrow: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  confirmText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.ink,
    marginBottom: spacing.md,
  },
  footerItem: {
    flex: 1,
  },
});
