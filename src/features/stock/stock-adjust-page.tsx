import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SubPage } from '@/components/ui/SubPage';
import { colors, fonts, spacing } from '@/constants/theme';
import type { Product } from '@/types/entities';
import { StockAdjustActions } from './stock-adjust-actions';
import { StockAdjustFields } from './stock-adjust-fields';
import { useStockAdjust } from './use-stock-adjust';

type StockAdjustPageProps = {
  product: Product;
  onBack: () => void;
  onOpenHistory: () => void;
};

export function StockAdjustPage({ product, onBack, onOpenHistory }: StockAdjustPageProps) {
  const controller = useStockAdjust({ product, onSaved: onBack });

  return (
    <SubPage
      title="Ubah stok"
      subtitle={`${product.name} · stok sekarang ${product.stock}`}
      onBack={onBack}
      footer={<StockAdjustActions controller={controller} onCancel={onBack} />}
    >
      <View style={styles.body}>
        <StockAdjustFields controller={controller} />
        <Pressable accessibilityRole="button" onPress={onOpenHistory} style={styles.link}>
          <Text style={styles.linkLabel}>Lihat riwayat stok →</Text>
        </Pressable>
      </View>
    </SubPage>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.xl,
    paddingTop: spacing.sm,
  },
  link: {
    alignSelf: 'flex-start',
  },
  linkLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.primary,
  },
});
