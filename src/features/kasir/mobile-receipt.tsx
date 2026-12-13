import { ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { colors, spacing } from '@/constants/theme';
import { ReceiptCard, ReceiptSuccess, printReceipt, type ReceiptData } from './receipt';

type MobileReceiptProps = {
  data: ReceiptData;
  onDone: () => void;
};

export function MobileReceipt({ data, onDone }: MobileReceiptProps) {
  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <ReceiptSuccess at={data.order.created_at} />
        <ReceiptCard data={data} />
      </ScrollView>
      <View style={styles.footer}>
        <Button label="Cetak struk" variant="secondary" fullWidth onPress={printReceipt} />
        <Button label="Selesai" fullWidth onPress={onDone} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  footer: {
    gap: spacing.md,
    padding: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
});
