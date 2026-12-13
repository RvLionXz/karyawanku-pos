import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { colors, fonts, spacing } from '@/constants/theme';
import { stockStatus } from '@/features/products/catalog';
import type { Product } from '@/types/entities';
import { STOCK_META } from './stock-view';

export function StockTableHeader() {
  return (
    <View style={styles.headRow}>
      <Text style={[styles.headText, styles.colProduct]}>Produk</Text>
      <Text style={[styles.headText, styles.colStock]}>Stok</Text>
      <Text style={[styles.headText, styles.colMin]}>Minimum</Text>
      <Text style={[styles.headText, styles.colStatus]}>Status</Text>
      <Text style={[styles.headText, styles.colAction, styles.headRight]}>Aksi</Text>
    </View>
  );
}

type StockTableRowProps = {
  product: Product;
  categoryName: string | null;
  onAdjust: () => void;
  onHistory: () => void;
};

export function StockTableRow({ product, categoryName, onAdjust, onHistory }: StockTableRowProps) {
  const meta = STOCK_META[stockStatus(product)];

  return (
    <View style={styles.row}>
      <View style={[styles.cell, styles.colProduct, styles.productText]}>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.category}>{categoryName ?? 'Tanpa kategori'}</Text>
      </View>
      <Text style={[styles.cell, styles.colStock, styles.stockValue]}>{product.stock}</Text>
      <Text style={[styles.cell, styles.colMin, styles.minValue]}>{product.min_stock}</Text>
      <View style={[styles.cell, styles.colStatus]}>
        <Badge tone={meta.tone} label={meta.label} />
      </View>
      <View style={[styles.cell, styles.colAction, styles.actionRow]}>
        <Pressable accessibilityRole="button" onPress={onAdjust}>
          <Text style={styles.link}>Ubah stok</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onHistory}>
          <Text style={styles.link}>Riwayat</Text>
        </Pressable>
      </View>
    </View>
  );
}

type StockMobileRowProps = {
  product: Product;
  categoryName: string | null;
  onPress: () => void;
};

export function StockMobileRow({ product, categoryName, onPress }: StockMobileRowProps) {
  const meta = STOCK_META[stockStatus(product)];

  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.mobileRow}>
      <View style={styles.mobileText}>
        <Text style={styles.mobileName}>{product.name}</Text>
        <Text style={styles.mobileMeta}>
          {categoryName ?? 'Tanpa kategori'} · min {product.min_stock}
        </Text>
      </View>
      <View style={styles.mobileRight}>
        <Text style={[styles.mobileStock, { color: meta.numberColor }]}>{product.stock}</Text>
        <Text style={[styles.mobileStatus, { color: meta.textColor }]}>{meta.label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
  headRight: {
    textAlign: 'right',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 60,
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
  colStock: {
    width: 80,
  },
  colMin: {
    width: 90,
  },
  colStatus: {
    width: 110,
  },
  colAction: {
    width: 168,
  },
  productText: {
    gap: 1,
  },
  name: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.ink,
  },
  category: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  stockValue: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.ink,
  },
  minValue: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.lg,
  },
  link: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.primary,
  },
  mobileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  mobileText: {
    flex: 1,
    gap: 1,
  },
  mobileName: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.ink,
  },
  mobileMeta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  mobileRight: {
    alignItems: 'flex-end',
    gap: 1,
  },
  mobileStock: {
    fontFamily: fonts.semiBold,
    fontSize: 18,
  },
  mobileStatus: {
    fontFamily: fonts.medium,
    fontSize: 11,
  },
});
