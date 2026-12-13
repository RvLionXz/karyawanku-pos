import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { FormMessage } from '@/components/ui/FormMessage';
import { ReceiptModal } from '@/features/kasir/receipt-modal';
import type { ReceiptData } from '@/features/kasir/receipt';
import { useBusiness } from '@/features/settings/use-business';
import { colors, fonts, spacing } from '@/constants/theme';
import { formatDateTime } from '@/lib/format';
import { OrderDetail } from './order-detail';
import { receiptFromOrder } from './reprint';
import { useOrder } from './use-order';
import { VoidConfirmDialog } from './void-confirm';

type OrderDetailDialogProps = {
  orderId: string;
  onClose: () => void;
  onChanged: () => void;
};

export function OrderDetailDialog({ orderId, onClose, onChanged }: OrderDetailDialogProps) {
  const { order, loading, error, reload } = useOrder(orderId);
  const { business } = useBusiness();
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [voiding, setVoiding] = useState(false);

  const subtitle = order ? `${order.code} · ${formatDateTime(order.created_at)}` : 'Memuat…';

  function handleReprint() {
    if (!order) return;
    setReceipt(
      receiptFromOrder(order, business?.name ?? 'Karyawanku', business?.receipt_footer ?? null),
    );
  }

  async function handleVoided() {
    setVoiding(false);
    await reload();
    onChanged();
  }

  return (
    <>
      <Dialog
        visible
        title="Detail transaksi"
        subtitle={subtitle}
        maxWidth={520}
        dismissable={!voiding}
        onClose={onClose}
        footer={
          <View style={styles.footerRow}>
            <Button label="Tutup" variant="secondary" disabled={!order} onPress={onClose} />
            <Button label="Cetak ulang" disabled={!order} onPress={handleReprint} />
          </View>
        }
      >
        {loading ? (
          <View style={styles.state}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.stateText}>Memuat transaksi…</Text>
          </View>
        ) : error ? (
          <FormMessage tone="error">{error}</FormMessage>
        ) : !order ? (
          <Text style={styles.stateText}>Transaksi tidak ditemukan.</Text>
        ) : (
          <OrderDetail order={order} onVoid={() => setVoiding(true)} />
        )}
      </Dialog>

      {voiding && order ? (
        <VoidConfirmDialog
          order={order}
          onClose={() => setVoiding(false)}
          onConfirmed={handleVoided}
        />
      ) : null}

      {receipt ? <ReceiptModal data={receipt} onClose={() => setReceipt(null)} /> : null}
    </>
  );
}

const styles = StyleSheet.create({
  footerRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  state: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxl,
  },
  stateText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
  },
});
