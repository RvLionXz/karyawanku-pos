import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Chips } from '@/components/ui/Chips';
import { Dialog } from '@/components/ui/Dialog';
import { FormMessage } from '@/components/ui/FormMessage';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { SearchField } from '@/components/ui/SearchField';
import { CategoryManager } from '@/features/categories/category-manager';
import {
  catalogStats,
  categoryName,
  filterProducts,
  stockStatus,
} from '@/features/products/catalog';
import { ProductFormDialog } from '@/features/products/product-form-dialog';
import { useCatalog } from '@/features/products/use-catalog';
import { colors, fonts, layout, radius, spacing } from '@/constants/theme';
import { formatRupiah } from '@/lib/format';
import { setProductActive } from '@/lib/repositories/products';
import type { Product } from '@/types/entities';

export default function ProdukScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isMobile = width < layout.tabletBreakpoint;
  const { products, categories, loading, error, reload } = useCatalog();

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [managingCategories, setManagingCategories] = useState(false);
  const [actionsTarget, setActionsTarget] = useState<Product | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Product | null>(null);
  const [toggling, setToggling] = useState(false);
  const [toggleError, setToggleError] = useState<string | null>(null);

  const stats = catalogStats(products);
  const visible = filterProducts(products, { search, categoryId, status: 'all' });
  const subtitle = `${stats.total} produk · ${stats.low} menipis · ${stats.out} habis`;

  const chipOptions = [
    { value: 'all', label: 'Semua' },
    ...categories.map((category) => ({ value: category.id, label: category.name })),
  ];

  function openCreate() {
    if (isMobile) router.push('/produk/baru');
    else setCreating(true);
  }

  function openEdit(product: Product) {
    setActionsTarget(null);
    if (isMobile) router.push({ pathname: '/produk/[id]/edit', params: { id: product.id } });
    else setEditing(product);
  }

  function openDetail(product: Product) {
    if (isMobile) router.push({ pathname: '/produk/[id]', params: { id: product.id } });
    else setEditing(product);
  }

  function openCategories() {
    if (isMobile) router.push('/produk/kategori');
    else setManagingCategories(true);
  }

  async function handleSaved() {
    setCreating(false);
    setEditing(null);
    await reload();
  }

  async function confirmToggle() {
    if (!toggleTarget) return;

    setToggling(true);
    setToggleError(null);
    try {
      await setProductActive(toggleTarget.id, !toggleTarget.is_active);
      setToggleTarget(null);
      await reload();
    } catch (cause) {
      setToggleError(cause instanceof Error ? cause.message : 'Gagal mengubah status.');
    } finally {
      setToggling(false);
    }
  }

  return (
    <Screen
      header={
        <PageHeader title="Produk" subtitle={subtitle}>
          {isMobile ? null : (
            <Button label="Kelola kategori" variant="secondary" onPress={openCategories} />
          )}
          <Button label="Tambah produk" onPress={openCreate} />
        </PageHeader>
      }
    >
      <View style={[styles.toolbar, isMobile ? styles.toolbarColumn : styles.toolbarRow]}>
        <View style={styles.searchWrap}>
          <SearchField value={search} onChangeText={setSearch} />
        </View>
        <Chips options={chipOptions} value={categoryId} onChange={setCategoryId} />
      </View>

      {loading ? (
        <View style={styles.state}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.stateText}>Memuat produk…</Text>
        </View>
      ) : error ? (
        <View style={styles.stateCard}>
          <FormMessage tone="error">{error}</FormMessage>
          <Button label="Coba lagi" variant="secondary" onPress={() => void reload()} />
        </View>
      ) : filteredEmpty(products, visible) ? (
        <View style={styles.stateCard}>
          <Text style={styles.stateTitle}>
            {products.length === 0 ? 'Belum ada produk' : 'Tidak ada produk cocok'}
          </Text>
          <Text style={styles.stateText}>
            {products.length === 0
              ? 'Tambahkan produk pertamamu untuk mulai berjualan.'
              : 'Ubah kata kunci atau pilih kategori lain.'}
          </Text>
          {products.length === 0 ? (
            <Button label="Tambah produk" onPress={openCreate} />
          ) : (
            <Button
              label="Reset filter"
              variant="secondary"
              onPress={() => {
                setSearch('');
                setCategoryId('all');
              }}
            />
          )}
        </View>
      ) : isMobile ? (
        <View style={styles.mobileList}>
          {visible.map((product) => (
            <Pressable
              key={product.id}
              accessibilityRole="button"
              onPress={() => openDetail(product)}
              style={styles.mobileRow}
            >
              <View style={styles.mobileRowText}>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productCategory}>
                  {categoryName(categories, product.category_id) ?? 'Tanpa kategori'}
                </Text>
              </View>
              <View style={styles.mobileRowMeta}>
                <Text style={styles.productPrice}>{formatRupiah(product.price)}</Text>
                <Text style={[styles.stockText, stockStyle(product)]}>
                  {stockLabel(product)}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={styles.table}>
          <View style={styles.headRow}>
            <Text style={[styles.headText, styles.colProduct]}>Produk</Text>
            <Text style={[styles.headText, styles.colPrice]}>Harga</Text>
            <Text style={[styles.headText, styles.colStock]}>Stok</Text>
            <Text style={[styles.headText, styles.colStatus]}>Status jual</Text>
            <View style={styles.colAction} />
          </View>
          {visible.map((product) => {
            const status = stockStatus(product);

            return (
              <View key={product.id} style={styles.row}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => openDetail(product)}
                  style={[styles.cell, styles.colProduct, styles.productCell]}
                >
                  {product.image_url ? (
                    <Image source={{ uri: product.image_url }} style={styles.thumb} />
                  ) : (
                    <View style={[styles.thumb, styles.thumbFallback]}>
                      <Ionicons name="cube-outline" size={18} color={colors.primary} />
                    </View>
                  )}
                  <View style={styles.productText}>
                    <Text style={styles.productName}>{product.name}</Text>
                    <Text style={styles.productCategory}>
                      {categoryName(categories, product.category_id) ?? 'Tanpa kategori'}
                    </Text>
                  </View>
                </Pressable>
                <Text style={[styles.cell, styles.colPrice, styles.priceText]}>
                  {formatRupiah(product.price)}
                </Text>
                <View style={[styles.cell, styles.colStock, styles.stockCell]}>
                  <Text style={styles.stockValue}>{product.stock}</Text>
                  {status === 'low' ? <Badge tone="warning" label="Menipis" /> : null}
                  {status === 'out' ? <Badge tone="danger" label="Habis" /> : null}
                </View>
                <View style={[styles.cell, styles.colStatus]}>
                  <Badge
                    tone={product.is_active ? 'success' : 'neutral'}
                    label={product.is_active ? 'Aktif' : 'Nonaktif'}
                  />
                </View>
                <View style={[styles.cell, styles.colAction]}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Aksi produk"
                    onPress={() => setActionsTarget(product)}
                    style={styles.moreButton}
                  >
                    <Ionicons name="ellipsis-horizontal" size={18} color={colors.muted} />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {creating ? (
        <ProductFormDialog
          mode="create"
          title="Tambah produk"
          subtitle="Produk baru langsung bisa dijual di Kasir."
          categories={categories}
          products={products}
          onClose={() => setCreating(false)}
          onSaved={handleSaved}
          onCategoriesChanged={reload}
        />
      ) : null}

      {editing ? (
        <ProductFormDialog
          key={editing.id}
          mode="edit"
          product={editing}
          title="Ubah produk"
          categories={categories}
          products={products}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
          onCategoriesChanged={reload}
        />
      ) : null}

      <Dialog
        visible={managingCategories}
        title="Kelola kategori"
        subtitle={`${categories.length} kategori · ${products.length} produk`}
        maxWidth={520}
        onClose={() => setManagingCategories(false)}
        footer={
          <Button
            label="Tutup"
            variant="secondary"
            onPress={() => setManagingCategories(false)}
          />
        }
      >
        <CategoryManager categories={categories} products={products} onChanged={reload} />
      </Dialog>

      <Dialog
        visible={actionsTarget !== null}
        title={actionsTarget?.name ?? 'Aksi produk'}
        subtitle="Pilih tindakan"
        maxWidth={420}
        onClose={() => setActionsTarget(null)}
      >
        <View style={styles.menu}>
          <Pressable
            accessibilityRole="button"
            style={styles.menuRow}
            onPress={() => {
              if (actionsTarget) openEdit(actionsTarget);
            }}
          >
            <Ionicons name="create-outline" size={18} color={colors.ink} />
            <Text style={styles.menuLabel}>Ubah produk</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            style={styles.menuRow}
            onPress={() => {
              setToggleTarget(actionsTarget);
              setActionsTarget(null);
            }}
          >
            <Ionicons
              name={actionsTarget?.is_active ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color={actionsTarget?.is_active ? colors.danger : colors.primary}
            />
            <Text
              style={[
                styles.menuLabel,
                { color: actionsTarget?.is_active ? colors.danger : colors.primary },
              ]}
            >
              {actionsTarget?.is_active ? 'Nonaktifkan produk' : 'Aktifkan produk'}
            </Text>
          </Pressable>
        </View>
      </Dialog>

      <Dialog
        visible={toggleTarget !== null}
        title={toggleTarget?.is_active ? 'Nonaktifkan produk?' : 'Aktifkan produk?'}
        maxWidth={420}
        dismissable={!toggling}
        onClose={() => {
          if (!toggling) setToggleTarget(null);
        }}
        footer={
          <>
            <View style={styles.dialogFooter}>
              <Button
                label="Batal"
                variant="secondary"
                fullWidth
                disabled={toggling}
                onPress={() => setToggleTarget(null)}
              />
            </View>
            <View style={styles.dialogFooter}>
              <Button
                label={toggleTarget?.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                variant={toggleTarget?.is_active ? 'danger' : 'primary'}
                fullWidth
                loading={toggling}
                onPress={() => void confirmToggle()}
              />
            </View>
          </>
        }
      >
        <Text style={styles.confirmText}>
          {toggleTarget?.is_active
            ? 'Produk tidak akan tersedia di Kasir. Riwayat transaksi tetap tersimpan.'
            : 'Produk akan tersedia lagi di Kasir dengan harga yang sama.'}
        </Text>
        {toggleError ? <FormMessage tone="error">{toggleError}</FormMessage> : null}
      </Dialog>
    </Screen>
  );
}

function filteredEmpty(all: readonly Product[], visible: readonly Product[]): boolean {
  return all.length === 0 || visible.length === 0;
}

function stockLabel(product: Product): string {
  const status = stockStatus(product);
  if (status === 'out') return `Stok ${product.stock} · habis`;
  if (status === 'low') return `Stok ${product.stock} · menipis`;
  return `Stok ${product.stock}`;
}

function stockStyle(product: Product) {
  const status = stockStatus(product);
  if (status === 'out') return styles.stockDanger;
  if (status === 'low') return styles.stockWarning;
  return styles.stockMuted;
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
    borderRadius: radius.lg,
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
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  headRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.bg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.muted,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cell: {
    justifyContent: 'center',
  },
  colProduct: {
    flex: 1,
    minWidth: 0,
  },
  colPrice: {
    width: 120,
  },
  colStock: {
    width: 140,
  },
  colStatus: {
    width: 110,
  },
  colAction: {
    width: 40,
    alignItems: 'flex-end',
  },
  productCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  thumb: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
  },
  thumbFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  productText: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  productName: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.ink,
  },
  productCategory: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  priceText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.ink,
    textAlign: 'right',
  },
  stockCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stockValue: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.ink,
    width: 28,
  },
  moreButton: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileList: {
    marginTop: spacing.xs,
  },
  mobileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: 0,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  mobileRowText: {
    flex: 1,
    gap: 1,
  },
  mobileRowMeta: {
    alignItems: 'flex-end',
    gap: 2,
  },
  productPrice: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.ink,
  },
  stockText: {
    fontFamily: fonts.regular,
    fontSize: 12,
  },
  stockMuted: {
    color: colors.muted,
  },
  stockWarning: {
    color: colors.lowText,
  },
  stockDanger: {
    color: colors.outText,
  },
  dialogFooter: {
    flex: 1,
  },
  menu: {
    gap: spacing.xs,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 48,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
  menuLabel: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.ink,
  },
  confirmText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.ink,
    marginBottom: spacing.md,
  },
});
