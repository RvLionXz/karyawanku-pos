import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { formatRupiah } from '@/lib/format';
import type { Product } from '@/types/entities';

type ProductGridProps = {
  products: readonly Product[];
  columns: number;
  qtyByProduct: Record<string, number>;
  onSelect: (product: Product) => void;
};

export function ProductGrid({ products, columns, qtyByProduct, onSelect }: ProductGridProps) {
  const rows: Product[][] = [];
  for (let index = 0; index < products.length; index += columns) {
    rows.push(products.slice(index, index + columns));
  }

  return (
    <View style={styles.grid}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((product) => (
            <ProductTile
              key={product.id}
              product={product}
              qty={qtyByProduct[product.id] ?? 0}
              onPress={() => onSelect(product)}
            />
          ))}
          {Array.from({ length: columns - row.length }).map((_, spacer) => (
            <View key={`spacer-${spacer}`} style={styles.spacer} />
          ))}
        </View>
      ))}
    </View>
  );
}

function ProductTile({
  product,
  qty,
  onPress,
}: {
  product: Product;
  qty: number;
  onPress: () => void;
}) {
  const out = product.stock <= 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={product.name}
      disabled={out}
      onPress={onPress}
      style={[styles.tile, out && styles.tileDisabled]}
    >
      <View style={styles.thumb}>
        {product.image_url ? (
          <Image source={{ uri: product.image_url }} style={styles.image} />
        ) : (
          <Ionicons name="cafe-outline" size={26} color={colors.primary} />
        )}
        {qty > 0 ? (
          <View style={styles.qtyBadge}>
            <Text style={styles.qtyText}>{qty}</Text>
          </View>
        ) : null}
        {out ? (
          <View style={styles.outOverlay}>
            <Text style={styles.outText}>Habis</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.name} numberOfLines={1}>
        {product.name}
      </Text>
      <View style={styles.metaRow}>
        <Text style={styles.price}>{formatRupiah(product.price)}</Text>
        <Text
          style={[
            styles.stock,
            product.stock <= 0
              ? styles.stockOut
              : product.stock <= product.min_stock
                ? styles.stockLow
                : null,
          ]}
        >
          Stok {product.stock}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  tile: {
    flex: 1,
    minWidth: 0,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
  tileDisabled: {
    opacity: 0.55,
  },
  spacer: {
    flex: 1,
  },
  thumb: {
    height: 108,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  qtyBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.surface,
  },
  outOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.72)',
  },
  outText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.outText,
  },
  name: {
    marginTop: spacing.md,
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.ink,
  },
  metaRow: {
    marginTop: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  price: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.primary,
  },
  stock: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  stockLow: {
    color: colors.lowText,
  },
  stockOut: {
    color: colors.outText,
  },
});
