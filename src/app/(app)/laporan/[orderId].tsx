import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/FormMessage';
import { SubPage } from '@/components/ui/SubPage';
import { ReceiptModal } from '@/features/kasir/receipt-modal';
import type { ReceiptData } from '@/features/kasir/receipt';
import { useBusiness } from '@/features/settings/use-business';
import { colors, fonts, spacing } from '@/constants/theme';
import { formatDateTime } from '@/lib/format';
import { OrderDetail } from '@/features/reports/order-detail';
import { receiptFromOrder } from '@/features/reports/reprint';
import { useOrder } from '@/features/reports/use-order';
import { VoidConfirmPage } from '@/features/reports/void-confirm';

export default function DetailTransaksiScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { order, loading, error, reload } = useOrder(orderId);
  const { business } = useBusiness();
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [voiding, setVoiding] = useState(false);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/laporan/riwayat');
  }

  function handleReprint() {
    if (!order) return;
    setReceipt(
      receiptFromOrder(order, business?.name ?? 'Karyawanku', business?.receipt_footer ?? null),
    );
  }

  async function handleVoided() {
    setVoiding(false);
    await reload();
  }

  if (voiding && order) {
    return (
      <VoidConfirmPage order={order} onBack={() => setVoiding(false)} onConfirmed={handleVoided} />
    );
  }

  return (
    <SubPage
      title="Detail transaksi"
      subtitle={order ? `${order.code} · ${formatDateTime(order.created_at)}` : undefined}
      onBack={goBack}
      footer={
        <>
          <View style={styles.footerItem}>
            <Button label="Tutup" variant="secondary" fullWidth onPress={goBack} />
          </View>
          <View style={styles.footerItem}>
            <Button label="Cetak ulang" fullWidth disabled={!order} onPress={handleReprint} />
          </View>
        </>
      }
    >
      <View style={styles.narrow}>
        {loading ? (
          <View style={styles.state}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.stateText}>Memuat transaksi…</Text>
          </View>
        ) : error ? (
          <FormMessage tone="error">{error}</FormMessage>
        ) : !order ? (
          <View style={styles.state}>
            <Text style={styles.stateTitle}>Transaksi tidak ditemukan.</Text>
            <Button label="Kembali ke riwayat" variant="secondary" onPress={goBack} />
          </View>
        ) : (
          <OrderDetail order={order} onVoid={() => setVoiding(true)} />
        )}
      </View>

      {receipt ? <ReceiptModal data={receipt} onClose={() => setReceipt(null)} /> : null}
    </SubPage>
  );
}

const styles = StyleSheet.create({
  narrow: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingTop: spacing.sm,
  },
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
  footerItem: {
    flex: 1,
  },
});
