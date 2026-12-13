import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { colors, fonts, spacing } from '@/constants/theme';
import { formatRupiah } from '@/lib/format';
import type { Product } from '@/types/entities';

type ProductDetailProps = {
  product: Product;
  categoryName: string | null;
  onEdit: () => void;
  onToggleActive: () => void;
};

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export function ProductDetail({ product, categoryName, onEdit, onToggleActive }: ProductDetailProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.category}>{categoryName ?? 'Tanpa kategori'}</Text>
        </View>
        <Badge
          tone={product.is_active ? 'success' : 'neutral'}
          label={product.is_active ? 'Aktif' : 'Nonaktif'}
        />
      </View>

      <View style={styles.rows}>
        <DetailRow label="Harga jual" value={formatRupiah(product.price)} />
        <DetailRow label="Stok" value={String(product.stock)} />
        <DetailRow label="Stok minimum" value={String(product.min_stock)} />
        <DetailRow label="SKU / barcode" value={product.sku ?? '—'} />
        <DetailRow label="Status jual" value={product.is_active ? 'Aktif' : 'Nonaktif'} />
      </View>

      <Text style={styles.note}>Stok diubah lewat halaman Stok.</Text>

      <View style={styles.actions}>
        <Pressable accessibilityRole="button" onPress={onToggleActive} style={styles.toggle}>
          <Text style={[styles.toggleLabel, !product.is_active && styles.toggleLabelActive]}>
            {product.is_active ? 'Nonaktifkan produk' : 'Aktifkan produk'}
          </Text>
        </Pressable>
        <Button label="Ubah produk" fullWidth onPress={onEdit} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontFamily: fonts.semiBold,
    fontSize: 22,
    color: colors.ink,
  },
  category: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  rows: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.md + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLabel: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  rowValue: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.ink,
  },
  note: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  actions: {
    marginTop: spacing.lg,
    gap: spacing.lg,
  },
  toggle: {
    alignItems: 'center',
  },
  toggleLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.danger,
  },
  toggleLabelActive: {
    color: colors.primary,
  },
});
