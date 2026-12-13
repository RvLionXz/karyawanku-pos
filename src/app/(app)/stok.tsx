import { useCallback, useRef, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Button } from '@/components/ui/Button';
import { Chips } from '@/components/ui/Chips';
import { FormMessage } from '@/components/ui/FormMessage';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { SearchField } from '@/components/ui/SearchField';
import { catalogStats, categoryName } from '@/features/products/catalog';
import { useCatalog } from '@/features/products/use-catalog';
import { StockAdjustDialog } from '@/features/stock/stock-adjust-dialog';
import { StockHistoryDialog } from '@/features/stock/stock-history-dialog';
import { StockMobileRow, StockTableHeader, StockTableRow } from '@/features/stock/stock-rows';
import { filterStockProducts, type StockFilter } from '@/features/stock/stock-view';
import { colors, fonts, layout, spacing } from '@/constants/theme';
import type { Product } from '@/types/entities';

const FILTERS = [
  { value: 'all', label: 'Semua' },
  { value: 'low', label: 'Menipis' },
  { value: 'out', label: 'Habis' },
] as const;

export default function StokScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isMobile = width < layout.tabletBreakpoint;
  const { products, categories, loading, error, reload, refresh } = useCatalog();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StockFilter>('all');
  const [adjustTarget, setAdjustTarget] = useState<Product | null>(null);
  const [historyTarget, setHistoryTarget] = useState<Product | null>(null);

  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      void refresh();
    }, [refresh]),
  );

  const stats = catalogStats(products);
  const visible = filterStockProducts(products, { search, status });
  const subtitle = `${stats.total} produk · ${stats.low} menipis · ${stats.out} habis`;

  function openAdjust(product: Product) {
    if (isMobile) router.push({ pathname: '/stok/[id]', params: { id: product.id } });
    else setAdjustTarget(product);
  }

  function openHistory(product: Product) {
    if (isMobile) {
      router.push({ pathname: '/stok/[id]/riwayat', params: { id: product.id, name: product.name } });
    } else {
      setHistoryTarget(product);
    }
  }

  async function handleSaved() {
    setAdjustTarget(null);
    setHistoryTarget(null);
    await refresh();
  }

  function resetFilter() {
    setSearch('');
    setStatus('all');
  }

  return (
    <Screen header={<PageHeader title="Stok" subtitle={subtitle} />}>
      <View style={[styles.toolbar, isMobile ? styles.toolbarColumn : styles.toolbarRow]}>
        <View style={styles.searchWrap}>
          <SearchField value={search} onChangeText={setSearch} />
        </View>
        <Chips options={FILTERS} value={status} onChange={(value) => setStatus(value as StockFilter)} />
      </View>

      {loading ? (
        <View style={styles.state}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.stateText}>Memuat stok…</Text>
        </View>
      ) : error ? (
        <View style={styles.stateCard}>
          <FormMessage tone="error">{error}</FormMessage>
          <Button label="Coba lagi" variant="secondary" onPress={() => void reload()} />
        </View>
      ) : products.length === 0 ? (
        <View style={styles.stateCard}>
          <Text style={styles.stateTitle}>Belum ada produk</Text>
          <Text style={styles.stateText}>
            Tambahkan produk dulu untuk mulai memantau stok.
          </Text>
          <Button label="Ke Produk" onPress={() => router.push('/produk')} />
        </View>
      ) : visible.length === 0 ? (
        <View style={styles.stateCard}>
          <Text style={styles.stateTitle}>Tidak ada produk cocok</Text>
          <Text style={styles.stateText}>Ubah kata kunci atau pilih status lain.</Text>
          <Button label="Reset filter" variant="secondary" onPress={resetFilter} />
        </View>
      ) : isMobile ? (
        <View style={styles.mobileList}>
          {visible.map((product) => (
            <StockMobileRow
              key={product.id}
              product={product}
              categoryName={categoryName(categories, product.category_id)}
              onPress={() => openAdjust(product)}
            />
          ))}
        </View>
      ) : (
        <View style={styles.table}>
          <StockTableHeader />
          {visible.map((product) => (
            <StockTableRow
              key={product.id}
              product={product}
              categoryName={categoryName(categories, product.category_id)}
              onAdjust={() => openAdjust(product)}
              onHistory={() => openHistory(product)}
            />
          ))}
        </View>
      )}

      {adjustTarget ? (
        <StockAdjustDialog
          key={adjustTarget.id}
          product={adjustTarget}
          onClose={() => setAdjustTarget(null)}
          onSaved={handleSaved}
        />
      ) : null}

      {historyTarget ? (
        <StockHistoryDialog product={historyTarget} onClose={() => setHistoryTarget(null)} />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    gap: spacing.md,
    width: '100%',
  },
  toolbarRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  toolbarColumn: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  searchWrap: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  state: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxxl,
  },
  stateCard: {
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.xl,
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
    textAlign: 'center',
  },
  table: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  mobileList: {
    marginTop: spacing.xs,
  },
});
